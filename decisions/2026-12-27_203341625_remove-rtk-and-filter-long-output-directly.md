+++
schema_version = 1
id = "01MAWKB0QS9HZ57WQB6K6VN0Y3"
title = "Remove RTK and filter long output directly"
date = "2026-12-27"
status = "accepted"
+++
## Decision

I will remove RTK, the command wrapper that shortens output before an agent reads it. Agents run
commands directly and filter long output themselves with `grep`, `tail` or a short script.

## Context

RTK was declared in the Brewfile, and shared guidance asked agents to prefix every command with
`rtk`. On 2026-12-27 I checked whether that paid off on my Mac:

- RTK's own count since 2026-11-20 was about 366K tokens saved, 10.6% of the output it handled. It
  leaves out 1,157 very large outputs.
- About three quarters of the 10,445 recorded commands passed through without a filter.
- Claude used it in 54 of about 6,700 shell calls in 30 days, and 35 of those turned the filter off.
  No hook was installed, yet `~/.claude/RTK.md` said output was already condensed and complete.
- Filtering drops details. `rtk rg` hid 801 matches in one search, and `rtk ls -la` left out dates
  and owners. On 2026-09-29 it cut short a JSON report that was being saved to a file.

My MacBook Air did have the hook, installed outside the dotfiles. RTK's own totals there, September
to December 2026:

- 173,232 commands and 570.9M tokens saved, or 84.8%. Of that, 536.9M came from 53 `rtk diff` runs.
- In December it saved 7.2M of 63.0M tokens, or 11.4%, close to the rate on the Mac without the hook.
- Agents often had to fetch hidden output again for some tasks: 75 of 272 times for `mise run check`
  and 8 of 19 for `mise run test`.

The totals do not separate the hook from agents typing `rtk` themselves.

I considered installing the hook so Claude would use RTK everywhere. At the same rate that saves
around 1% of the new tokens Claude caches in a month, in exchange for less complete output.

## Consequences

- The Brewfile entry, both `RTK.md` files, the `@RTK.md` import and the `rtk` prefixes are gone.
  `.chezmoiremove` deletes the installed `RTK.md` files on each machine.
- `brew bundle` does not uninstall packages, so each machine needs `brew uninstall rtk` once.
- The dotfiles do not manage `~/.claude/settings.json`. A machine that ran `rtk init` also needs its
  `rtk hook claude` entry removed there before uninstalling.
- Removed on both Macs and the Omarchy laptop on 2026-12-27.
- A very large diff now reaches the agent in full unless it filters it, for example with
  `git diff --stat` first.
- Older decisions, research and plans still mention `rtk`. Read those commands without the prefix.
