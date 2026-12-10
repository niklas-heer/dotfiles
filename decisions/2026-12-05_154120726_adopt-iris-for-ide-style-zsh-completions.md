+++
schema_version = 1
id = "01M93DVWYPK2W0W3DB2AJ3NZPG"
title = "Adopt IRIS for IDE-style Zsh completions"
date = "2026-12-05"
status = "superseded"
tags = ["shell", "tooling"]
superseded_by = ["01M9FZPWQM698ZMVXRQDHKT06Y"]
related_to = ["01M6WCG1CDMPXPJP519N3B7BMS", "01M93AY5YGR63JF1DNKQ6EYJWX"]
+++

## Decision

Replace zsh-autocomplete with IRIS as the default live autocomplete engine across macOS and Omarchy Linux, configured in ~/.config/iris/config.toml.

## Why

IRIS ships as a single native Go binary that renders an IDE-style popup and ghost text directly in the TTY on both macOS and Linux. It merges Atuin history, Zoxide directories, aliases, and CLI specs without Node.js overhead or per-keystroke ZLE script lag. Bypassing IRIS stays one env var away with IRIS_RESCUE=1.

## Consequences

- Interactive Zsh sessions in Ghostty autostart IRIS on both macOS and Omarchy Linux.
- zsh-autocomplete is removed from Brewfile and Omarchyfile; Carapace and Atuin widgets remain as fallbacks when running outside IRIS.
- IRIS is pre-1.0 beta software, so upgrades should be checked for config or TTY quirks.
