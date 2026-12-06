+++
schema_version = 1
id = "01M95XAD59JGZ4J360ZHKV6Q9B"
title = "Adopt zdeck for inline Zsh IDE on Omarchy"
date = "2026-12-06"
status = "accepted"
tags = ["shell", "tooling", "omarchy"]
related_to = ["01M93DVWYPK2W0W3DB2AJ3NZPG"]
+++

## Decision

Replace IRIS with zdeck as the default Ghostty shell wrapper on Omarchy Linux, configured in ~/.config/zdeck/config.toml with theme = "default" so it tracks Omarchy's active terminal palette.

## Why

zdeck wraps the real persistent Zsh PTY in a single 2.2 MiB Rust binary (4.6 MiB RSS vs 23.8 MiB for IRIS) and cuts time-to-first-prompt from 68 ms to 30 ms by drawing its own inline status bar instead of running oh-my-posh on every prompt. It provides semantic kind tags (alias, builtin, function, user command, system, subcmd, flag, branch), live alias expansions, a side-by-side command info panel, and native Ctrl-R Atuin and Alt-C Zoxide overlays.

## Consequences

- Ghostty launches /usr/bin/zdeck --login on Omarchy Linux; zdeck --native falls back to plain Zsh with oh-my-posh.
- Omarchyfile installs pkg zdeck from the [nheer] repository instead of aur iris-autocomplete-bin.
- macOS keeps IRIS in Brewfile and dot_zshrc.tmpl until zdeck is added to niklas-heer/homebrew-tap.
