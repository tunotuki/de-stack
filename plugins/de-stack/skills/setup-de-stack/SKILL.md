---
name: setup-de-stack
description: Change how de-stack itself behaves. Sets how often it asks (the approval mode), turns the SessionStart hook on or off, and starts the project's own rule files. Use for /setup-de-stack, "ask me less", "confirm every step", or when a project starts using de-stack.
---

# Set up de-stack

The settings are a small file, the **sheet**. The user's sheet is `~/.claude/de-stack.md` (or `$CLAUDE_CONFIG_DIR/de-stack.md`) and counts in every project. A project's sheet is `.claude/de-stack.md` at the repository root. It replaces the user's sheet there and is committed.

1. **Ask which sheet**, the user's or the project's. Read it if it exists, and keep lines you do not change.
2. **Ask how often to ask.** Recommend `judgment-only`. Both modes keep every stop point ([approval-mode](../../rules/approval-mode.md), [stop-points](../../rules/stop-points.md)).
   - `judgment-only`, the default: ask only at a stop point and where only a person can decide.
   - `confirm-each`: also ask before each skill, each playbook step, and each Guided path gate.
3. **Ask whether the session hook stays on.** It loads the entry instructions at the start of a session. With it off, the user starts with `/de-stack:de-mode`.
4. **Write the sheet** in exactly this form:

```markdown
# de-stack settings

session hook: on
approval mode: judgment-only
```

5. **In a project, offer its rule files**, per [rule-files](../../rules/rule-files.md). Read the repository first, and create only the files for which you found a value, from the blank templates in `templates/project-rules/` that the rule links. Delete the lines without a value. Show the values you inferred and where you found them.
6. **Report** the file, the mode in force, and what overrides it: `DE_STACK_APPROVAL_MODE` and `DE_STACK_SESSION_HOOK` in the environment come before the sheet, and the user's own words in a session come before both for the mode. A new session picks up the change.
