# CodeMirror 6 轻量 Live Preview 重构（方案 A）

## Goal

在已引入 CodeMirror 6 的基础上，**减法重构**所见即所得层：去掉不稳定的多插件 decoration 叠加，交付**稳定可编辑**的便签 Markdown 体验。优先 **稳定 > 炫**。

**前置**：`06-17-marknotedown-mvp` 已归档；工作区含未提交的 CM6 初版代码（`src/lib/codemirror/`），本任务在其上重构。

---

## 背景与问题（已确认）

| 现象 | 根因 |
|------|------|
| 无序列表不显示 | 仅 hide `ListMark`，未补 bullet |
| 回车后输入 `-` 变粗 | Lezer 将 `text\n-` 误解析为 Setext 标题 |
| 双光标 | `typographer-preview` 用 `Decoration.replace` 整块替换 Text |
| 样式乱跳 | `stickySyntaxHighlighting` 与 `live-preview` 双重上色 |

---

## 方案 A — 架构决策

| 保留 | 移除 / 暂缓 |
|------|-------------|
| CodeMirror 6 编辑（光标、撤销、键盘） | `typographer-preview.ts`（或禁用 replace widget） |
| `LiveMarkdownEditor.vue` 生命周期 + settings `Compartment` | 多 ViewPlugin 各自 decoration 叠加 |
| `sticky-theme.ts` | 与 live-preview 重复的 `syntaxHighlighting` |
| **单一**保守 live-preview 插件 | 未稳定前暂缓交互 task checkbox |

### Live Preview 规则（保守）

1. **活跃行**（光标所在行）：始终显示原始 Markdown，不做 hide/replace
2. **非活跃行**：
   - 行内标记：隐藏 `**`、`` ` ``、链接括号等（`EmphasisMark` 等）
   - ATX 标题：隐藏 `#`，应用字号样式；**不**对 Setext 标题误解析上色（需 guard）
   - 无序列表：`ListMark` + 后续空格 → bullet widget（`•`），不单 hide
3. **仅一个** ViewPlugin 负责 live preview decoration（合并 `live-preview` + 列表 bullet 逻辑）
4. Typographer 设置：**编辑器内不预览**（设置项保留，供后续导出或另任务）；不在 CM 内 replace 文本

---

## Requirements

### 1. 减法清理

- [ ] 删除或禁用 `typographer-preview.ts` 及其在 `extensions.ts` 的注册
- [ ] 移除 `stickySyntaxHighlighting`（或改为仅活跃行用的极简高亮，不与 decoration 冲突）
- [ ] 暂缓 `task-widgets.ts` 注册，直至列表/光标稳定（代码可保留注释说明）

### 2. 单一 live-preview 插件

- [ ] 合并为 `src/lib/codemirror/live-preview.ts`（或等价单文件）
- [ ] Setext guard：`SetextHeading*` 仅在 underline 行符合 `---`/`===` 规则时样式化
- [ ] 无序/有序列表：bullet/数字 widget 替换 marker，内容正常显示
- [ ] 粗体/斜体：仅在 emphasis 节点**闭合**时应用样式（避免 `**` 未闭合污染下一行）

### 3. 编辑器集成

- [ ] `LiveMarkdownEditor.vue` 保持 props：`content` + `@input`
- [ ] `settings-changed` 仍通过 `Compartment.reconfigure` 热更新（taskLists 等）
- [ ] 无双光标、无 ghost caret（手动验证：换行、输入 `-`、列表、粗体）

### 4. Spec 同步

- [ ] 更新 `.trellis/spec/frontend/live-markdown-editor.md`、`markdown-rendering.md` 反映方案 A
- [ ] `timing.md`：preview 为 CM 同步 decoration，无 80ms debounce

---

## Out of scope

- Silkdown / 第三方 live-preview 库接入（方案 B，另任务）
- 镜像层 `markdown-it` + textarea 回归（方案 C）
- Typographer 编辑器内实时预览
- 交互任务列表 checkbox（稳定后再开）

---

## Acceptance criteria

- [ ] `pnpm run type-check` && `pnpm run build` && `cargo check` 通过
- [ ] 无序列表 `- item` 在非活跃行显示 `• item`
- [ ] 空行后输入 `-` **不会**变粗/变标题
- [ ] 编辑过程中**无双光标**
- [ ] 活跃行显示原始 Markdown；离开行后语法标记隐藏
- [ ] 设置窗口开关 taskLists 不导致编辑器崩溃（GFM 可开关）

---

## References

- 归档任务：`.trellis/tasks/archive/2026-06/06-17-marknotedown-mvp/`
- `.trellis/spec/frontend/live-markdown-editor.md`
- `.trellis/spec/frontend/markdown-rendering.md`
