---
name: council
description: Have the latest Claude Fable and GPT Sol review the same work independently, in rounds, until both are satisfied. Use when Niklas says "council".
---

# Council

The council has two members: the latest Claude Fable (Claude provider) and the latest GPT Sol (Codex provider). Resolve both with `orchestrator_capabilities`. Niklas can name other members for one run. If a member is unavailable, tell him and stop instead of replacing it.

## Prepare

Handle open review comments, fix known problems and run the checks first. Skip fixes to code that is about to be replaced.

## Run a round

1. Start both members in parallel with `delegate_task` at high reasoning effort. Give both the same brief: the goal, the base commit, the diff command, what is out of scope and the check results. Tell them to review only, without edits, pushes, comments or subagents.
2. For code, or when he says `council N`, ask each for a score out of 10 or out of N. Ask them to flag low-value tests, and to accept direct proof in place of a permanent test for a narrow fix.
3. Check each finding against the code as it arrives. Start editing when both have answered.
4. Fix the real problems. Run a fresh round until both give the full score or say they are satisfied.

Keep the change small. Skip tests and helpers whose only purpose is a better score. If the change grows clearly, or a third round still leaves a disagreement, stop and give Niklas both positions.

## Report

Show the results in the thread. If a pull request is open, add this table to its description, before the attribution line:

```markdown
## Council review

| Member | Round 1 | Round 2 |
| --- | --- | --- |
| Claude Fable | 7/10 | 9/10 |
| GPT Sol | 8/10 | 10/10 |
```

Use the full model names. Write `no score` when a member gave none.

Adapted from [t3dotgg/tstack](https://github.com/t3dotgg/tstack) at `b4260d8` (MIT, see [LICENSE](LICENSE)).
