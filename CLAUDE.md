# Claude Code Guidelines

This is a chezmoi-managed dotfiles repository supporting macOS (`macos`) and Linux/Omarchy (`linux-omarchy`) variants.

## Machine Variants

`.chezmoi.toml.tmpl` detects the machine variant automatically (`macos`, `linux-omarchy`, or `linux`) and exposes `variant`, `is_macos`, `is_linux`, and `is_omarchy` in template data. `.chezmoiignore` uses that variant to skip macOS-only configs/scripts on Linux and preserve Omarchy-managed files (Zed and agent instruction symlinks pointing to `~/.agents/AGENTS.md`) on Omarchy. `dot_config/ghostty/config.tmpl` keeps Omarchy's live theme and font while launching Zsh.

## Repository Structure

- `dot_*` files/folders → installed to `~/.{name}` (e.g., `dot_config` → `~/.config`)
- `private_*` → files with restricted permissions
- `run_once_*` → scripts that run once during setup
- `run_onchange_*` → scripts that run when their content changes
- `*.tmpl` → chezmoi templates (use `{{ }}` for variables)
- `Brewfile` → Homebrew packages to install on macOS
- `Omarchyfile` → declarative packages (`curated`, `pkg`, `aur`) to install on Omarchy Linux

## Key Technologies

- **chezmoi**: Dotfile manager (source of truth is this repo, target is `~`)
- **zsh**: The only shell. `dot_zprofile.tmpl` holds PATH and environment, `dot_zshrc` the interactive setup with cached tool inits, `dot_config/zsh/functions/` the autoloaded helpers
- **Ghostty**: Terminal emulator, configured in `dot_config/ghostty/config`, which cmux reads too
- **Zed**: Primary editor
- **Hammerspoon**: Keyboard shortcuts and automation (Lua config)
- **oh-my-posh**: Prompt theme engine

## Conventions

### Commit Messages
Use conventional commits: `feat`, `fix`, `docs`, `refactor`, `chore`
Include scope when relevant: `feat(zed): add new keybinding`

### Decision Log
Major tool/approach decisions live in `decisions/` as [vrdx](https://github.com/niklas-heer/vrdx)
records, one Markdown file each. They are listed in `.chezmoiignore` and not deployed.
Use the `/decision` command to add one, or:

```bash
vrdx list                                  # newest first
vrdx show <id-or-prefix>
vrdx new "{Title}" --body-file <file>      # allocates the ID, date and filename
vrdx validate                              # run after editing status or relationships
```

Run `vrdx guide` for the writing conventions. Metadata is TOML between `+++` lines:
`status` is one of proposed/accepted/rejected/deprecated/superseded, and `supersedes`,
`superseded_by`, `depends_on` and `related_to` hold full ULIDs. Keep superseded records.

### Adding New Tools
1. Add to `Brewfile` (macOS) and/or `Omarchyfile` (Omarchy Linux)
2. Add config to appropriate `dot_config/{tool}/` directory
3. Use `.tmpl` extension if config needs secrets (via 1Password: `{{ onepasswordDetailsFields ... }}`)
4. Document the decision in the decision log if it's a significant choice

## Files to Ignore
- `.DS_Store` files (already in `.gitignore`)
- Secrets should use chezmoi templates with 1Password, never commit plaintext
- `README.md` and `todo.md` are not deployed (listed in `.chezmoiignore`)

## Testing Changes
```bash
chezmoi diff    # Preview what would change
chezmoi apply   # Apply changes to home directory
```
