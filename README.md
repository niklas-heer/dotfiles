# nheer `dotfiles`

[Explore the interactive desktop](https://dotfiles.nheer.io/#demo) to compare macOS and Omarchy settings and read why I chose them.

![Terminal](https://raw.github.com/niklas-heer/dotfiles/main/.github/img/2025-02-13_terminal.png "Ghostty & Zsh")

Dotfiles managed with [`chezmoi`](https://www.chezmoi.io/) for two machine variants: **macOS** (`macos`) and **Omarchy Linux** (`linux-omarchy`).

`.chezmoi.toml.tmpl` detects the variant automatically during `chezmoi init` (with no interactive prompts). `.chezmoiignore` skips macOS-only configs and scripts on Linux and leaves Omarchy-managed files untouched on Omarchy.

## Setup

### macOS

Install [`chezmoi`](https://www.chezmoi.io/):
```bash
sh -c "$(curl -fsLS get.chezmoi.io)" -- -b $HOME/bin
```

Initialize and apply:
```bash
export GITHUB_USERNAME=niklas-heer
$HOME/bin/chezmoi init --apply --ssh $GITHUB_USERNAME
```

### Omarchy Linux

Install [`chezmoi`](https://www.chezmoi.io/) from Arch's `extra` repo, then initialize and apply:
```bash
omarchy pkg add chezmoi
chezmoi init --apply niklas-heer
```

> [!NOTE]
> The repository clones to `~/.local/share/chezmoi`, and `run_*` scripts run in alphabetical order.

## Machine variants

| Variant | Package manifest | Shell & terminal | Agent instructions |
| --- | --- | --- | --- |
| `macos` | [`Brewfile`](Brewfile), [`Bunfile`](Bunfile), [`Gofile`](Gofile) | Zsh (`~/.zprofile`, `~/.zshrc`, `zdeck`, `oh-my-posh` fallback) + Ghostty | Per-agent files (`~/.claude/CLAUDE.md`, `~/.codex/AGENTS.md`, etc.) |
| `linux-omarchy` | [`Omarchyfile`](Omarchyfile) | Zsh (`~/.zprofile`, `~/.zshrc`, `zdeck`, `oh-my-posh` fallback) + Ghostty (Omarchy live theme + Zsh) | Single-source `~/.agents/AGENTS.md` (preserving Omarchy's symlinks) |

`Omarchyfile` mirrors `Brewfile` for Omarchy machines. Each line declares `<kind> <package>`:
- `curated <pkg>` installs an Omarchy curated CLI via `omarchy-pkg-add-curated`.
- `pkg <pkg>` installs an Arch, Omarchy, or custom pacman repo package via `omarchy pkg add`.
- `aur <pkg>` installs an AUR package via `omarchy pkg aur add`.

When `Omarchyfile` changes, `chezmoi apply` installs only the packages that are not already present.

## Requirements

### macOS
* macOS 15 (Sequoia) or higher
* [1Password and SSH-Agent setup](https://developer.1password.com/docs/ssh/agent/)

### Omarchy Linux
* Omarchy Linux (detected via `ID=omarchy` in `/etc/os-release`)
* Optional: `[nheer]` pacman repo configured in `/etc/pacman.conf` for packages like `repot`

## Used technology
* [chezmoi](https://www.chezmoi.io/) keeps the dotfiles in sync across machines
* [Homebrew](https://brew.sh) installs macOS packages via `Brewfile`
* [Omarchy](https://omarchy.org/) and `pacman` install Linux packages via `Omarchyfile`
* [zsh](https://www.zsh.org/) is the interactive shell on both macOS and Omarchy Linux, wrapped by [zdeck](https://github.com/niklas-heer/zdeck) for IDE-style completions, history recall, and cached tool inits

## Git repositories

[repot](https://github.com/niklas-heer/repot) is installed via `Brewfile` on macOS and `Omarchyfile` on Omarchy Linux. Zsh loads its directory-handoff wrapper on both variants, so these work in the shell:

```sh
rcd                          # built-in repository picker (also aliased as `repo`)
rcd repot                    # jump to a matching checkout
repot get owner/project      # clone into the existing ghq-compatible tree
repot status --no-fetch       # inspect local state without fetching
repot sync --dry-run          # preview safe updates
```

Existing `ghq.root` Git configuration determines repository locations on both variants.
The older `np` helper remains available and uses `repot root`.

## Shell startup

Zsh is used on both variants (`~/.zprofile` adapts PATH and environment per OS, sourcing Omarchy's `env-bootstrap` on Linux and inlining Homebrew on macOS). On both macOS and Omarchy Linux, Ghostty launches [zdeck](https://github.com/niklas-heer/zdeck) (`~/.config/zdeck/config.toml`) wrapping Zsh with live completions, semantic kind tags, a contextual info panel, inline ghost text, and `Ctrl-R`/`Ctrl-T`/`Alt-O`/`Alt-C` overlays (`theme = "tokyo-night"` on macOS, `theme = "auto"` following Omarchy's active palette on Linux). Run `zdeck --native` to drop into plain Zsh with oh-my-posh at any time. `~/.zshrc` caches each tool's `init zsh` output in `~/.cache/zsh/init/` (rebuilt automatically when the binary changes).
Helpers such as `np`, `nht`, `t3o` and `homelab-*` are autoloaded from `~/.config/zsh/functions/` on first use, and `ls`/`lsa`/`lt`/`lta` use `eza` with icons and directory-first grouping. Ghostty launches Zsh on both variants: macOS uses Tokyo Night directly, while Omarchy keeps Omarchy's live theme file and `JetBrainsMono Nerd Font` (`font-size = 12.5`).

## Post tasks (macOS)
Some tasks cannot be automated after install:

- Install SetApp apps: CleanShot X
- Download Premium voices on macOS: "Anna (Premium)", "Jamie (Premium)"
  - https://support.apple.com/guide/mac-help/change-the-voice-your-mac-uses-to-speak-text-mchlp2290/mac

## Project decision log
Decisions live in [`decisions/`](decisions/) as [vrdx](https://github.com/niklas-heer/vrdx)
records: one Markdown file each, with TOML metadata between `+++` lines.

```sh
vrdx list
vrdx show <id-or-prefix>
vrdx new "<title>" --body-file <file>
```

They are not deployed to the home directory.
