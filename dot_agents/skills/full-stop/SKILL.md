---
name: full-stop
description: Finish a change and take it to a pull request that is ready for Niklas to merge, without merging it. Use when he gives "full stop" as a command, alone or as in "full stop on this". Skip it when the words only end or stress a sentence.
---

# Full stop

This takes the work to the point where Niklas only has to merge. It starts when he gives "full stop" as a command. When the words could be plain emphasis ("I don't want this. Full stop."), follow the sentence itself and leave this skill alone.

## What it allows

You may commit, push, rebase and use `--force-with-lease` on this task's branch, and run the checks the change needs without asking.

Merging stays with Niklas. That covers auto-merge, merge queues, pushing to the default branch and asking another agent to merge. If auto-merge is on or the pull request is in a queue, turn that off before you start and before each push.

## Steps

1. Follow steps 1 to 4 of [full-send](../full-send/SKILL.md): finish, prove, open, watch.
2. Check on GitHub that every point of its merge gate holds, that the pull request is open and not a draft, and that auto-merge is off.
3. Stop watching and hand over.

## When Niklas pushes back

If he disagrees, asks for a change or questions the diff while the pull request is open, first make sure nobody merges it meanwhile:

1. Convert it to a draft (`gh pr ready --undo`) and put `WIP:` before the title. If it is already merged or closed, stop and tell him.
2. Work on his point.
3. When it is resolved and pushed, remove `WIP:`, mark it ready (`gh pr ready`), and let checks and bots run before you hand over again.

## Handover

Report the link, the latest commit, whether it is ready, waiting for a review or blocked, the proof, the review result and any risk. Say that it is open and unmerged. Handle blockers the way full-send describes.

Adapted from [t3dotgg/tstack](https://github.com/t3dotgg/tstack) at `b4260d8` (MIT, see [LICENSE](LICENSE)).
