# CodeMirror 6 轻量 Live Preview 重构（方案 A）

## Goal

在已引入 CodeMirror 6 的基础上，**减法重构**所见即所得层：去掉不稳定的多插件 decoration 叠加，交付**稳定可编辑**的便签 Markdown 体验。优先 **稳定 > 炫**。

---

## 方案 A — 架构决策（已落地）

| 保留 | 移除 / 暂缓 |
|------|-------------|
| CodeMirror 6 + 单一 `live-preview` 插件 | `typographer-preview` |
| `LiveMarkdownEditor` + settings `Compartment` | 多 ViewPlugin 叠加 |
| `sticky-theme.ts` | `stickySyntaxHighlighting` |
| Tab 4 空格、`inner` 逻辑像素窗口几何 | `task-widgets` 注册（代码保留 deferred） |

---

## Requirements — 完成状态

### 1. 减法清理 ✅

- [x] 删除 `typographer-preview.ts` 及注册
- [x] 移除 `stickySyntaxHighlighting`
- [x] 暂缓 `task-widgets.ts` 注册

### 2. 单一 live-preview 插件 ✅

- [x] `live-preview.ts` — ATX 标题、闭合 emphasis、列表 bullet/序号
- [x] 嵌套列表任意深度（动态 `padding-left`）
- [x] 有序列表按嵌套层级重新编号

### 3. 编辑器集成 ✅

- [x] `content` + `@input`；`settings-changed` 热更新
- [x] Tab 缩进（`indentWithTab` + 4 空格）

### 4. Spec 同步 ✅

- [x] `live-markdown-editor.md`、`markdown-rendering.md`、`timing.md` 等已更新

### 额外修复（会话内）

- [x] 窗口重启变大 — `readWindowGeometry` 使用 inner 逻辑像素

---

## Acceptance criteria ✅

- [x] `pnpm run type-check` / `build` / `cargo check` 通过
- [x] 列表 live preview（含嵌套）
- [x] 无双光标（移除 typographer replace）
- [x] GFM taskLists 开关不崩溃

---

## References

- 父任务：`.trellis/tasks/archive/2026-06/06-17-marknotedown-mvp/`
- Commits: `71b4dee`, `ab3c240`
