// The blank templates: each topic has one, each names real checks, and none holds
// a filled-in answer. Worked examples and threshold advice are kept out of this
// repository (docs/ideas.md).
import { Database } from "bun:sqlite";
import { describe, expect, test } from "bun:test";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

import { files, frontmatter } from "../tools/check.mjs";

const plugin = fileURLToPath(new URL("../plugins/de-stack", import.meta.url));
const read = (...path) => readFileSync(join(plugin, ...path), "utf8");
const topics = readdirSync(join(plugin, "templates/project-rules")).sort();

describe("project rule templates", () => {
  test("there is one for each file the rule names, and no other", () => {
    const named = [...read("rules/rule-files.md").matchAll(/^\| \[`([a-z]+\.md)`\]\(\.\.\/templates\/project-rules\/\1\) \|/gm)].map((m) => m[1]);
    expect(named.length).toBe(7);
    expect(topics).toEqual(named.sort());
  });

  for (const topic of topics) {
    const text = read("templates/project-rules", topic);
    test(`${topic}: points at the skill that does the work and says how it is checked`, () => {
      expect(text).toMatch(/^How to do it: `de-stack:[a-z-]+`/m);
      expect(text).toMatch(/^Checked by: /m);
    });
    test(`${topic}: loads by path, except the scan budget, which loads always`, () => {
      // Running a query touches no file, so a paths list would keep cost.md from loading.
      if (topic === "cost.md") expect(text.startsWith("---")).toBe(false);
      else expect(text).toMatch(/^---\npaths:\n(  - "[^"\n]+"\n)+---\n/);
    });
  }

  test("ingestion.md loads for an incremental mart, whose on_schema_change it records", () => {
    expect(read("templates/project-rules/ingestion.md")).toContain('  - "models/marts/**"\n');
  });
  test("orchestration.md says what to do when there is no folder to name", () => {
    expect(read("templates/project-rules/orchestration.md")).toContain("No such folder in the repository: delete the whole `paths` block");
  });
  test("cost.md has the line scan-budget.md reads", () => {
    expect(read("rules/scan-budget.md")).toContain("a `scan budget:` line in the project's `.claude/rules/de-stack/cost.md`");
    expect(read("templates/project-rules/cost.md")).toMatch(/^scan budget: \{\{[^}]+\}\}$/m);
  });
});

describe("templates are blank", () => {
  // No digit may stay, inside a placeholder or a comment included: a number there
  // is a threshold or an example somebody would copy. What is taken out first is
  // the form itself: ids (AC1, P0), section and step numbers, the time format.
  const form = [/\bAC\d\b/g, /\bP[0-2]\b/g, /^## \d\. /gm, /^\| \d \|/gm, /\{\{YYYY-MM-DDThh:mm:ss\+09:00\}\}/g];
  // Whole sentences and lines of SQL that need a digit to say how the form works.
  const allowed = {
    "acceptance-criteria.md": [
      "with `1 as amount` on both sides",
      "+100 and -100 cancel in it",
      "where ok <> 1\n",
      "coalesce(sum(row_count), 0) as compared_keys",
      "coalesce(sum(case when difference <> 'same' then row_count else 0 end), 0) as different_keys",
      "where different_keys > 0 or compared_keys = 0\n",
    ],
    "change-plan.md": ["Fill 1 and 2 first, then 3, 4, and 6, then 5 and 7."],
  };
  const values = (text, name) => {
    for (const phrase of allowed[name] ?? []) text = text.replace(phrase, "");
    for (const pattern of form) text = text.replace(pattern, "");
    return text.match(/.*\p{N}.*/gu) ?? [];
  };
  const templates = files(join(plugin, "templates"), ".md").map((path) => [
    path.slice(join(plugin, "templates").length + 1).replaceAll("\\", "/"),
    readFileSync(path, "utf8"),
  ]);

  for (const [name, text] of templates) {
    test(name, () => expect(values(text, name)).toEqual([]));
    test(`${name}: a number put into any placeholder is found`, () => {
      const blanks = [...text.matchAll(/\{\{[^}]*\}\}/g)];
      for (const { 0: blank, index } of blanks) {
        const leaked = `${text.slice(0, index)}{{10 GB}}${text.slice(index + blank.length)}`;
        expect([blank, values(leaked, name).length]).toEqual([blank, 1]);
      }
    });
  }
  test("every allowed phrase is still in its template", () => {
    const all = Object.fromEntries(templates);
    for (const [name, phrases] of Object.entries(allowed)) for (const phrase of phrases) expect(all[name]).toContain(phrase);
  });
  for (const leak of [
    "scan budget: {{10 GB}}",
    "{{2 retries, 5 min then 10 min}}",
    "{{e.g. older than 3 days: backfill}}",
    "{{３ 日}}",
    "<!-- for example 30 min -->",
    "| 30 | min |",
    "{{2026-01-02T03:04:05+09:00}}",
    "scan budget: 10 GB",
  ]) {
    test(`finds the number in: ${leak}`, () => expect(values(leak, "cost.md")).toEqual([leak]));
  }
  test("takes ids, step numbers, and the time format for form", () => {
    expect(values('| AC1 | {{a kind}} |\n## 2. Specification\n| 1 | {{step}} |\n## P0, must fix\nat: "{{YYYY-MM-DDThh:mm:ss+09:00}}"\n', "x.md")).toEqual([]);
  });
});

