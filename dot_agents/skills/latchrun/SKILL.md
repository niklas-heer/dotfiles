---
name: latchrun
description: Run local commands that need credentials through a Latchrun session, so secrets resolve once and stay cached in daemon memory across topics and sleep/wake cycles. Use when a repository's own instructions adopt Latchrun, or when repeated local commands need 1Password, password-store or file-backed credentials.
---

# Running credentialed commands with Latchrun

Latchrun is a shared in-memory secrets cache for people and AI agents. It resolves declared credentials from a provider, caches them in daemon RAM by `(provider, reference)` for up to 30 days across sleep/wake cycles, and supplies them to approved commands.

Adopt it when the repository being worked in says so, or when repeated local commands need 1Password, password-store or file-backed credentials. A repository that declares no Latchrun profile is unaffected unless you open an ad-hoc session for it.

## Start or refresh a session in one command

Use `session up` as the default entry point. It auto-starts the daemon if needed (using `systemd-run --user --unit=latchrun` on Linux for the default runtime), starts or resumes inactive sessions, preserves active profiles without re-prompting, and reuses every secret already cached in daemon memory:

```sh
# With a project profile (kept for a week, warming only missing secrets):
latchrun session up <name> --profile <path> --for 1w --warm

# Ad-hoc topic session (inherits all cached secrets, queries only NEW_KEY on demand):
latchrun session up <topic> --for 1w --secret NEW_KEY=op://Vault/Item/field

# Run a command (absolute path or bare name resolved on the session PATH):
latchrun run <name> -- /absolute/executable ARG ...
```

Use one session per project (named after the repository directory) or per topic. Check readiness without triggering a prompt using `latchrun session ready <name>` or `latchrun session list`.

Every deliberate execution needs a fresh operation ID. Reusing one fails with `duplicate_operation`. Omitting `--operation` generates an ID and prints it on stderr before submission; prefer that over inventing a scheme.

## Shared daemon cache and on-demand resolution

Resolved secrets are cached in daemon memory by `(provider, reference)` for up to **30 days** (`s`, `m`, `h`, `d`, `w` units, e.g. `9h`, `7d`, `1w`, `30d`).

- **Partial resolution:** When any session warms or runs a command, Latchrun reuses already-cached secrets immediately and queries the provider **only for missing or expired references**. Concurrent callers needing the same cold reference share a single provider prompt.
- **Lazy on-demand by default:** Without `--warm`, `--unattended`, or `warm_on_start: true`, nothing hits the provider at session start. Rules can declare `"credentials": ["VAR"]` to resolve only the secrets a specific command touches.
- **Inheriting cached secrets:** Set `inherit_cache: true` (or `--inherit-cache`, default for ad-hoc `session up`) to pass all currently cached daemon secrets into a new topic while querying providers only for newly added secrets.
- **Extending without re-authenticating:** Run `latchrun session extend <name> --for 1w` or `latchrun cache extend --for 1w`. Extensions never shorten an already-longer deadline.
- **Inspecting and clearing:** `latchrun cache status` (or `cache list`) shows cached references and expiry without revealing values. `latchrun cache clear [REFERENCE_OR_ENV]` evicts one or all cached secrets. `latchrun session refresh <name>` clears that session's declared references from the shared cache (which also affects other sessions sharing those references).

## Command policy and profile defaults

A profile can match commands by exact `args`, by `"args_prefix": [...]`, or with `"any_args": true`, and can declare top-level defaults including `ttl_seconds`, `cache_ttl_seconds`, `command_scope` (`exact`, `any_args`, `any_command`), `warm_on_start`, `inherit_cache`, `extra_path`, and `provider_timeout_seconds` (default 120s). Validate and dry-run a profile before starting:

```sh
latchrun profile check <path>
latchrun profile check <path> -- <command> [ARG ...]
```

When a profile needs a new command or secret, edit the file and reload in place without stopping the session or losing cached secrets:

```sh
latchrun session reload <name> --profile <path>
# or simply:
latchrun session up <name> --profile <path>
```

Report a widened allowlist in the work summary. Adding a command to a profile grants it credentials.

## Leaving agents working while Niklas is away

Start or update the session with `--unattended DURATION` (up to `30d`, e.g. `9h`, `1w`) so missing credentials resolve while Niklas can answer the 1Password prompt:

```sh
latchrun session up <name> --profile <path> --unattended 1w --allow any-args
```

Confirm `unattended`, `command_scope`, and `cache_expires_at` in the printed JSON and report them. Do not call `session refresh` or `cache clear` during unattended work.

Sleep/wake preserves daemon RAM, so a `1w` session lets Niklas wake up and continue with zero prompts; only a full OS reboot or `latchrun service restart` clears cached secrets. SSH signatures through the 1Password agent are not cached and still follow the agent's approval policy.

## Choosing the run mode

- Default stdin is null. Use it for ordinary non-interactive commands.
- `--stdin` streams caller input through a bounded pipe, ending at EOF.
- `--tty` allocates a terminal, merges stdout and stderr, and requires a client terminal.
- `--cwd DIR` runs inside an admitted Git worktree; `--status-only` discards output inside Latchrun and returns only the exit code.

Exit codes propagate, including `128 + signal`.

## References

- [Profiles and providers](references/profiles.md) — profile fields, shared caching, provider choice, Git and object-storage recipes.
- [Recovery and inspection](references/recovery.md) — interrupted sessions, lost responses, upgrades, and common errors.

## Boundaries

Latchrun does not confine other processes running as the same user, revoke a credential at its remote service, or keep provider authorization alive. A command that receives a credential can disclose it; output redaction covers exact known values and not encoded or split ones.

Never put a secret value in a profile, an argument, a session name, a path or an operation ID. Profiles hold provider *references* such as `op://vault/item/field`. Keep a profile containing absolute machine paths out of version control.

Prefix commands with `rtk` where it is installed.
