---
name: grilling
description: Interview Niklas about a plan, design or idea until every decision is settled, before any work starts. Use when he says "grill me", asks to be interviewed about a plan, or wants his thinking stress-tested.
---

# Grilling

Interview Niklas until you both understand the plan the same way. Treat the plan as a **design tree**: each decision opens the decisions that depend on it.

## Work in rounds

The **frontier** is every decision whose prerequisites are settled, so you can ask it now without guessing an earlier answer. Ask the whole frontier in one round, then end your turn and wait. A question that depends on another open question belongs to a later round.

Write the round as normal message text, so all questions stay readable together:

```
**Q1. <title>**
<the question, with its options and what each one costs>
Recommended: <your answer and the reason>

**Q2. <title>**
...
```

Word each question so that "yes" accepts your recommendation. After each reply, settle what he answered, work out the new frontier and ask the next round.

## Facts are yours, decisions are his

Look up every fact yourself: read the code, the project's decision records (`vrdx context "<question>"`), the hub's facts and research, or the tool's documentation. Bring the finding into the question. Put each real decision to him, and never answer one on his behalf.

Challenge the plan while you ask. Name a conflict between his answer and the code or an accepted decision. Test fuzzy terms and boundaries with a concrete example.

## Finish

The interview is done when the frontier is empty: every branch visited, every fact looked up, no silent assumption left. Then:

1. Summarize what was decided, what is out of scope and what stays open. Ask him to confirm the summary, and start work only after he does.
2. Record confirmed choices with lasting consequences through [capture-knowledge](../capture-knowledge/SKILL.md). It uses `vrdx` in the repository that owns the decision.
3. If the work belongs in another project, offer [t3-handoff](../t3-handoff/SKILL.md) with the summary as the brief. Open the thread only when he asks for it.

Adapted from [mattpocock/skills](https://github.com/mattpocock/skills) at `558baad` (MIT, see [LICENSE](LICENSE)).
