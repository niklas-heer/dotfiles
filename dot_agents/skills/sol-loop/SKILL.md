---
name: sol-loop
description: Have GPT Sol review a change in short rounds until it approves. Use when Niklas says "sol loop".
---

# Sol loop

The reviewer is the latest GPT Sol from the Codex provider, unless Niklas names another model. Resolve it with `orchestrator_capabilities` and start it with `delegate_task` and `role: "review"`. If it is unavailable, tell him and stop.

Run up to three rounds, or five for security, permissions, data loss and concurrency. Stop early when only small remarks are left, or your last edits touched only prose or formatting.

## 1. Set the scope

Keep unrelated changes out, and ask if they overlap with yours. The base is `git merge-base HEAD origin/<base branch>` after a fetch, or `HEAD` for uncommitted work alone. Run the checks first.

## 2. Send the brief

```
Review only. Do not edit, commit, push, comment on pull requests or start subagents.
Repository: <absolute path>
Base: <commit> (`git diff <base>`, plus untracked files from `git status --short`)
Intent: <one or two sentences>
Out of scope: <list>
Checks: <results, with missing or already failing ones>

Read the surrounding code. Look for real bugs, broken callers and mismatches with the intent.
Skip style unless it hides a bug. Prefer the smallest fix.
Flag code, guards and tests that are not needed.
Ask for a test only when you can name the likely regression and why current checks miss it.

Severity: blocker (the intent is broken), should (a real bug callers will hit), nit (the rest).
Reply with:
VERDICT: APPROVE or CHANGES
S1 [blocker|should|nit] <file>:<line> <problem>. Fix: <suggestion>
```

## 3. Handle findings

Check each finding and its severity yourself.

- **Agree:** make the smallest fix and prove it.
- **Disagree:** answer with evidence, such as a line, a test or output.
- **Nit or out of scope:** decline it in one line and note it as a follow-up.

Run the checks again. If review fixes make the change clearly larger, stop and ask Niklas.

## 4. Repeat

Start another round only when a blocker or `should` is open, or behavior changed since the last review. Send a new review task with the original brief, what you fixed or disputed, and the diff since the last round. Ask it to mark each earlier finding as `resolved` or `still open: <reason>`.

## 5. Finish

It is approved when no blocker or `should` is open on the current diff. Running out of rounds is not approval: summarize both positions and let Niklas decide.

Hold pushes during the loop. Afterwards the normal push rules apply. With a pull request open, add this line above its attribution line: `Reviewed with sol-loop: <N> rounds with <model>. Verdict: approved.`

Report the rounds, the model, the diff size before and after, what changed and what you declined.

Adapted from [t3dotgg/tstack](https://github.com/t3dotgg/tstack) at `b4260d8` (MIT, see [LICENSE](LICENSE)).
