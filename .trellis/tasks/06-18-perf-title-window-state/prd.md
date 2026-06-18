# P1: 标题 debounce + Window State 缓存

**父任务**: [06-18-perf-memory-cpu](../06-18-perf-memory-cpu/prd.md)

## Scope

### R3 — 标题派生

- `useNoteTitle.ts` / `note-title.ts` — 300ms debounce 或流式扫描
- 对齐 `timing.md`

### R4 — Rust window_state 缓存

- `app_state.rs` / `storage/window_state.rs` — 内存缓存 + 500ms 写盘 debounce
- 退出时 flush

## Done when

- [ ] 标题更新无全文 `split` 尖峰
- [ ] 拖动窗口写盘次数减少
- [ ] `cargo check` 通过
