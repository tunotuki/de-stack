### Change flow

**The eight stages of a change, from plan to clean-up.** The data playbooks give the steps. This page gives their order and the gate between two stages. A gate opens on evidence, not on a statement.

| # | stage | what happens in data work | gate to the next stage | rule |
| --- | --- | --- | --- | --- |
| 1 | Plan | Write the plan: the specification (decision, grain, freshness, history, acceptance criteria), then the design and steps, then the test plan. This stage matters most. | no blank section, every criterion has its seven parts | [change-plan](../../../rules/change-plan.md) |
| 2 | Plan review: content | Fresh agents read the plan, one each for specification, design, and implementation. | zero P0 and zero open P1 | [plan-review](../../../rules/plan-review.md) |
| 3 | Plan review: tests | One agent that does nothing else looks for the broken input every planned check would pass. | each criterion has a check that can fail | [plan-review](../../../rules/plan-review.md) |
| 4 | Build | Write the failing checks first and see them fail, then build in a development target. Pick the formation below. | the planned files and nothing else changed | [failing-check-first](../../../rules/failing-check-first.md) |
| 5 | Checks green | Finish the tests of the plan and run all of them: unit tests, data tests, and end to end from the source to the table a reader opens, with the `verify-<pipeline>` skill. Work until no check is red. | every check passes, and the output is quoted | [checks-that-can-fail](../../../rules/checks-that-can-fail.md) |
| 6 | Change review | Fresh agents review the diff by viewpoint. Findings go back to stage 4, and the checks of stage 5 run again. | the end condition of the review | [change-review](../../../rules/change-review.md) |
| 7 | A person's review | A person reads at the depth the damage calls for. Stop points are asked here, each with its plan and dry-run result. | the person's answer | [human-review-depth](../../../rules/human-review-depth.md) |
| 8 | Scheduled clean-up | On a schedule, also at night: refactor in small steps with the tests as the net. | same rows before and after | [scheduled-refactoring](../../../rules/scheduled-refactoring.md) |

**Formation for stage 4.** Pick the smallest that fits.

- *One agent*: one model, or steps that depend on each other.
- *Builder and checker*: one agent writes the checks from the specification, another the model. Use it when a wrong number is costly, so that the checks do not copy the model's mistake.
- *Parallel builders*: several models that share no file and no table. Settle names, grain, and contracts in the plan first, and give each builder its own branch and its own development schema.

**Which stages may be skipped.** Write `skip: <reason>` in the task list.

- A change that needs no plan by [change-plan](../../../rules/change-plan.md) starts at 4. Stages 4 to 7 are never skipped, and 7 may be light.
- An **Incident** starts by finding the cause. When the repair is known, it enters at 1 if it needs a plan, or else at 4.
- In **Guided path**, each gate that changes something runs 1 to 7 inside the gate. One plan may serve several gates.

There are no fixed times. A rough guide is that stages 1 to 3 deserve more attention than stage 4.

**In `judgment-only` mode this flow adds no questions.** Write the plan, have it reviewed, and go on. The plan is shown when a stop point is reached.

**Reply:** the plan's path, the findings of each review and how each was settled, the check results, what the person must decide, and the stages skipped with the reason.
