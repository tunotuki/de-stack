# NOTICE

de-stack is extracted from [tunotuki/dstack](https://github.com/tunotuki/dstack) at commit [`f43dacc`](https://github.com/tunotuki/dstack/commit/f43dacc), which is a fork of MIT-licensed work. de-stack is released under the [MIT license](LICENSE). Every copyright notice of the work it contains is kept there. This is not legal advice.

## Lineage

| source | what de-stack has from it | copyright | license |
| --- | --- | --- | --- |
| [tunotuki/dstack](https://github.com/tunotuki/dstack) | the data skills, the nine principles, the data playbooks, the SQL, the scripts, and the tests | (c) 2026 tunotuki | MIT, [LICENSE](LICENSE) |
| [michael-denyer/pstack-claude](https://github.com/michael-denyer/pstack-claude) at [`abedb40`](https://github.com/michael-denyer/pstack-claude/commit/abedb40100a6fab56f991bfcd76834a4d9191418), the repository dstack was forked from | the SessionStart hook and its tests, the form of the router skill, the playbooks, the `de-agent` agent, and the worker rules | (c) 2026 Michael Denyer | MIT, [LICENSE](LICENSE) |
| pstack by Lauren Tan, in [cursor/plugins](https://github.com/cursor/plugins/tree/e46364b8be46000b7df0f260550cd712afbb8d36/pstack), which pstack-claude ports | the originals of the router skill, the playbook form, and the agent. `test-first-data`, `lineage-impact`, `quality-watch`, and `sql-unslop` adapt its `tdd`, `blast-radius`, `create-verification-skill`, and `unslop`. `incident-triage` follows the steps of its Bug fix playbook, and the `sql-reviewer` agent the form of its `comment-sicko` agent | (c) 2026 Lauren Tan | MIT, [LICENSE](LICENSE) |
| [mattpocock/skills](https://github.com/mattpocock/skills) at [`fe3b143`](https://github.com/mattpocock/skills/commit/fe3b143d813e0d9f0b22531e4e4c5f239745d643) | `grilling`, unchanged. `data-modeling-docs` and the opening of `definition-grill`, adapted from its `domain-modeling` and `grill-with-docs`. The rules `ledger-ownership` and `decision-records` carry text from that adaptation | (c) 2026 Matt Pocock | MIT, [LICENSE-mattpocock-skills](LICENSE-mattpocock-skills) |

No file from Cursor's `cursor-team-kit` or `thermos` is in de-stack, so their license files are not carried over.

## What changed in the extraction

- The rules inside the skills moved to `plugins/de-stack/rules/`, one topic per file, and the skills link them. The nine principle skills became rule files.
- The router skill, the worker rules, and the setup skill were rewritten and shortened. References to parts of dstack that are not here were removed.
- The rules and templates listed under "Written for de-stack" in [docs/extraction.md](docs/extraction.md) are new: (c) 2026 tunotuki, MIT.

## Ideas without text

Some practices follow ideas that are common in published books and articles on data engineering and on development with AI agents. Only the ideas were used. No text, table, or figure from a book is reproduced. The decision record form follows the field names of the [Open Knowledge Format](https://github.com/open-knowledge-format/open-knowledge-format) specification.
