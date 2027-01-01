// The structure check itself: it passes on the repository and fails on planted breaks.
import { afterAll, describe, expect, setDefaultTimeout, test } from "bun:test";
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

import { check, checkDecisions } from "../tools/check.mjs";

// Each check reads every file. On a slow bind mount that passes bun's 5 seconds.
setDefaultTimeout(60_000);

const root = fileURLToPath(new URL("..", import.meta.url));
const made = [];
afterAll(() => made.forEach((d) => rmSync(d, { recursive: true, force: true })));

// One copy off the mount. Each case copies that one, so no case sees another's break.
const pristine = mkdtempSync(join(tmpdir(), "de-stack-check-"));
made.push(pristine);
for (const p of ["plugins", "docs", ".claude-plugin", "README.md", "NOTICE.md", "CONTRIBUTING.md", "AGENTS.md", "LICENSE", "LICENSE-mattpocock-skills", "tools", "tests/dbt"]) cpSync(join(root, p), join(pristine, p), { recursive: true });

function copy() {
  const dir = mkdtempSync(join(tmpdir(), "de-stack-check-"));
  made.push(dir);
  cpSync(pristine, dir, { recursive: true });
  return dir;
}
const edit = (dir, path, f) => writeFileSync(join(dir, path), f(readFileSync(join(dir, path), "utf8")));
const skill = "plugins/de-stack/skills/cost-check/SKILL.md";
const rule = "plugins/de-stack/rules/scan-budget.md";

test("the repository passes", () => expect(check(root)).toEqual([]));

describe("a planted break is reported", () => {
  const cases = [
    ["a dead link", (d) => edit(d, skill, (t) => `${t}\n[x](references/none.md)\n`), "dead link references/none.md"],
    ["a skill that does not exist", (d) => edit(d, skill, (t) => `${t}\nRun **no-such-skill**.\n`), "**no-such-skill** is not a skill or a rule"],
    ["a rule no skill follows", (d) => writeFileSync(join(d, "plugins/de-stack/rules/left-over.md"), '---\ntype: Rule\ntitle: "x"\ndescription: "x"\n---\n'), "rules/left-over: no skill links it"],
    ["a rule without a type", (d) => edit(d, rule, (t) => t.replace("type: Rule\n", "")), "rules/scan-budget: type is not Rule"],
    ["a stale index", (d) => edit(d, rule, (t) => t.replace(/description: ".*"/, 'description: "Changed."')), "INDEX.md is stale"],
    ["a skill under another name", (d) => edit(d, skill, (t) => t.replace("name: cost-check", "name: cost")), 'skills/cost-check: name is "cost"'],
    ["two versions", (d) => edit(d, ".claude-plugin/marketplace.json", (t) => t.replace(/"version": ".*"/, '"version": "9.9.9"')), "marketplace.json is 9.9.9"],
  ];
  for (const [label, plant, message] of cases) {
    test(label, () => {
      const dir = copy();
      expect(check(dir)).toEqual([]);
      plant(dir);
      expect(check(dir).join("\n")).toContain(message);
    });
  }
});

describe("decision records", () => {
  function records(files) {
    const dir = mkdtempSync(join(tmpdir(), "de-stack-adr-"));
    made.push(dir);
    for (const [name, head] of Object.entries(files)) writeFileSync(join(dir, name), `---\n${head}\n---\n`);
    writeFileSync(join(dir, "index.md"), Object.keys(files).map((f) => `- [x](${f})`).join("\n"));
    return checkDecisions(dir).join("\n");
  }
  const ok = "type: Decision Record\nstatus: stable";

  test("a replaced record that names its successor passes", () => {
    expect(records({ "0001-a.md": "type: Decision Record\nstatus: deprecated\nsuperseded_by: 0002-b.md", "0002-b.md": ok })).toBe("");
  });
  for (const [label, files, message] of [
    ["a number used twice", { "0001-a.md": ok, "0001-b.md": ok }, "used twice"],
    ["an unknown status", { "0001-a.md": "type: Decision Record\nstatus: superseded" }, 'status "superseded"'],
    ["a missing status", { "0001-a.md": "type: Decision Record" }, "is not draft"],
    ["no type", { "0001-a.md": "status: draft" }, "no type"],
    ["a successor that does not exist", { "0001-a.md": "type: Decision Record\nstatus: deprecated\nsuperseded_by: 0009-x.md" }, "missing record"],
    ["a successor while still in force", { "0001-a.md": `${ok}\nsuperseded_by: 0002-b.md`, "0002-b.md": ok }, "without status deprecated"],
    ["a circle", { "0001-a.md": "type: D\nstatus: deprecated\nsuperseded_by: 0002-b.md", "0002-b.md": "type: D\nstatus: deprecated\nsuperseded_by: 0001-a.md" }, "in a circle"],
  ]) test(label, () => expect(records(files)).toContain(message));
});
