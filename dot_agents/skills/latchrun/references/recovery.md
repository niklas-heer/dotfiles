# Recovery, upgrades and inspection

## A lost response is uncertain, not failed

A client disconnect does not stop an accepted operation. It keeps running under its deadlines and its output is discarded once the connection fails.

`latchrun session reconnect <name>` inspects status and outcomes. It never replays a command and never returns retained output. After a lost response, inspect the status, reconcile any remote effect the command may have had, and only then choose a **new** operation ID. Do not retry with the previous ID; that fails with `duplicate_operation`, which is the protection working.

## After a service restart or binary upgrade

When the binary is replaced on disk (`binary_replaced: true`), `latchrun service start` keeps the running daemon alive if it holds active sessions or cached secrets. Run `latchrun service restart` when ready to cut over.

After a service restart or reboot, previously active sessions become `interrupted` and unfinished operations become `unknown`. Completed outcomes and every reserved operation ID survive. Reactivate with:

```sh
latchrun session up <name> --profile <path> --for 1w --warm
# or:
latchrun session resume <name> --profile <path>
```

No work is replayed. On Linux with the default runtime, `latchrun service start` runs inside `systemd-run --user --unit=latchrun`; inspect logs with `journalctl --user -u latchrun`. The runtime directory defaults to `/tmp/latchrun-<uid>`, which the OS can clear; set `--runtime-dir` or `LATCHRUN_RUNTIME_DIR` to a durable path when operation-ID protection matters across reboots.

## Inspection

- `latchrun session list` / `session status [name]` — session state, scope, cache TTL, and operation outcomes.
- `latchrun session ready <name>` — compact readiness check (declared, cached, inherited, and missing secret names plus earliest expiry) without querying any provider.
- `latchrun inspect <name>` — full session detail, including exposed non-secret environment.
- `latchrun cache status` / `cache list` — shared daemon cache occupancy, references, and remaining lifetimes (never values).
- `latchrun events [name]` — event stream.
- `latchrun stats [--days 1|7|30|90]` — durable usage analytics.
- `latchrun dashboard serve` — local dashboard at a printed private URL (includes the Shared Secrets Cache panel with Extend +7d and Clear controls).

## What is retained

The owner-only journal stores bounded session and operation metadata plus used-ID tombstones. It never stores profiles, provider references, credentials, cached values, environment values, argv or command output. No command output is retained anywhere, so nothing can be recovered after the fact — capture what is needed at run time.

Unsafe, corrupt or inconsistent journals fail closed rather than degrading.

## Common errors

| Error | Meaning | Response |
| --- | --- | --- |
| `policy_denied` | Command not allowed by profile policy | Edit profile and run `latchrun session reload <name> --profile <path>` (keeps cache) |
| `executable_not_found` | Bare command not on session `PATH` | Pass an absolute path or add its directory to `extra_path` |
| `provider_timeout` | Provider timed out waiting for approval | Unlock/approve the prompt and retry (or raise `provider_timeout_seconds`) |
| `cache_invalidated` | Cache was cleared or reloaded mid-warm | Retry `latchrun session up <name> --warm` |
| `cache_full` | Daemon cache reached its 192 KiB / 256 entry limit | Run `latchrun cache clear [target]` |
| `session_active` | Tried `session resume` on a running session | Use `session reload` or `session up` instead |
| `duplicate_operation` | Operation ID already used | Inspect its outcome; use a new ID only after reconciling |