describe("acceptance criteria", () => {
  const text = read("templates/acceptance-criteria.md");
  const named = [...text.matchAll(/`([a-z_-]+\.(?:sql|py))` of \*\*([a-z-]+)\*\*/g)].map((m) => [m[1], m[2]]);

  test("every check the table names exists in the skill it names", () => {
    expect(named.length).toBeGreaterThanOrEqual(10);
    for (const [file, skill] of named) {
      const found = files(join(plugin, "skills", skill)).some((p) => p.replaceAll("\\", "/").endsWith(`/${file}`));
      expect([file, skill, found]).toEqual([file, skill, true]);
    }
  });
  test("every quality-watch check has a kind", () => {
    const checks = readdirSync(join(plugin, "skills/quality-watch/references/checks")).sort();
    const used = new Set(named.filter(([, skill]) => skill === "quality-watch").map(([file]) => file));
    expect([...used].sort()).toEqual(checks);
  });

  // dbt fails a test that returns rows. Each form is run here as the template
  // shows it, and through dbt itself in tests/dbt/duckdb_claims.py.
  const forms = [...text.matchAll(/```sql\n([\s\S]*?)```/g)].map((m) => m[1]);
  const run = (form, blank, path, values) => {
    let sql = read("skills", path);
    for (const [key, value] of Object.entries(values)) {
      expect(sql).toContain(`{{${key}}}`);
      sql = sql.replaceAll(`{{${key}}}`, value);
    }
    expect(form).toContain(blank);
    const filled = form.replace(blank, () => sql);
    expect(filled).not.toContain("{{");
    return new Database(":memory:").query(filled).all();
  };
  test("there are two forms, and the text says which check takes which", () => {
    expect(forms.length).toBe(2);
    expect(text).toContain("Every check of **quality-watch**, and `same-result.sql`, returns one row with the verdict in `ok`.");
    expect(text).toContain("`compare-definitions.sql` has no `ok`.");
  });

  const amounts = (...list) => list.map((n) => `select ${n} as amount`).join(" union all ");
  const day = (d, n) => `select '${d}' as period, ${n} as amount`;
  const none = (select) => `select * from (${select}) as t where 1 = 0`;
  const checks = "quality-watch/references/checks/";
  // For each check with a verdict: values that pass, that fail, and that read no row.
  const verdicts = {
    [`${checks}grain.sql`]: [
      { table: "(select 'a' as id union all select 'b')", key: "id" },
      { table: "(select 'a' as id union all select 'a')" },
      { table: "(select 'a' as id where 0)" },
    ],
    [`${checks}reconcile.sql`]: [
      { source: amounts(1, 2), target: amounts(3), tolerance: "0" },
      { target: amounts(4) },
      { source: none(amounts(1)), target: none(amounts(1)) },
    ],
    [`${checks}null-rate.sql`]: [
      { table: "(select 1 as c)", column: "c", max_null_rate: "0" },
      { table: "(select null as c)" },
      { table: "(select 1 as c where 0)" },
    ],
    [`${checks}accepted-range.sql`]: [
      { values: "select 5 as value", low: "0", high: "9", max_bad_rows: "0" },
      { values: "select 10 as value" },
      { values: none("select 5 as value") },
    ],
    [`${checks}freshness.sql`]: [
      { source: day("2026-01-02", 5), target: day("2026-01-02", 5), tolerance: "0" },
      { target: day("2026-01-01", 5) },
      { source: none(day("2026-01-02", 5)), target: none(day("2026-01-02", 5)) },
    ],
    [`${checks}age.sql`]: [
      { newest: "select '2026-01-02' as newest_at, 180 as age_minutes", max_age_minutes: "180" },
      { newest: "select '2026-01-02' as newest_at, 181 as age_minutes" },
      { newest: "select null as newest_at, null as age_minutes" },
    ],
    [`${checks}volume.sql`]: [
      { counts: "select 1 as period, 10 as row_count union all select 2, 10", period: "2", baseline_periods: "1", min_ratio: "0.5", max_ratio: "1.5" },
      { counts: "select 1 as period, 10 as row_count union all select 2, 4" },
      { counts: none("select 1 as period, 10 as row_count") },
    ],
    "sql-unslop/references/same-result.sql": [
      { before: "select 1 as k", after: "select 1 as k", columns: "k" },
      { after: "select 2 as k" },
      { before: none("select 1 as k"), after: none("select 1 as k") },
    ],
  };
  test("every SQL check the table names is run through a form here", () => {
    const table = text.slice(0, text.indexOf("## As a dbt test"));
    const inTable = [...table.matchAll(/`([a-z-]+\.sql)` of/g)].map((m) => m[1]);
    const ran = [...Object.keys(verdicts).map((p) => p.split("/").at(-1)), "compare-definitions.sql"];
    expect([...new Set(inTable)].sort()).toEqual(ran.sort());
  });
  for (const [path, [pass, fail, empty]] of Object.entries(verdicts)) {
    test(`${path.split("/").at(-1)} as a dbt test: no row when it passes, one when it fails or reads nothing`, () => {
      const rows = (change) => run(forms[0], "{{filled check}}", path, { ...pass, ...change });
      expect(rows({})).toEqual([]);
      expect(rows(fail)).toMatchObject([{ ok: 0 }]);
      expect(rows(empty)).toMatchObject([{ ok: 0 }]);
    });
  }

  describe("compare-definitions.sql as a dbt test", () => {
    const keyed = (...list) => list.map(([k, p, n]) => `select '${k}' as metric_key, '${p}' as period, ${n} as amount`).join(" union all ");
    const both = [["k1", "2026-01-01", 100], ["k2", "2026-01-01", 200]];
    const compared = (a, b) => run(forms[1], "{{filled compare-definitions.sql}}", "definition-grill/references/compare-definitions.sql", { definition_a: a, definition_b: b });
    const empty = none(keyed(both[0]));

    test("returns no row when every key is equal", () => {
      expect(compared(keyed(...both), keyed(...both))).toEqual([]);
    });
    test("returns a row when amounts differ although the totals are equal", () => {
      expect(compared(keyed(...both), keyed(["k1", "2026-01-01", 200], ["k2", "2026-01-01", 100]))).toEqual([{ compared_keys: 2, different_keys: 2 }]);
    });
    test("returns a row for a period that differs, and for a key on one side only", () => {
      expect(compared(keyed(...both), keyed(both[0], ["k2", "2026-01-02", 200]))).toEqual([{ compared_keys: 2, different_keys: 1 }]);
      expect(compared(keyed(...both), keyed(both[0]))).toEqual([{ compared_keys: 2, different_keys: 1 }]);
      expect(compared(keyed(both[0]), keyed(...both))).toEqual([{ compared_keys: 2, different_keys: 1 }]);
    });
    test("returns a row when one side is empty, and when both are", () => {
      expect(compared(keyed(...both), empty)).toEqual([{ compared_keys: 2, different_keys: 2 }]);
      expect(compared(empty, empty)).toEqual([{ compared_keys: 0, different_keys: 0 }]);
    });
    test("misses a repeated key, so the template asks for check-keys.sql beside it", () => {
      expect(compared(keyed(both[0], both[0]), keyed(both[0]))).toEqual([]);
      expect(text).toContain("It misses a key that repeats on one side, so add `check-keys.sql` of **definition-grill** as a second test.");
    });
  });
});

