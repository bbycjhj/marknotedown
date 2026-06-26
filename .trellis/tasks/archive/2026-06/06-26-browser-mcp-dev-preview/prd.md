# 前端 Browser MCP 浏览器预览调试工作流

## 背景

用户要求：本项目中所有前端开发与修复，由 AI 在 Browser MCP 的浏览器预览页里自行调试，不依赖用户肉眼验收。

此前列表对齐等任务曾临时添加 `?preview=` 页面，验证后删除，缺少持久化的浏览器调试入口。

## 目标

1. 将「Browser MCP 视觉验证」固化为项目规则与 Trellis 前端质量规范。
2. 提供不依赖 Tauri 的 `pnpm dev` 预览宿主，便于 agent 用 `http://localhost:1420/?preview=…` 调试编辑器/UI。
3. Tauri 环境行为不变；纯浏览器访问时进入预览模式。

## 范围

### 包含

- `.cursor/rules/frontend-browser-debug.mdc` — agent 工作流规则
- `.trellis/spec/frontend/quality-guidelines.md` — Browser MCP 验收说明
- `src/lib/is-tauri.ts` — Tauri / 浏览器环境检测
- `src/dev/` — 预览注册表、宿主、首个 `editor-typography` 样本页
- `src/App.vue` — 非 Tauri 时路由到 `DevPreviewHost`

### 不包含

- 为每个组件建完整 mock Tauri 层
- 替换 `pnpm run tauri dev` 用于原生能力验证

## 验收标准

- [x] `pnpm dev` 下访问 `/` 显示预览索引
- [x] `?preview=editor-typography` 可渲染 Milkdown + 排版 token + 列表样本
- [x] Tauri 构建路径不受影响（`isTauri()` 为 true 时仍走 `NoteSticky` / `SettingsWindow`）
- [x] `pnpm run type-check`、`pnpm test`、`pnpm run build` 通过
- [x] Agent 可用 Browser MCP 在预览页截图/测量验证

## 技术决策

| 决策 | 理由 |
|------|------|
| 预览组件隔离在 `src/dev/`，直接挂载 `MilkdownEditorSurface` | 避免 `NoteSticky` 对 Tauri API 的硬依赖 |
| `preview-registry.ts` 注册表 | 新场景可增量添加，索引页自动生成链接 |
| Cursor rule + Trellis spec 双写 | rule 约束 agent 行为，spec 约束项目约定 |
