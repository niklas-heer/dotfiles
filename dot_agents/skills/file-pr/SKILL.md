---
name: file-pr
description: Open a pull request whose title and description lead with the problem. Use when Niklas asks to file, open or create a pull request, or another skill reaches that step.
---

# File PR

Check first whether this branch already has a pull request. Read the diff against the base branch and make sure it holds only this goal.

## Title

Titles usually become commit messages, so follow the repository's convention and recent history. Say why the change matters:

- Weak: `perf(server): negotiate permessage-deflate on the websocket`
- Good: `perf(server): cut websocket frame size by 70% with compression`

## Description

Apply [human-writing](../human-writing/SKILL.md). In this order:

1. The problem, in the words of the original request. "New threads ignored my default for new worktrees" says more than a list of renamed functions.
2. The solution, in a sentence or two.
3. **Verification:** how you proved it, such as a reproduction, test output or before and after captures. Say when no permanent test was added and why.
4. The attribution line your harness asks for. Without one, write `Created with <model> in <harness>.` with the model name the harness reports, and include subagent models that wrote part of the change. If the harness reports no model, name only the harness.

Check the title, description, quotes and attachments for secrets and private details.

## Open it

Open a real pull request, not a draft, so checks and review bots run. In T3 Code use `pull_request_create`, elsewhere `gh pr create`. If GraphQL is rate limited, use `gh api repos/<owner>/<repo>/pulls` with the same fields.

The description is enough. Add a comment only when the request needs one, through [leaving-pr-comments](../leaving-pr-comments/SKILL.md). When watching is part of the task, continue with [babysit-pr](../babysit-pr/SKILL.md).

Adapted from [t3dotgg/tstack](https://github.com/t3dotgg/tstack) at `b4260d8` (MIT, see [LICENSE](LICENSE)).
