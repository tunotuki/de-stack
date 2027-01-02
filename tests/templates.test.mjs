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

  test("cost.md has the line scan-budget.md reads", () => {
    expect(read("rules/scan-budget.md")).toContain("a `scan budget:` line in the project's `.claude/rules/de-stack/cost.md`");
    expect(read("templates/project-rules/cost.md")).toMatch(/^scan budget: \{\{[^}]+\}\}$/m);
  });
});

describe("templates are blank", () => {
  // What is left after the placeholders and comments may not hold a number: a
  // number there is a threshold or an example somebody would copy. Ids (AC1, S1),
  // section numbers, step numbers, and the OKF form are not values.
  const stripped = (text) =>
    text
      .replace(/<!--[\s\S]*?-->/g, "")
      .replace(/\{\{[\s\S]*?\}\}/g, "")
      .replace(/\b(AC|S|P)\d+\b/g, "")
      .replace(/^## \d+\. /gm, "")
      .replace(/^\| \d+ \|/gm, "|");
  for (const path of files(join(plugin, "templates"), ".md")) {
    const name = path.slice(join(plugin, "templates").length + 1).replaceAll("\\", "/");
    // The two lines of advice about a cancelling total and the check pattern explain the form.
    const text = stripped(readFileSync(path, "utf8")).replace("+100 and -100 cancel", "").replace("where ok <> 1", "").replace("`1 as amount`", "");
    test(name, () => expect(text.match(/.*\d.*/g) ?? []).toEqual([]));
  }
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

  // dbt fails a test that returns rows. The check templates always return a row.
  const wrapper = /```sql\n([\s\S]*?)```/.exec(text)?.[1] ?? "";
  const asDbtTest = (table) => {
    const sql = read("skills/quality-watch/references/checks/grain.sql").replaceAll("{{table}}", table).replaceAll("{{key}}", "id");
    return new Database(":memory:").query(wrapper.replace("{{filled check}}", sql)).all();
  };
  test("the dbt form returns no row for a passing check", () => {
    expect(asDbtTest("(select 'a' as id union all select 'b')")).toEqual([]);
  });
  test("the dbt form returns a row for a repeated key", () => {
    expect(asDbtTest("(select 'a' as id union all select 'a')")).toMatchObject([{ repeated_keys: 1, ok: 0 }]);
  });
  test("the dbt form returns a row for an empty table", () => {
    expect(asDbtTest("(select 'a' as id where 0)")).toMatchObject([{ row_count: 0, ok: 0 }]);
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
