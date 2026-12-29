---
name: modernize
description: Bring an old pull request up to date with its base, or explain why it should be reworked or closed. Use when Niklas asks to modernize or rebase a pull request.
---

# Modernize

Update the idea as well as the branch. A clean rebase does not prove that the change still fits.

Asking for this allows rebasing the pull request and pushing it with `--force-with-lease` against the commit it had before. Merging, closing, changing the base and commenting still need Niklas's word. Use a separate worktree when the checkout has other changes or is in use.

## Check whether it still fits

Fetch the base and the pull request, and note its current commit. Read its goal, reviews and full diff. Then look at what changed on the base since they split:

- Is the problem already solved, or solved another way?
- Did the interfaces, types or data it relies on change?
- Was the code it touches removed, moved or simplified on purpose?
- Would merging it bring back old behavior, or a second way to do the same thing?

## Decide before you push

- **Modernize:** the goal and the approach still fit. Rebase, keep the intent of both sides in each conflict, compare with `git range-diff`, run the checks for the touched area, then push.
- **Rework:** the goal holds, but the approach no longer fits. Describe the smallest rewrite and stop, unless Niklas asked for the rework.
- **Close:** it is replaced, obsolete or not worth the cost. Show the evidence and stop.

## Report

Start with the verdict and the reason. Add the link, the base changes that mattered, the check results, and any open decision or unverified part.

Adapted from [t3dotgg/tstack](https://github.com/t3dotgg/tstack) at `b4260d8` (MIT, see [LICENSE](LICENSE)).
