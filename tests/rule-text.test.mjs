// Sentences that carry a rule somebody paid for. Each must be in the skill or in
// a rule the skill links, so a rule can move between files but not get lost.
// "dstack#N" is the issue in the repository de-stack was taken from.
import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { links } from "../tools/check.mjs";

const skills = fileURLToPath(new URL("../plugins/de-stack/skills", import.meta.url));
const pinned = [
  ["dstack#9 a definition conflict is settled by rows", "definition-grill/SKILL.md", "A conflict is settled by rows, never by preference."],
  ["dstack#9 every class of difference gets a cause", "definition-grill/SKILL.md", "A class you cannot attribute is an open fact, not a question for the user."],
  ["dstack#9 the comparison checks keys before joining", "definition-grill/references/compare-definitions.md", "A duplicate key would fan out the comparison join and invent differences."],
  ["dstack#9 the glossary holds no formulas", "data-modeling-docs/SKILL.md", "they do not belong in `GLOSSARY.md`"],
  ["dstack#9 requirements-grill does not own the ledgers", "requirements-grill/SKILL.md", "This skill does not edit `GLOSSARY.md` or `METRICS.md`."],
  ["dstack#68 the agent never approves for the requester", "requirements-agreement/SKILL.md", "The agent never approves for the requester."],
  ["dstack#68 an acceptance criterion must be able to fail", "requirements-agreement/SKILL.md", 'Write each acceptance criterion so it can fail.'],
  ["dstack#68 no work on a change before its approval", "requirements-agreement/SKILL.md", "Do not edit the model, the SQL, or the document for a change before the change is approved."],
  ["dstack#77 a served metric is read from its implementing model, not recomputed", "data-consumption/SKILL.md", "Serving it means a reader gets that model's column, not a new calculation of it."],
  ["dstack#77 an unused table is a candidate, not a verdict", "data-consumption/SKILL.md", "a candidate for retirement, not a verdict"],
  ["dstack#77 the agent does not release data outside the organization", "data-consumption/SKILL.md", "The agent writes these down and stops; it does not release."],
  ["dstack#11 the failing check runs before the fix", "test-first-data/SKILL.md", "Confirm it fails for the reason you predicted. Quote the failure content, not the status line."],
  ["dstack#11 a uniqueness test does not prove the sums", "test-first-data/SKILL.md", "A uniqueness test passes on a table whose sums are wrong."],
  ["dstack#11 dbt's breaking-change check is a warning by default", "schema-diff/SKILL.md", "Without the option the check never fails CI."],
  ["dstack#11 lineage safety is proven by a query", "lineage-impact/SKILL.md", "Every row outside `same` must be a row you predicted. A row you did not predict is the finding."],
  ["dstack#11 INFORMATION_SCHEMA.JOBS is scoped to one project", "lineage-impact/SKILL.md", "but only for jobs run in the project you query it in, in one region"],
  ["dstack#11 a missing byte count is not a match", "cost-check/SKILL.md", "do not count the label as matching"],
  ["dstack#11 cost-check embeds no prices", "cost-check/SKILL.md", "this skill does not convert bytes to money"],
  ["dstack#73 Constrained environment replaces a check it cannot run and never drops it", "de-mode/playbooks/constrained-environment.md", "Replace a check you cannot run with one that you can. Never drop it."],
  ["dstack#13 a failing check is a finding, not a reason to loosen it", "quality-watch/SKILL.md", "Never raise a tolerance, add a filter, or delete a check to make the run pass."],
  ["dstack#13 reconcile against the layer below, not only the neighbour", "quality-watch/SKILL.md", "a reconciliation between two wrong tables passes"],
  ["dstack#13 the generated skill owns its target", "quality-watch/SKILL.md", "Do not generate a skill that writes to a location the run does not own."],
  ["dstack#13 the generated skill is run before it is handed over", "quality-watch/SKILL.md", "After Cleanup, confirm the evidence still exists at the named location."],
  ["dstack#13 a live run named a skill verify-dbt_events, which is not a valid skill name", "quality-watch/SKILL.md", "the dbt project `dbt_events` gets `verify-dbt-events`"],
  ["dstack#13 sql-unslop rule numbers are stable", "sql-unslop/SKILL.md", "Rule numbers are stable ids that other skills and reviews cite."],
  ["dstack#13 a rewrite that changes the result is not unslop", "sql-unslop/SKILL.md", "A changed result is a behavior change, not a cleanup."],
  ["dstack#13 incident-triage does not fix", "incident-triage/SKILL.md", "This skill finds and attributes. It does not fix."],
  ["dstack#13 a definition difference goes back to definition-grill", "incident-triage/SKILL.md", "Nothing in the pipeline changes until the definition is settled."],
  ["wrong number or logic change", "de-mode/SKILL.md", "→ **test-first-data**. The failing check runs before the fix."],
  ["personal data first", "de-mode/SKILL.md", "→ **data-protection**, and classify the columns first."],
  ["incident before SQL", "de-mode/SKILL.md", "→ **incident-triage**, before you change any SQL."],
  ["a limit removes no check", "de-mode/SKILL.md", "A limit names a substitute check and never removes one."],
  ["a green build is not evidence", "de-mode/SKILL.md", "A green build is not that evidence."],
  ["skipped skills are named", "de-mode/SKILL.md", "each skill the matched row lists that you did not run"],
  ["unknown target", "de-mode/SKILL.md", "When you cannot tell whether a target is production, it is production."],
  ["weakened check", "de-mode/playbooks/change-flow.md", "A weakened check is P0 unless the diff says why."],
  ["review is not approval", "de-mode/playbooks/change-flow.md", "A passed review is not an approval to write to production"],
  ["review end", "de-mode/playbooks/change-flow.md", "After three rounds without an end, stop."],
  ["night work stops", "de-mode/playbooks/change-flow.md", "An unattended run never crosses a stop point and never merges"],
  ["superseded records stay", "data-modeling-docs/SKILL.md", "Do not rewrite the old body, and do not delete the file."],
  ["agreement in Git", "requirements-agreement/SKILL.md", "Whatever the medium, the result is recorded in Git."],
  ["a domain's inner tables stay inside", "modeling-conventions/SKILL.md", "Another domain reads only the marts a domain publishes, never its staging or intermediate models."],
  ["a model only selects", "modeling-conventions/SKILL.md", "A model is one `select`."],
  ["one writer per partition", "ingest-patterns/SKILL.md", "Two jobs never write the same partition at the same time"],
  ["no real personal value in evidence", "data-protection/SKILL.md", "Never paste a real personal value"],
  ["no rename for style", "de-mode/playbooks/schema-change.md", "Do not rename a column only to fit a naming rule."],
  ["a draft does not reach production unseen", "data-modeling-docs/SKILL.md", "show the record with that question"],
  ["a prompt is not access control", "data-consumption/SKILL.md", "A prompt is not access control."],
];

function withRules(file) {
  const text = readFileSync(file, "utf8");
  const rules = links(text).filter((l) => /rules\/[a-z0-9-]+\.md/.test(l));
  return [text, ...new Set(rules)].map((t, i) => (i ? readFileSync(resolve(dirname(file), t.split("#")[0]), "utf8") : t)).join("\n");
}

describe("rule text", () => {
  for (const [source, file, phrase] of pinned) {
    test(`${file}: ${source}`, () => expect(withRules(join(skills, file))).toContain(phrase));
  }
});
