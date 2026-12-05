+++
schema_version = 1
id = "01M93AY5YGR63JF1DNKQ6EYJWX"
title = "Add Linux Omarchy variant and Omarchyfile"
date = "2026-12-05"
status = "accepted"
tags = ["linux", "omarchy", "tooling"]
related_to = ["01M2XHZ9GWCMAAPS280ABCEFT8", "01M2XHZ9EDCMJVQF13RZ37S31Y"]
+++

## Decision

Support Omarchy Linux as a first-class chezmoi variant (linux-omarchy) with a declarative Omarchyfile package manifest alongside the macOS setup.

## Why

One dotfiles repository keeps Git settings, agent instructions, and agent skills in sync across macOS and Omarchy Linux. Detecting the variant from `os-release` in `.chezmoi.toml.tmpl` lets `.chezmoiignore` skip macOS scripts and configs while preserving Omarchy-managed files (Ghostty, Zed, and agent instruction symlinks to `~/.agents/AGENTS.md`). On apply, `Omarchyfile` installs missing Linux packages the same way `Brewfile` handles macOS.

## Consequences

- macOS (macos) and Omarchy Linux (linux-omarchy) share one repo with automatic variant detection and no setup prompts.
- Omarchy machines keep live theming and Omarchy's single-source ~/.agents/AGENTS.md symlinks intact.
- Cross-platform tools need entries in both Brewfile and Omarchyfile, and new macOS-only files or scripts must be listed in .chezmoiignore.
