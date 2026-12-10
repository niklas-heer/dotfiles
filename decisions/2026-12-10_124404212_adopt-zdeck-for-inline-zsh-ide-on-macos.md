+++
schema_version = 1
id = "01M9FZPWQM698ZMVXRQDHKT06Y"
title = "Adopt zdeck for inline Zsh IDE on macOS"
date = "2026-12-10"
status = "accepted"
tags = ["shell", "tooling", "macos"]
supersedes = ["01M93DVWYPK2W0W3DB2AJ3NZPG"]
related_to = ["01M95XAD59JGZ4J360ZHKV6Q9B"]
+++

## Decision

Replace IRIS with zdeck as the default Ghostty Zsh wrapper on macOS via niklas-heer/tap/zdeck in Brewfile, configured in ~/.config/zdeck/config.toml with shell = "zsh" and theme = "tokyo-night".

## Why

zdeck is now published in niklas-heer/homebrew-tap with native macOS ARM64 and Intel binaries verified on every release. Switching macOS from IRIS to zdeck unifies the Zsh experience across macOS and Omarchy Linux with one config, one keybinding set, built-in Morrow project completers, live command X-Ray guardrails, and output token picking while keeping plain Zsh with oh-my-posh available via zdeck --native.

## Consequences

- Brewfile installs niklas-heer/tap/zdeck and drops versenilvis/iris.
- Ghostty launches zdeck --login on macOS (detecting lookPath, /opt/homebrew/bin/zdeck, or /usr/local/bin/zdeck, falling back to /bin/zsh).
- dot_zshrc.tmpl drops IRIS autostart and legacy $IRIS_PID guards; .chezmoiremove removes ~/.config/iris on apply.
