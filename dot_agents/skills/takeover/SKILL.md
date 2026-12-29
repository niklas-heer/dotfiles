---
name: takeover
description: Finish work that someone else started and keep their credit. Use when Niklas asks to take over a pull request, branch or agent thread.
---

# Takeover

Finish the original goal. Keep what serves it, and rework what does not, whoever wrote it.

1. **Read the source:** the pull request, branch or thread, its reviews, and Niklas's later corrections. For a T3 Code thread use [t3-thread](../t3-thread/SKILL.md). Compare the handover with the actual code, including uncommitted work. It is context, not proof.
2. **Continue from it.** For a replacement pull request, bring the original commits onto a new branch and add your fixes as separate commits. Continue in place only when Niklas asked for that. The original pull request and unrelated work stay untouched.
3. **Update it** with [modernize](../modernize/SKILL.md). Simplify where you can and keep the intended behavior.
4. **Prove it yourself.** Reproduce the original problem and run realistic use. Passing tests with mocks are not enough. Check the source again too, because it may have moved on.
5. **Keep the credit.** Preserve commit authors and co-author lines, name the original authors in the description, and link the original pull request. For a squash merge, carry the co-authors into the merge commit. Use identities from the commits, never guessed email addresses. Naming a model does not replace crediting a person.
6. **Finish.** When the task includes a pull request, use [file-pr](../file-pr/SKILL.md), then [babysit-pr](../babysit-pr/SKILL.md). Merge or close the original only when Niklas asks.

Report what you inherited, what you changed, how you proved it, how the credit is kept and what is still open.

Adapted from [t3dotgg/tstack](https://github.com/t3dotgg/tstack) at `b4260d8` (MIT, see [LICENSE](LICENSE)).
