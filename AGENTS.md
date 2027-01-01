# Working on this repository

- Everything runs in containers. Commands: [CONTRIBUTING.md](CONTRIBUTING.md).
- Skills hold steps, rules hold what must be true: [rule-files](plugins/de-stack/rules/rule-files.md). After editing either, run `bun tools/check.mjs --write`.
- Write the failing test first. A moved sentence that `tests/rule-text.test.mjs` pins may change its file, not disappear.
- A design decision gets a record in [docs/decisions](docs/decisions/index.md), reviewed before the change that depends on it.
- This repository is public. No client name, no project-specific fact, no personal data, no secret, and no text copied from a book. Test data is synthetic.
- coder-auto-merge: false
