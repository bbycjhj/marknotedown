# P2: History 限制 + Code-split + 依赖清理

**父任务**: [06-18-perf-memory-cpu](../06-18-perf-memory-cpu/prd.md)

## Scope

### R5 — CodeMirror history 深度限制

- `extensions.ts` — `history({ minDepth: 100-200 })`

### R6 — 前端 code-split

- `App.vue` — Settings 懒加载
- `vite.config.ts` — optional manualChunks

### R7 — markdown-it 依赖（可选）

- 确认无 export 需求后从 `package.json` 移除

## Done when

- [ ] R5 完成
- [ ] R6/R7 按时间取舍并记录于父任务 PRD
