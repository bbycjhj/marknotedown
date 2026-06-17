# Quality Guidelines (Backend)

> Rust code standards for `src-tauri/`.

---

## Tooling

| Tool | Command | When |
|------|---------|------|
| Check | `cargo check` | Every edit |
| Clippy | `cargo clippy -- -D warnings` | Before PR / task completion |
| Format | `cargo fmt` | Before commit |
| Test | `cargo test` | When tests exist |

---

## Code Standards

- Edition 2021+, follow Rust idioms (`?`, `match`, no unnecessary `clone`)
- Public API of commands documented with brief `///` comments
- Dependencies: prefer Tauri ecosystem crates; justify new deps in task notes
- `#![deny(clippy::unwrap_used)]` in commands — optional strictness for MVP

---

## Testing

MVP minimum:

- Unit tests for `storage/` path logic and serialization (pure functions)
- Integration tests optional — manual smoke via `tauri dev` acceptable early on

Test files: `src-tauri/src/**` inline `#[cfg(test)]` or `tests/` for integration.

---

## Security Checklist

- [ ] Capabilities scoped to app data dir
- [ ] No `eval` or shell execution from note content
- [ ] Paths from frontend validated if ever accepted (prefer not accepting paths)

---

## Forbidden Patterns

- `unwrap()` / `expect()` in command handlers
- Blocking the async runtime with heavy sync I/O without `spawn_blocking` when needed
- Duplicating serde types instead of sharing `models/`

---

## Review Checklist

- [ ] Command registered in `lib.rs`
- [ ] TS types updated if models changed
- [ ] Capability permissions updated if new fs APIs used
- [ ] `cargo check` clean

---

## Related

- [Tauri Commands](./tauri-commands.md)
- [Storage Guidelines](./storage-guidelines.md)
