---
type: Rule
title: "AI data access"
description: "How an agent or a chat tool is allowed to read warehouse data."
---

# AI data access

How to do it: [data-consumption](../skills/data-consumption/SKILL.md).

- **A prompt is not access control.** Enforce at the connection: the agent's identity reads only what it may show.
- Prefer the asking person's own credentials, so row and column rules apply to them. With a shared identity, give it a projection that holds no restricted column.
- Visible is not readable. A restricted column may be listed with its name and description and the note that it cannot be queried. Hiding it makes an agent invent one. Never list its sample values or its frequent values.
- Offer defined metrics first. Free SQL is off by default. When it is on, limit rows, bytes, and time, parse the statement, and allow `select` only. Parsing is a second line of defence, not the boundary.
- Mark an answer that did not come from a defined metric as unchecked.
- Log every call, refused and failed ones too, with the principal and without the values.
- Test with questions that must **not** be answered: an undefined metric, a restricted column, a write. Put recognisable fake values in restricted columns of the test data and check that they never appear in an answer or a log.
- Keep the number of tools small. A long list of similar tools makes an agent pick the wrong one.
