---
name: goodnight
description: Use when Niklas says goodnight, is going to bed, or asks to put the system to sleep once active T3 Code and Slateyard threads have finished, including checking, changing, or cancelling that.
---

# Goodnight

Arm the hub's `t3-sleep` watcher, then end your turn. Invoke with `/goodnight` in Claude, `$goodnight` in Codex, or `goodnight` in Antigravity. Details of what counts as busy across T3 Code and Slateyard (on macOS and Linux) are in the hub's `docs/t3-sleep.md`.

Arguments are optional and in plain words: a limit (`3h`, `until 1am`), `status`, or `cancel`.

## Log path

- macOS: `$HOME/Library/Logs/t3-sleep.log`
- Linux: `${XDG_STATE_HOME:-$HOME/.local/state}/t3-sleep.log` (create its parent directory if needed)

## Procedure

1. Resolve the hub with `repot list --full-path hub` (prefix with `rtk` where installed; tree path `github.com/niklas-heer/hub`).
2. Check for a running watcher with `pgrep -x t3-sleep`.
   - `cancel`: on Linux run `systemctl --user stop t3-sleep.service 2>/dev/null; systemctl --user reset-failed t3-sleep.service 2>/dev/null; pkill -x t3-sleep 2>/dev/null || true`; on macOS run `pkill -x t3-sleep`. Confirm `pgrep -x t3-sleep` is empty, and stop.
   - `status`: report whether one runs and the last lines of the log file, and stop.
   - One already runs and no new limit was given: report it and stop. With a new limit, stop it first (as in `cancel`).
3. Build in the hub so the binary matches the checkout. If this fails, report it and leave nothing armed.

   ```sh
   mise exec -- cargo build --quiet --locked --release --bin t3-sleep
   ```

4. Work out `--max-wait-secs`: 28800 (8 hours) by default, otherwise the requested limit in seconds from now.
5. Start it detached, as its own shell command from the hub (substituting the absolute hub path `$HUB`, platform log path `$LOG`, and max-wait seconds):

   - Linux (runs in its own user systemd unit, outside T3 Code's transient `t3code-*.scope` cgroup which systemd tears down when the agent unloads):

     ```sh
     mkdir -p "$(dirname "$LOG")" && systemd-run --user --unit=t3-sleep --collect --setenv="PATH=$PATH" --property="StandardOutput=append:$LOG" --property="StandardError=append:$LOG" "$HUB/target/release/t3-sleep" --max-wait-secs 28800
     ```

   - macOS:

     ```sh
     nohup target/release/t3-sleep --max-wait-secs 28800 </dev/null >>"$LOG" 2>&1 &
     ```

   Use this exact detached form, without `rtk` or a harness background option. On Linux, `nohup` and `setsid` stay inside the agent's systemd scope cgroup and get killed as soon as T3 Code unloads the provider. A foreground or harness-tracked command also keeps this thread busy, so the watcher would wait for itself until the limit.

6. Run `sleep 2`, then `pgrep -x t3-sleep` and `tail -n 4 "$LOG"`. If it exited, report the log's error. Exit code 2 about a newer state store means T3 Code moved its data and `t3-sleep` needs updating. Nothing is armed in that case, so say so plainly.
7. Reply in two or three sentences: which T3 Code and Slateyard threads it is waiting on (from the log), that the machine sleeps after 5 quiet minutes or at the limit, any relevant lid note (on macOS the lid must stay open; on Linux it follows system power settings), and that `goodnight cancel` undoes it. Then end your turn, because this thread counts as busy until you do.
