// Curated text only. Never read or render a local chezmoi template.
export const snapshot = "bbc1a9bf824a01639ac63e70e73f488dd9097f32";
export const repo = "https://github.com/niklas-heer/dotfiles";
const terminal = "dot_config/ghostty/config.tmpl";
const zdeck = "dot_config/zdeck/config.toml.tmpl";
const variants = "2026-12-05_145009744_add-linux-omarchy-variant-and-omarchyfile.md";
const packages = {
  record: variants,
  why: "I wanted the same tools on both machines. Separate package lists let chezmoi skip Mac-only setup and leave Omarchy in charge of its themes.",
};
const repos = {
  file: "dot_zshrc.tmpl",
  path: ".zshrc",
  title: "Jump to a repository",
  description: "Type repo and a project name to switch directories. The shorter rcd works the same way on both machines.",
  lines: ["alias repo='repot cd'", "alias rcd='repot cd'"],
  record: "2026-09-27_002931636_use-repot-for-repository-management-and-shell-navigation.md",
  why: "I wanted a repository picker that could keep my existing checkout folders. repot uses the same root as ghq, so I could switch without moving any projects.",
};

export const examples = {
  macos: {
    terminal: {
      file: terminal,
      path: "ghostty/config",
      title: "Tokyo Night in Ghostty",
      description: "Ghostty opens my Zsh session with a fixed palette. Shift + Enter sends a separate key sequence for a new line.",
      lines: ["shell-integration = zsh", "theme = tokyonight", "font-size = 15", "keybind = shift+enter=text:\\x1b\\r"],
      record: "2025-02-10_192328639_adopting-ghostty.md",
      why: "Ghostty rendered quickly with very little setup. I could keep native macOS features like Finder integration and still display images inside the terminal.",
    },
    shell: {
      file: zdeck,
      path: "zdeck/config.toml",
      title: "Completions as I type",
      description: "zdeck wraps Zsh and draws suggestions next to the command. Its colors match the terminal.",
      lines: ['shell = "zsh"', 'theme = "tokyo-night"', 'up_key_mode = "search"', "show_info_panel = true"],
      record: "2026-12-10_124404212_adopt-zdeck-for-inline-zsh-ide-on-macos.md",
      why: "Once zdeck shipped through Homebrew for both Intel and Apple silicon, I could keep the same shortcuts on both systems. I can still start plain Zsh with zdeck --native.",
    },
    packages: {
      ...packages,
      file: "Brewfile",
      path: "Brewfile",
      title: "A Homebrew shopping list",
      description: "These four entries give me shell completions, directory listings, command history and quick jumps between folders.",
      lines: ['brew "niklas-heer/tap/zdeck"', 'brew "eza"', 'brew "atuin"', 'brew "zoxide"'],
    },
    repos,
  },
  omarchy: {
    terminal: {
      file: terminal,
      path: "ghostty/config",
      title: "Ghostty on Omarchy",
      description: "Omarchy supplies the active theme. I set the font and keep a Ghostty process running so the next window opens quickly.",
      lines: ["shell-integration = zsh", "gtk-single-instance = true", 'font-family = "JetBrainsMono Nerd Font"', "font-size = 12.5"],
      record: variants,
      why: "Omarchy already changes the terminal colors when I switch themes. Keeping the theme file under its control means I can customize Ghostty without losing that behavior.",
    },
    shell: {
      file: zdeck,
      path: "zdeck/config.toml",
      title: "A prompt that follows the theme",
      description: "The same Zsh commands and completion panel come along. Setting the theme to auto lets zdeck pick up Omarchy’s colors.",
      lines: ['shell = "zsh"', 'theme = "auto"', 'up_key_mode = "search"', "show_info_panel = true"],
      record: "2026-12-06_144953577_adopt-zdeck-for-inline-zsh-ide-on-omarchy.md",
      why: "I wanted a faster first prompt without giving up the command info panel. zdeck draws its own status bar and shows alias expansions as I type.",
    },
    packages: {
      ...packages,
      file: "Omarchyfile",
      path: "Omarchyfile",
      title: "The same tools through pacman",
      description: "Each pkg line names a package. When this file changes, chezmoi installs missing entries. zdeck comes from the nheer package repository.",
      lines: ["pkg zdeck", "pkg eza", "pkg atuin", "pkg zoxide"],
    },
    repos,
  },
};
