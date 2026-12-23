# Ardia CLI Lessons Log

Concise, verified cross-site lessons from real `ardia` runs. Keep entries short, dated, and tied to a concrete failure; prune entries once an Ardia release fixes them.

## 2026-12-02 (`ardia 0.7.0`)

- **Always pass `--session <slug>` under `rtk` and per-turn agent shells.**
  - *Symptom:* `no_session_tab` immediately after `ardia browse open`, even when chained with `&&` (`rtk ardia browse open … && rtk ardia browse script …`), plus leaked `a-<hash>` sessions and stray tabs.
  - *Cause:* Automatic session IDs (`a-<hash>`) depend on the calling process ancestry. Each `rtk` invocation and each separate agent shell tool call gets a new PID, generating a different `a-<hash>` session.
  - *Rule:* Pass `--session <task-slug>` (or set `AGENT_BROWSER_SESSION=<task-slug>`) on every `ardia browse` command, and close it with `ardia browse --session <task-slug> close` when done.

- **Never call `browse('close')` inside `ardia browse script`.**
  - *Symptom:* `close can't run inside a script (unknown command)` aborts the script and discards all data gathered before that line.
  - *Rule:* Return the script's result cleanly and chain `&& rtk ardia browse --session <slug> close` outside the script.

- **Never reference `document` or `window` at top-level in `ardia browse script`.**
  - *Symptom:* `ReferenceError: document is not defined`.
  - *Rule:* `script` executes outside the page; put all DOM reads/writes inside `page.evaluate(...)`, `page.$eval(...)`, or `page.$$eval(...)`.

- **Verify state after clicks on shopping/form pages instead of assuming success.**
  - *Symptom:* Clicking `#add-to-cart-button` on `www.amazon.de` returned `✓` without changing URL or cart count because an Assurant protection side-sheet intercepted the action until declined.
  - *Rule:* After mutating clicks, check for intercepting overlays/side-sheets and verify the target state (e.g. cart view/count), then save the site-specific trap with `ardia notes append <host> "…"`.

- **Group intentional multi-tab outputs; close scratch tabs.**
  - *Rule:* When opening several pages for Niklas to review, use `ardia groups create --unpinned --name "<task>" --icon "…" --url …` in one command instead of leaving loose ungrouped tabs.

- **Never poll by navigating a tab the user is acting in.** (2026-12-19, ardia 0.9.0)
  - *Symptom:* While Niklas signed in to Eclipse from the Open VSX profile tab, a `goto` polling loop on that same tab reloaded it every ~18 s and threw him back out of the login. To him it looked like an endless redirect loop.
  - *Rule:* While waiting for a human step, poll with read-only calls (`read`, `get url`) or watch a separate tab; never `goto`/reload the tab you asked the user to use. Ask the user to say when they are done if the page needs a reload to show the new state.

- **Read secrets from fields without regex-grabbing the page-data wrapper.**
  - *Symptom:* `ardia browse get value <ref>` wraps output in `<<<UNTRUSTED_PAGE_CONTENT nonce=…>>>` lines; `grep -oE '[A-Za-z0-9_-]{20,}'` matched `UNTRUSTED_PAGE_CONTENT` instead of the token.
  - *Rule:* Drop the marker lines (`grep -vE '^<<<'`), take the value line, and check its length/prefix shape (masked) before using it.

## 2026-12-20 (`ardia 0.11.0`, Linux)

- **Pass `--data-dir ~/.config/ardia` (or `ARDIA_DATA_DIR`) when `ardia call` works but `ardia browse` reports `unreachable`.**
  - *Symptom:* `ardia tabs` and `ardia call control.devtoolsEndpoint` succeed, while `ardia browse` fails with `Ardia isn't running, or "Let the ardia command control Ardia" is off in Settings. (unreachable)`.
  - *Cause:* The Linux Ardia browser runs with `--user-data-dir=/home/nheer/.config/ardia`, which `ardia browse`'s default data-dir lookup did not match.
  - *Rule:* Pass `--data-dir "$HOME/.config/ardia"` (or export `ARDIA_DATA_DIR="$HOME/.config/ardia"`) on `ardia browse` commands on Linux when `ardia browse` reports `unreachable` while `ardia call status` works.

## 2026-12-23 (Linux)

- **`ARDIA_DATA_DIR` breaks `ardia tabs`.**
  - *Symptom:* With `ARDIA_DATA_DIR=~/.config/ardia` exported, `ardia browse` works but `ardia tabs` reports that Ardia isn't running. Without it, the reverse.
  - *Rule:* Set the variable for `ardia browse` calls only.

- **Clicks can fail with `tab_hidden` or `outcome_unknown`.**
  - *Cause:* Background tabs get no mouse or keyboard input, and a mouse click in a visible tab may go unanswered even though the click went through.
  - *Rule:* Use `open <url> --show` with a session of its own, then act through `page.evaluate` (`form.requestSubmit()`, dispatched events). Check the result before repeating anything that creates something.

- **`attachTab` borrows a tab.** A script cannot navigate or reload it afterwards (`borrowed_tab`). Open the target URL in a new tab instead.
