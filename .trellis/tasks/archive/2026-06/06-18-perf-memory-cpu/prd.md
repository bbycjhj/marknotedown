# 内存与 CPU 性能优化

## Goal

降低 MarkNoteDown 日常编辑时的 **CPU 占用** 与 **内存/GC 压力**，重点优化 CodeMirror live preview 热路径、Vue 与编辑器之间的全文同步，以及 Rust 侧 `window-state.json` 的重复读写。不改变用户可见功能与交互。

**背景**：代码审查发现每次按键会触发全量 AST 装饰重建、多次 `doc.toString()` / `split('\n')`，以及 window state 全文件 load/save。

---

## Requirements

### P0 — 编辑热路径（前端）

#### R1. 解除编辑期 `content` 双向同步

- CodeMirror 为编辑期**唯一内容源**；`useNoteWindow.content` 仅在 `load` / `flushSave` 时与磁盘对齐
- `onContentInput` 只标记 `isDirty`，debounced save 从编辑器读取正文（`getContent()` 或等价 API）
- `LiveMarkdownEditor` 的 `watch(props.content)` 仅响应外部加载，本地输入不再触发 `toString()` 比较
- 关闭窗口时 `flushSave` 行为不变（`timing.md`：取消 debounce + 立即落盘）

#### R2. Live preview 装饰构建优化

- **视口范围**：`buildDecorations` 优先只处理 `view.viewport` 覆盖的 AST 节点（长文档显著降 CPU）
- **收窄 selection 重建**：`selectionSet` 仅在**当前行号变化**时全量/局部重建（`isActiveLine` 依赖行而非列）
- 保持现有预览语义（列表、task checkbox、标题、emphasis 等）与 `markdown-rendering.md` 验收项一致

### P1 — 次要热路径

#### R3. 标题派生 debounce

- `deriveTitle` 不再在每次按键时 `split('\n')` 全文
- 与 `timing.md` 对齐：**300ms** debounce 后更新标题；或改为流式扫描前 N 行（无需分配整篇行数组）
- `setTitle` debounce 保持 300ms（`NoteSticky`）

#### R4. Rust `window_state` 内存缓存

- 在 `AppState` 或专用模块缓存 `WindowStateFile`
- `load` 走内存；写盘 debounce（建议 **500ms**）合并多次 geometry/color 变更
- `get_window_geometry` / `save_geometry` / `mark_open` / `mark_closed` 走缓存路径
- 进程退出或 app 退出前 flush 缓存（与前端 `useWindowGeometry` flush 对齐）

### P2 — 内存与包体积（可选，本任务内尽量完成）

#### R5. CodeMirror `history` 深度限制

- 配置 `history({ minDepth, newGroupDelay })`，限制撤销栈深度（建议 100–200 步）

#### R6. 前端 code-split

- `SettingsWindow` 懒加载（`defineAsyncComponent`）
- 视情况将 CodeMirror 拆为独立 chunk（`vite.config.ts` `manualChunks`）

#### R7. 依赖清理（仅当确认无近期 export 需求）

- `markdown-it` 及插件当前未进入运行 bundle；若无 export 计划，可从 `package.json` 移除或标为 future optional

---

## Acceptance Criteria

### 功能回归

- [ ] 打字、列表、task checkbox、标题 preview、source mode 切换行为与优化前一致
- [ ] 自动保存 400ms debounce、`flushSave` 关窗不丢字
- [ ] 窗口拖动/缩放/color 持久化正常；多窗口并发无 state 丢失
- [ ] `pnpm type-check` / `pnpm build` / `cargo check` 通过
- [ ] 现有 vitest 通过；为 `deriveTitle` / editor sync 变更加测试（如适用）

### 性能（手动验证）

- [ ] **5000+ 行** Markdown 连续输入：DevTools Performance 中 `buildDecorations` 单次耗时明显下降
- [ ] 连续输入时 GC 分配次数减少（少 `toString` / `split` 尖峰）
- [ ] 拖动窗口时 `window-state.json` 写盘次数减少（debounce 合并）

---

## Definition of Done

- P0 + P1 全部完成并验收
- P2 至少完成 R5；R6/R7 按时间取舍并在 PRD 备注
- 若编辑期内容源变更，更新 `.trellis/spec/frontend/state-management.md` 或 `timing.md` 相关段落
- 若 window state 缓存引入新约定，更新 `.trellis/spec/backend/storage-guidelines.md`

---

## Technical Approach

### 分 PR 实施（推荐）

| PR | 范围 | 文件（主要） |
|----|------|-------------|
| **PR1** | R1 编辑同步解耦 | `useNoteWindow.ts`, `LiveMarkdownEditor.vue`, `NoteSticky.vue` |
| **PR2** | R2 live preview 优化 | `live-preview.ts` |
| **PR3** | R3 标题 debounce | `useNoteTitle.ts`, `note-title.ts`, `NoteSticky.vue` |
| **PR4** | R4 window state 缓存 | `app_state.rs`, `storage/window_state.rs`, `lib.rs` |
| **PR5** | R5–R7 收尾 | `extensions.ts`, `App.vue`, `vite.config.ts`, `package.json` |

### Decision (ADR-lite)

**Context**：每次按键 CPU 主要来自全量 decoration + 字符串复制；内存主要来自每 Webview 一份 CM doc + Vue ref 双份正文。

**Decision**：
1. 编辑期以 CodeMirror 为唯一源，Vue `content` 降级为 load/save 快照
2. Live preview 视口迭代 + 行级 selection 重建
3. Rust window state 进程内缓存 + 写盘 debounce

**Consequences**：
- `content` 不再实时反映编辑器状态 → 标题/空便签检测需从 CM 或 debounced 派生读取
- window state debounce 需在 exit 时 flush，否则崩溃可能丢末次几何
- 多 Webview 架构性内存成本仍在，不在本任务范围

---

## Out of Scope

- 多便签合并为单 Webview / 共享渲染进程（架构级改造）
- markdown-it 导出/打印功能实现
- 自动性能基准 CI（仅文档化手动验证步骤）
- Pinia / 跨窗口前端状态共享

---

## Technical Notes

### 已审查热点（2026-06-18）

| 位置 | 问题 |
|------|------|
| `live-preview.ts:447-456` | 每次 doc/selection/viewport 变化全量 `buildDecorations` |
| `LiveMarkdownEditor.vue:52-58` | 每次按键 `doc.toString()` emit |
| `LiveMarkdownEditor.vue:90-101` | watch 每次按键 `toString()` 比较 |
| `useNoteTitle.ts` + `note-title.ts` | computed + `split('\n')` 全文 |
| `storage/window_state.rs` | 每次 geometry 操作 read+parse+write 全文件 |
| `extensions.ts` | 无界 `history()` |
| 构建产物 | 单 chunk 609 KB；每窗口一份 |

### 已有合理实践（保持）

- 保存 debounce 400ms、`useWindowGeometry` 300ms、标题 `setTitle` 300ms
- Live preview 用 decoration 而非 markdown-it
- `syncingExternal` 守卫、`atomic_write`、Widget `eq()`

### 相关 Spec

- `.trellis/spec/frontend/markdown-rendering.md` — preview 管线、无 debounce 约定（优化不改变语义）
- `.trellis/spec/frontend/timing.md` — debounce 间隔锁定值
- `.trellis/spec/frontend/state-management.md` — composable 职责
- `.trellis/spec/backend/storage-guidelines.md` — 持久化约定
