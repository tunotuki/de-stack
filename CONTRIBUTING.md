# Contributing

Docker is the only requirement.

```bash
docker build -t de-stack-test .
docker run --rm -v "$PWD:/w" -w /w de-stack-test bun tools/check.mjs --write   # structure and rule index
docker run --rm -v "$PWD:/w:ro" -w /w de-stack-test bun test tests/

docker build -t de-stack-dbt tests/dbt                                         # dbt and DuckDB, pinned
docker run --rm -v "$PWD:/w:ro" -w /w de-stack-dbt python tests/dbt/scenarios.py
```

The other scenario files in `tests/dbt/` run the same way. CI runs all of them, and the PowerShell hook on a Windows runner.

Change through an issue, a branch, and a pull request. Before you open it, review the change by [change-review](plugins/de-stack/rules/change-review.md) and scan it for secrets with [gitleaks](https://github.com/gitleaks/gitleaks).

Report a security problem through [a private advisory](https://github.com/tunotuki/de-stack/security/advisories/new), not an issue.
