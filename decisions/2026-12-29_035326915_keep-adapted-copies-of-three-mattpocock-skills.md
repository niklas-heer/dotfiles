+++
schema_version = 1
id = "01MAZYWYM3E5QAH2Q17NW7VDFV"
title = "Keep adapted copies of three mattpocock skills"
date = "2026-12-29"
status = "accepted"
+++
## Context

Niklas asked on 2026-12-29 what to adopt from [mattpocock/skills](https://github.com/mattpocock/skills) (MIT, reviewed at `558baad`). Most of its 39 skills cover work that existing skills, Slateyard, T3 Code or `vrdx` already handle. Three filled a gap: an interview before work starts, a method for hard bugs, and a session review that improves the agents' setup.

## Decision

Keep adapted copies of `grilling`, `diagnosing-bugs` and `retro` in `dot_agents/skills/`, each with the upstream licence. Do not install the upstream plugin or run its setup skill.

The copies differ from upstream:

- `grilling` records confirmed choices through `capture-knowledge` and offers `t3-handoff`.
- `diagnosing-bugs` starts only for hard bugs, and links the testing and simulation preferences.
- `retro` is manual-only in Claude Code and Codex, and uses the instruction-design reference.

The testing and instruction-design references gained a few rules from the same source: independent expected values, mocks that match the real dependency, positively worded instructions, and manual-only skills.

Alternatives considered:

- The upstream plugin updates itself, but it adds 27 skills, including a `code-review` that shares its name with Claude Code's own, and its own formats for decisions and issue trackers.
- `npx skills add` installs outside chezmoi. The tstack skills installed that way were missing on the Omarchy machine.

## Consequences

- Every machine that applies these dotfiles gets the three skills.
- Upstream changes do not arrive by themselves. Compare with `558baad` when revisiting them.
- `improve-codebase-architecture` stays a candidate to try once on a larger Rust project.
