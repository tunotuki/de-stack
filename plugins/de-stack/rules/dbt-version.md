---
type: Rule
title: "dbt version"
description: "Which dbt major version a new project starts on, and what that changes."
---

# dbt version

How to do it: [modeling-conventions](../skills/modeling-conventions/SKILL.md).

Start a new project on dbt v2. Keep a v1 project on v1 until its packages and materializations are checked. The facts below are from dbt's [upgrade guide](https://docs.getdbt.com/docs/dbt-versions/dbt-upgrade/upgrading-to-v2), read on 2027-01-02.

- Two distributions exist: `dbt`, which dbt recommends, and `dbt-oss`, for an organization that must use the Apache 2.0 runtime. Record the choice as a decision, and read the license of the one you install.
- v2 rejects what v1 ignored: a misspelled config, an unknown YAML key, an unused config path, a duplicate key. Resolve every deprecation warning first. On v1.12, `--use-v2-parser` shows the parse errors without moving.
- `dbt check` runs project rules written in SQL at parse time, and `dbt build` runs them too. Use it for rules such as "every model has a description".
- SQLFluff is not natively compatible with v2. v2 has `dbt lint`.
- v1 and v2 can run side by side: the manifest is `v12` in both.
- Pin the exact version in the project and in CI.

**What was measured on which version.** Every result marked *measured* in de-stack ran on dbt Core 1.12.7. None ran on v2. Run the check again on your version before you rely on one.
