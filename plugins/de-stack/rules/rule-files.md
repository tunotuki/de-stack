---
type: Rule
title: "Rule files"
description: "Where rules live, how a rule file is named, and what belongs in a rule and not in a skill."
---

# Rule files

How to do it: [setup-de-stack](../skills/setup-de-stack/SKILL.md).

- **A skill is the way in and the way through**: when to use it, the steps, the commands, the evidence to return. **A rule is what must hold**, whoever does the work.
- One file, one topic. When a file needs "and" in its title for two unrelated things, split it.
- Name the file for its content in lowercase words with hyphens: `latest-row-per-key.md`, not `ingest-2.md` or `misc.md`. A name is never reused for another topic.
- A skill links the rules it follows and does not repeat them. A rule links the skill that carries it out and holds no steps.
- Each rule file starts with `type: Rule`, a `title`, and a one-line `description`. [INDEX.md](INDEX.md) is generated from them and from the links in the skills.

## Rules of your own project

de-stack's rules hold for every project. What your project decided goes in the project, one topic per file, in `.claude/rules/de-stack/`:

| file | holds |
| --- | --- |
| [`modeling.md`](../templates/project-rules/modeling.md) | conformed dimensions, which ones keep history, the borders between domains |
| [`naming.md`](../templates/project-rules/naming.md) | column and dataset names |
| [`ingestion.md`](../templates/project-rules/ingestion.md) | per source: pattern, key, load column, longest delay, delete signal |
| [`testing.md`](../templates/project-rules/testing.md) | which test protects what, and the command for each |
| [`governance.md`](../templates/project-rules/governance.md) | sources with personal data, who reads what, retention |
| [`cost.md`](../templates/project-rules/cost.md) | the scan budget |
| [`orchestration.md`](../templates/project-rules/orchestration.md) | order, retries, timeouts |

- Write values and decisions there, not a copy of a de-stack rule. Where the two disagree, the project's file wins, except over a stop point.
- Start from the blank template the table links, and for another topic from [project-rule.md](../templates/project-rule.md). Delete each line that has no value yet, and leave no placeholder in the file. A `paths:` list loads the file only when a matching file is read or edited. Leave `paths` out of `cost.md`, because running a query touches no file.
- Create a file when its first value is decided. An empty rule file is noise.