describe("review report", () => {
  const text = read("templates/review-report.md");
  const rule = read("rules/change-review.md");
  test("has a row for each viewpoint of the rule, in its words", () => {
    const viewpoints = [...rule.matchAll(/^\| (\d) \| ([^|]+) \|/gm)].map((m) => `${m[1]} | ${m[2]}`);
    expect(viewpoints.length).toBe(8);
    for (const v of viewpoints) expect(text).toContain(`| ${v} |`);
  });
  test("has a place for each priority, the unproven list, and what was not looked at", () => {
    for (const heading of ["## P0", "## P1", "## P2", "## Unproven", "## Not looked at"]) expect(text).toContain(heading);
    expect(rule).toContain("(../templates/review-report.md)");
  });
});

describe("this repository's decision records", () => {
  const dir = fileURLToPath(new URL("../docs/decisions", import.meta.url));
  const index = readFileSync(join(dir, "index.md"), "utf8");
  const records = readdirSync(dir).filter((f) => f !== "index.md");
  for (const file of records) {
    test(`${file}: the list shows its status`, () => {
      const m = frontmatter(readFileSync(join(dir, file), "utf8"));
      const label = m.superseded_by ? `（置き換え済み → [${m.superseded_by.slice(0, 4)}](${m.superseded_by})）` : { draft: "（提案中）", stable: "（有効）", deprecated: "（廃止）" }[m.status];
      expect(index.split("\n").find((l) => l.startsWith(`- [${file.slice(0, 4)} `))).toEndWith(label);
      expect(existsSync(join(dir, m.superseded_by ?? file))).toBe(true);
    });
  }
  test("0003 is in force, and 0004 has replaced 0001 by it", () => {
    const meta = (n) => frontmatter(readFileSync(join(dir, records.find((f) => f.startsWith(n))), "utf8"));
    expect(meta("0003").status).toBe("stable");
    expect(meta("0004").status).toBe("stable");
    expect(meta("0001")).toMatchObject({ status: "deprecated", superseded_by: records.find((f) => f.startsWith("0004")) });
  });
});
