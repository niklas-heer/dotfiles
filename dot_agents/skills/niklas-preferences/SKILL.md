---
name: niklas-preferences
description: Apply Niklas's development preferences for repository work, tools, Rust, tests, reusable facts, decision records, and agent guidance. Load relevant references when making development choices, finishing work, or preserving useful knowledge and preferences.
---

# Niklas's development preferences

Use these preferences to make choices within the task. Distinguish observed facts, required boundaries, flexible defaults, and procedures. Explicit current instructions and applicable project constraints take precedence; recommendations do not require unrelated migrations or tool installation.

When several approaches would work, choose the one with the best long-term outcome, not the quickest or cheapest to implement now. Niklas established this on 2026-09-26 while choosing Earlog's podcast identity scheme. Weigh durability, data compatibility and later migration cost; say what the better option costs now, and take it unless he asks for a shortcut. This does not widen the task's scope or authorize unrelated rewrites.

Follow the Boy Scout rule: leave things cleaner than you found them. Niklas asked for this on 2026-12-31, after an agent reported an old open update pull request in his Arch repository but did not finish it. When you come across something of his that is open or broken, such as a waiting update, a red check, a stale file or a wrong instruction, use common sense, finish it, and fix its cause. Then say what you did. Keep it in its own commit or pull request, and run the usual checks. Only report it when finishing means a decision that is his, a loss that cannot be undone, or a change to work that someone is doing right now.

Read only the references that affect the current work:

| When | Reference |
| --- | --- |
| Discussing a concrete repository for work; finding, creating, cloning, or changing one; handing it off to T3 Code; committing, pushing, or opening a PR | [Git and repositories](references/git.md) |
| Selecting an implementation subagent, tool installation, versions, project commands, or a task runner; building, testing, opening app or terminal windows; cleaning up generated build output | [Tooling and tasks](references/tooling.md) |
| Preserving or consulting reusable facts; making or reviewing a lasting technical choice | [Knowledge and decision records](references/decisions.md) |
| Recognizing a reusable fact or accepted decision worth saving during ordinary work | [Capture knowledge](../capture-knowledge/SKILL.md) |
| Using a quick semantic evaluation to inform the next step | [Jev oracle](../jev-oracle/SKILL.md) |
| Creating, reviewing, or improving a Rust project, including its API and quality gates | [Rust](references/rust.md) |
| Implementing behavior or choosing and running tests | [Testing](references/testing.md) |
| Evaluating long sequences, failures, recovery, or stateful behavior | [Deterministic simulation](references/simulation.md) |
| Creating, reviewing, or simplifying agent instructions, skills, or durable preferences | [Instruction design](references/instruction-design.md) |

When recording a lasting preference, edit its reference in the dotfiles source (`chezmoi source-path`) and apply the changed managed targets. Preserve user intent and distinguish accepted choices from proposals. Verify changed references resolve and report the concrete result; keep detailed maintenance guidance in the instruction-design reference.
