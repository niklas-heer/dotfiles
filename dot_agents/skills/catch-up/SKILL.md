---
name: catch-up
description: Tell Niklas where an old thread stands and recommend one next step, before changing anything. Use when he says "catch up" or "catch me up" about a thread or piece of work.
---

# Catch up

Get Niklas back into an old thread quickly. Look and report first. He decides what happens next.

## 1. Look

Fetching is fine. Leave branches, pull requests, issues, running processes and the thread itself as they are. Compare the thread with the live state:

- Is our pull request merged, closed, failing or in conflict?
- Does the problem still exist on the default branch?
- Has someone else fixed it, or gone further with it?
- Are there uncommitted changes, running processes or watchers left from this work?
- Is it still worth his attention?

## 2. Report

Keep it readable in 15 seconds, without commit lists:

- **What this is:** one sentence on the problem and why it matters.
- **Where it stands:** the link, what is built, and the state of checks and reviews.
- **What is left:** up to three points.
- **Recommendation:** continue or drop, with the reason. Say exactly what you would do after his yes, for example which pull requests you would close, which branch you would rebase and force-push, and what you would clean up.

## 3. Act on his answer

- **Continue:** use [modernize](../modernize/SKILL.md) when the branch is behind, then carry on with the work.
- **Drop:** close only the pull requests and issues he agreed to, with a one-line reason through [leaving-pr-comments](../leaving-pr-comments/SKILL.md). Stop processes this work started, by their recorded ID. Leave shared data and uncommitted edits alone and mention them. Settle the thread when he agreed to that.

Adapted from [t3dotgg/tstack](https://github.com/t3dotgg/tstack) at `b4260d8` (MIT, see [LICENSE](LICENSE)).
