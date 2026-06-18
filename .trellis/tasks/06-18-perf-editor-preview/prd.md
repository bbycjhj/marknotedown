# P0: 编辑同步解耦 + Live Preview 优化

**父任务**: [06-18-perf-memory-cpu](../06-18-perf-memory-cpu/prd.md)

## Scope

### R1 — 编辑期 content 解耦

- `useNoteWindow.ts` — CM 为编辑源，`content` 仅 load/flush
- `LiveMarkdownEditor.vue` — 暴露 `getContent()`；watch 仅外部加载
- `NoteSticky.vue` — 空便签检测等改从编辑器读取

### R2 — Live preview CPU

- `live-preview.ts` — 视口迭代 + 行级 selection 重建

## Done when

- [ ] 功能回归通过（见父任务 Acceptance Criteria）
- [ ] 长文档输入时 `buildDecorations` 耗时下降
