# Profiles, providers and shared caching

A profile is a JSON snapshot loaded at `session up`, `start`, `resume`, or `reload`. Unknown fields are rejected with specific validation errors; validate locally with `latchrun profile check <path> [-- <cmd> ...]`.

```json
{
  "project": "/absolute/project",
  "purpose": "Why this session exists",
  "ttl_seconds": 604800,
  "cache_ttl_seconds": 604800,
  "timeout_seconds": 300,
  "provider_timeout_seconds": 120,
  "provider": "one_password",
  "op_path": "/usr/bin/op",
  "credentials": {"ACCESS_TOKEN": "op://Vault/Item/field"},
  "environment": {"APP_MODE": "demo"},
  "expose_environment": ["APP_MODE"],
  "extra_path": ["/home/user/.local/share/mise/shims"],
  "commands": [
    {"executable": "/usr/bin/git", "args_prefix": ["status"]},
    {"executable": "/absolute/path/to/tool", "any_args": true}
  ]
}
```

`project` is the canonical absolute directory the commands run in. `op_path` and every rule's `executable` are absolute paths to installed tools on this machine, which is why working profiles are kept out of version control.

## Shared daemon cache and lifetimes

- `ttl_seconds` accepts **1 second to 30 days** (`2592000`, or `1w`, `7d`, `30d` on the CLI). Default is `3600` in raw profile JSON, and `7d` in ad-hoc `session up`.
- `cache_ttl_seconds` accepts **0 up to `ttl_seconds`** (default `0` in raw profile JSON; set to match `ttl_seconds` or pass `--for 1w` / `--warm`).
- Resolved secrets are cached in **daemon RAM** by `(provider, reference)` and shared across sessions. New topics reuse already-cached secrets and query providers only for missing or expired references. Concurrent callers share one provider prompt via singleflight.
- `session stop`, expiry, `resume`, and `reload` keep still-valid secrets in the shared cache. Only expiry, `cache clear`, `session refresh` (for declared references), `service stop`/`restart`, or a full OS reboot evicts them.
- `session extend` and `cache extend` extend deadlines without re-authenticating and never shorten an already-longer deadline.
- Cached values are never journaled and never appear in inspection or dashboard output.

## Profile defaults and command rules

- **Top-level defaults:** `command_scope` (`"exact"`, `"any_args"`, or `"any_command"`; `commands` may be empty when `any_command`), `warm_on_start` (requires `cache_ttl_seconds > 0` when credentials are declared), `inherit_cache` (injects all currently cached daemon secrets that do not clash with explicit `environment` or `GIT_*` under `git_https`), `extra_path` (up to 32 absolute dirs prepended before `/usr/bin:/bin`), and `provider_timeout_seconds` (1–600, default 120).
- **Per-rule matching:** each rule matches its canonical `executable` with exact `args`, `"args_prefix": [...]`, or `"any_args": true`.
- **Per-rule on-demand credentials:** a rule can set `"credentials": ["VAR"]` (or `[]`) to control both resolution and delivery for that command without leaking excluded or inherited secrets.

## Providers

One provider per profile.

| Provider | Reference | Notes |
| --- | --- | --- |
| `one_password` | `op://vault/item/field` | Runs `op read --no-newline`. Needs absolute `op_path`. Unlock through the 1Password CLI or app. |
| `password_store` | `pass://entry` | Runs `pass show entry` and uses only the first line. Needs absolute `provider_path`. |
| `file` | `file:///absolute/path` | Same-user regular file, no symlink, no group or other permissions. Preserves all bytes including a trailing newline. |
| `fake` | `fake://demo` | Returns the public value `latchrun-fake-demo`. Use for testing a profile's shape, never for real work. |

Providers run outside the command sandbox with a minimal environment. Ambient `OP_*` tokens in the calling shell are not inherited. Each external lookup defaults to a **120-second** timeout (`provider_timeout_seconds`, separate from command `timeout_seconds`) and returns `provider_timeout` on timeout. Empty values, NUL bytes and per-resolution totals above 64 KiB (192 KiB total daemon cache) are rejected.

## Child environment

Children receive fixed `HOME`, `USER`, and `LOGNAME` from the OS account database, `PATH` (`extra_path` followed by `/usr/bin:/bin`), `LANG=C`, the profile's non-secret `environment`, resolved credentials, and an optional approved `ssh_auth_sock`. Bare command names in `latchrun run` resolve against this `PATH`.

`expose_environment` selects non-secret values to show in inspection and the dashboard. It cannot expose a credential. Names use uppercase ASCII letters, digits and underscores; secret and non-secret declarations cannot overlap.

## Git and object storage

- **Git over SSH**: set `ssh_auth_sock` to the existing 1Password SSH agent socket. Latchrun passes the socket without extracting keys, so the child can use any identity that agent permits. This is not a per-key capability.
- **Git over HTTPS**: `git_https` declares an exact host, a username and a `token_env` naming one declared credential. A built-in helper supplies the token over Git's private credential pipe, resets inherited helpers and disables interactive prompts. Matching is host-scoped, not repository-scoped. `GIT_*` entries in `environment` are rejected alongside this integration, and inherited cache entries starting with `GIT_` are skipped.
- **Object storage**: declare the absolute CLI path and only the access-key variables the command needs. Bucket permissions are enforced remotely and independently.

## Sandboxing

`sandbox.enabled` opts into OS enforcement: `sandbox-exec` on macOS, `bwrap` with a seccomp network filter on Linux. The project directory is readable by default; declare writable directories and any additional readable installation prefixes. Network defaults to deny, including loopback, so a network-using command needs `"network": "allow"` — which grants general access, not a host allowlist. A missing or incompatible backend fails closed.

Leave the sandbox off unless the repository asks for it. A shell installed under a Homebrew prefix needs that prefix granted explicitly, and getting those grants wrong produces failures unrelated to the task at hand.
