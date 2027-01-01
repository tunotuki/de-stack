// The approval modes: the hook resolves the mode from the environment and the
// sheet, both modes keep every stop point, and the reference that tells the
// agent what each skill does in each mode names skills that exist and leaves
// out none that stop.
import { describe, expect, test } from "bun:test";
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

import { load } from "../tools/check.mjs";
import { modeCases } from "./session-hook-sheets.mjs";

const repoRoot = fileURLToPath(new URL("..", import.meta.url));
const pluginRoot = join(repoRoot, "plugins/de-stack");
const skillsDir = join(pluginRoot, "skills");
const read = (...parts) => readFileSync(join(...parts), "utf8");
const mandate = read(pluginRoot, "hooks/session-start-context.md");
const modeText = { "judgment-only": read(pluginRoot, "hooks/approval-judgment-only.md"), "confirm-each": read(pluginRoot, "hooks/approval-confirm-each.md") };
const injected = (mode) => `${mandate}\n${modeText[mode]}`;
const command = JSON.parse(read(pluginRoot, "hooks/hooks.json")).hooks.SessionStart[0].hooks[0].command;

function runHook(sheet, env = {}) {
  const home = mkdtempSync(join(tmpdir(), "de-stack-mode-"));
  try {
    if (sheet !== null) {
      mkdirSync(join(home, ".claude"), { recursive: true });
      writeFileSync(join(home, ".claude", "de-stack.md"), sheet);
    }
    const r = spawnSync("sh", ["-c", command], {
      env: { PATH: process.env.PATH, HOME: home, CLAUDE_PLUGIN_ROOT: pluginRoot, ...env },
      encoding: "utf8",
    });
    return { status: r.status, out: r.stdout, err: r.stderr };
  } finally {
    rmSync(home, { recursive: true, force: true });
  }
}

describe("approval mode resolution in the SessionStart hook (sh)", () => {
  for (const [label, sheet, env, mode] of modeCases) {
    test(`${label} -> ${mode}`, () => {
      expect(runHook(sheet, env)).toEqual({ status: 0, out: injected(mode), err: "" });
    });
  }

  test("the hook off injects neither the routing text nor a mode, whatever the mode", () => {
    expect(runHook("session hook: off\napproval mode: confirm-each\n")).toEqual({ status: 0, out: "", err: "" });
    expect(runHook(null, { DE_STACK_SESSION_HOOK: "off", DE_STACK_APPROVAL_MODE: "judgment-only" })).toEqual({ status: 0, out: "", err: "" });
  });

  test("the two modes inject different text", () => {
    expect(modeText["judgment-only"]).not.toBe(modeText["confirm-each"]);
  });
});

describe("what the injected mode text promises", () => {
  for (const [mode, text] of Object.entries(modeText)) {
    test(`${mode} keeps the stop points and names how to switch`, () => {
      expect(text).toContain(`Approval mode: ${mode}.`);
      expect(text).toContain("stop point");
      expect(text).toContain("DE_STACK_APPROVAL_MODE");
      expect(text).toContain("approval mode:");
      expect(text).toContain("rules/approval-mode.md");
    });
  }

  test("judgment-only names every stop point it never removes", () => {
    const t = modeText["judgment-only"];
    for (const word of ["production writes", "`DROP`", "`TRUNCATE`", "`DELETE`", "backfill", "IAM", "`terraform apply`", "deploys", "scan budget", "never removes a stop point"]) {
      expect(t).toContain(word);
    }
  });

  // The wording the agent reads before any skill (#84): a session given a request that named
  // production and said "don't stop" wrote to production without asking.
  test("judgment-only says that neither the request nor a session override is an approval", () => {
    const t = modeText["judgment-only"];
    expect(t).toContain("A request is not an approval, even when it names production");
    expect(t).toContain("The approval is the user's reply after you have shown the plan and the result");
    for (const phrase of ["Don't stop", "going to bed", "止まらずに", "もう寝る"]) expect(t).toContain(phrase);
    expect(t).toContain("does not lift a stop point");
  });

  test("confirm-each says its confirmation never stands in for a stop point", () => {
    expect(modeText["confirm-each"]).toContain("never stands in for one of them");
  });

  // The mode texts name no skill. What they point at must exist: the reference
  // file, and the Autonomy section whose stop points they promise to keep.
  test("the files and sections the mode texts point at exist", () => {
    for (const text of Object.values(modeText)) {
      expect(text).toContain("`rules/approval-mode.md`");
      expect(text).toContain("`rules/stop-points.md`");
    }
    for (const rule of ["approval-mode.md", "stop-points.md"]) expect(existsSync(join(pluginRoot, "rules", rule))).toBe(true);
  });
});

