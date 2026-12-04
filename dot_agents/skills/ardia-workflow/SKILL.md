---
name: ardia-workflow
description: Local operational guardrails and auto-improving learning loop for driving Niklas's Ardia browser with the `ardia` CLI. Use alongside the vendor `ardia` skill whenever running `ardia browse`, `ardia tabs`, `ardia groups`, or `ardia notes`, or when an Ardia command fails or uncovers a reusable site or CLI pitfall.
---

# Ardia Workflow & Self-Improvement

Pairs with the vendor-managed `ardia` skill (`~/.agents/skills/ardia/SKILL.md` or `ardia --skill`). Never edit files under `~/.agents/skills/ardia/` directly — `ardia skills refresh` and Ardia updates overwrite them. Keep local operational rules and learned lessons here in the chezmoi-managed dotfiles skill.

## Required guardrails

1. **Always name your session.** Pass `--session <task-slug>` (or export `AGENT_BROWSER_SESSION=<task-slug>`) on every `ardia browse` command. Wrapping commands with `rtk` or running separate agent shell tool calls changes the parent PID and breaks Ardia's automatic `a-<hash>` session derivation, causing `no_session_tab` errors and leaked sessions/tabs.
2. **Close your session when done.** Run `ardia browse --session <task-slug> close` after temporary scraping or browsing work. If you intentionally leave several tabs open for Niklas, group them with `ardia groups create --unpinned --name "<task>" --url <url> …`.
3. **Respect `ardia browse script` sandbox boundaries.**
   - Never call `browse('close')` inside a script (`close` is disallowed inside scripts and discards the script's return value). Chain `&& rtk ardia browse --session <task-slug> close` outside the script instead.
   - Never reference `document` or `window` at top-level in a script; wrap DOM access in `page.evaluate(...)`, `page.$eval(...)`, or `page.$$eval(...)`.
4. **Verify post-action state.** After clicks or form submissions that mutate state (e.g. add-to-cart, delete, save), verify the resulting page state or target view — intercepting side-sheets or modals often swallow the click while leaving the URL unchanged.
5. **Read site notes and `references/lessons.md`.** Ardia auto-injects per-site notes on `open`/`snapshot`; also check [references/lessons.md](references/lessons.md) when planning complex `ardia browse` scripts or debugging a failure.

## Auto-improvement loop

Whenever an Ardia task hits a non-obvious failure, uncovers a site quirk, or finds a faster/more reliable pattern, persist the lesson before finishing the task:

1. **Per-site quirks → `ardia notes` (auto-injected on future visits).**
   - Record verified selectors, blocking modals/side-sheets, consent/auth traps, or pagination quirks for that host:
     `rtk ardia notes append <host> "- …"` (or `rtk ardia notes set <host> -` to consolidate or replace stale notes).
   - Keep entries short (8 KB limit per host). Never store secrets, personal data, order details, or one-off task data.
2. **Repeatable site lookups/actions → `ardia browse flow save`.**
   - When a multi-step lookup or action on a site is likely to repeat, save it as a named flow (`flow save`) and maintain drifted flows with `flow heal` rather than re-deriving selectors.
3. **Cross-site CLI & harness lessons → `references/lessons.md` (chezmoi-managed).**
   - When a failure comes from the `ardia` CLI itself, agent-harness interaction (e.g. `rtk`, shell PIDs, timeouts, sandbox rules), or a general workflow pitfall:
     1. Read [references/lessons.md](references/lessons.md) first to avoid duplicates.
     2. Edit `$(rtk chezmoi source-path)/dot_agents/skills/ardia-workflow/references/lessons.md` with a concise dated entry (date, `ardia --version`, symptom/code, root cause, rule).
     3. Prune or mark superseded any entry that a newer `ardia` version fixes.
     4. Apply only the changed skill target (`rtk chezmoi apply ~/.agents/skills/ardia-workflow`) and make an atomic commit in the dotfiles repo per `niklas-preferences/references/git.md`.
   - If the discovery is also a durable cross-project fact (e.g. tool/harness behavior), capture it in the hub's `facts/` per `capture-knowledge`.
   - For genuine upstream Ardia CLI bugs, note them for `ardia feedback` and ask Niklas before submitting external feedback.