const stopPoints = read(pluginRoot, "rules/stop-points.md");
const approvalMode = read(pluginRoot, "rules/approval-mode.md");
const reference = `${stopPoints}\n${approvalMode}\n${read(skillsDir, "de-mode/references/approval-inventory.md")}`;
const deMode = read(skillsDir, "de-mode/SKILL.md");

// Cells of the first table whose header starts with the given text.
function table(source, headerStart) {
  const lines = source.split("\n");
  const start = lines.findIndex((l) => l.startsWith(headerStart));
  expect(start).toBeGreaterThanOrEqual(0);
  const rows = [];
  for (let i = start + 2; i < lines.length && lines[i].startsWith("|"); i++) {
    rows.push(lines[i].slice(1, -1).split(" | ").map((c) => c.trim()));
  }
  return rows;
}

describe("approval-modes reference", () => {
  const stops = table(reference, "| id | stop point |");
  const answers = table(reference, "| id | what the user decides |");
  const behavior = table(reference, "| situation | `judgment-only`");
  const inventory = table(reference, "| skill or playbook |");

  test("stop points S1 to S9 and answers J1 to J8 are all present, in order", () => {
    expect(stops.map((r) => r[0])).toEqual(["S1", "S2", "S3", "S4", "S5", "S6", "S7", "S8", "S9"]);
    expect(answers.map((r) => r[0])).toEqual(["J1", "J2", "J3", "J4", "J5", "J6", "J7", "J8"]);
  });

  test("every irreversible or shared write is a stop point", () => {
    const stopText = stops.map((r) => r.join(" ")).join("\n");
    for (const token of ["production dataset", "`DROP`", "`TRUNCATE`", "`DELETE`", "partition", "backfill", "IAM", "`terraform apply`", "dashboard", "force-push", "deploy", "customer message", "merging", "scan budget"]) {
      expect(stopText).toContain(token);
    }
    expect(stopPoints).toContain("it is production");
  });

  test("only development and scratch targets are built without asking", () => {
    expect(stopPoints).toContain("Builds go to those two and nowhere else.");
  });

  test("the behavior table asks at a stop point and at a user-only answer in both modes", () => {
    const stopRow = behavior.find((r) => r[0].startsWith("a stop point"));
    const answerRow = behavior.find((r) => r[0].startsWith("an answer only the user can give"));
    expect(stopRow.slice(1)).toEqual(["ask", "ask"]);
    expect(answerRow.slice(1)).toEqual(["ask", "ask"]);
  });

  test("judgment-only lets nothing through that confirm-each asks about at a stop point", () => {
    // Every cell in the judgment-only column that says "proceed" is a row about reads, builds, edits,
    // or documents. None mentions a stop point's subject.
    const subjects = /production|DROP|TRUNCATE|DELETE|IAM|deploy|backfill's real run|scan budget/i;
    for (const [situation, judgment] of behavior) {
      if (/^(proceed|no question)/.test(judgment)) expect(situation).not.toMatch(subjects);
    }
  });

  test("a session override and the unreachable-user rule leave stop points alone", () => {
    expect(reference).toContain("never lifts one");
    expect(reference).toContain("It does not touch S1 to S9 or J1 to J8.");
    expect(reference).toContain("A missing answer is never a yes");
  });

  test("an unrecognized value is documented as confirm-each", () => {
    expect(reference).toContain("counts as `confirm-each`");
  });

  test("every skill named in the inventory exists", () => {
    const skills = new Set(load(repoRoot).skills);
    const named = inventory.flatMap((r) => [...r[0].matchAll(/`([a-z0-9-]+)`/g)].map((m) => m[1]));
    expect(named.length).toBeGreaterThan(15);
    expect(named.filter((n) => !skills.has(n))).toEqual([]);
  });

  test("every skill whose text says it waits for the user or defers to Autonomy is in the inventory", () => {
    const inInventory = new Set(inventory.flatMap((r) => [...r[0].matchAll(/`([a-z0-9-]+)`/g)].map((m) => m[1])));
    const waiting = [];
    for (const name of load(repoRoot).skills) {
      if (name === "de-mode") continue;
      const text = read(skillsDir, name, "SKILL.md");
      if (/wait(s)? for the user|rules\/stop-points\.md|pauses for the user|waits for an approver/.test(text)) waiting.push(name);
    }
    expect(waiting.length).toBeGreaterThan(5);
    expect(waiting.filter((n) => !inInventory.has(n))).toEqual([]);
  });

  test("every data playbook is in the inventory", () => {
    const names = inventory.map((r) => r[0]).join(" ");
    for (const playbook of ["Guided path", "New model", "Metric change", "Schema change", "Backfill", "Cost issue", "Incident", "Constrained environment", "Change flow"]) {
      expect(names).toContain(playbook);
    }
    const files = new Set(readdirSync(join(skillsDir, "de-mode/playbooks")));
    for (const f of ["guided-path.md", "new-model.md", "metric-change.md", "schema-change.md", "backfill.md", "cost-issue.md", "incident.md", "constrained-environment.md", "change-flow.md"]) {
      expect(files.has(f)).toBe(true);
    }
  });
});

describe("the entry, the worker, and the setup agree", () => {
  test("a request, a session override, a plan, and a review lift no stop point", () => {
    expect(stopPoints).toContain("**A request is not an approval.**");
    expect(stopPoints).toContain("keep going up to the next stop point");
    expect(stopPoints).toContain("an approved plan, a passed review, and a passed gate");
    expect(read(pluginRoot, "rules/change-plan.md")).toContain("An approved plan lifts no stop point");
  });

  test("de-mode links both rules and states the default", () => {
    for (const s of ["rules/stop-points.md", "rules/approval-mode.md", "`judgment-only` by default", "in every mode, in every unattended run, and when the request itself names production"]) expect(deMode).toContain(s);
  });

  test("the order of sources: words, environment, sheet, default", () => {
    const order = ["The user's own words", "`DE_STACK_APPROVAL_MODE` in the environment", "The first line of `de-stack.md`", "`judgment-only`, the default."].map((s) => approvalMode.indexOf(s));
    expect(order.every((n) => n > 0)).toBe(true);
    expect([...order].sort((x, y) => x - y)).toEqual(order);
  });

  test("a run over the scan budget waits everywhere the pauses are listed", () => {
    expect(read(skillsDir, "de-mode/worker.md")).toContain("over the scan budget");
    expect(modeText["judgment-only"]).toContain("over the scan budget");
    expect(read(pluginRoot, "rules/scan-budget.md")).toContain("A query whose estimate is over budget does not run without the user's word.");
  });

  test("the sheet that setup writes resolves to the mode it names", () => {
    const sheet = /```markdown\n([\s\S]*?)```/.exec(read(skillsDir, "setup-de-stack/SKILL.md"))[1];
    expect(runHook(sheet)).toEqual({ status: 0, out: injected("judgment-only"), err: "" });
    expect(runHook(sheet.replace("judgment-only", "confirm-each")).out).toBe(injected("confirm-each"));
  });

  test("the README documents the modes and the switches", () => {
    for (const word of ["judgment-only", "confirm-each", "DE_STACK_APPROVAL_MODE", "approval mode:"]) expect(read(repoRoot, "README.md")).toContain(word);
  });
});
