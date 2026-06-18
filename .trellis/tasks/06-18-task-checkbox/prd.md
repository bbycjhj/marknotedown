# GFM 任务列表勾选框渲染与点击交互

## Goal

在便签 Markdown 编辑器中完整支持 GFM 任务列表（`- [ ]` / `- [x]`）的**可视化勾选框**与**点击切换**能力。当前项目已开启 GFM `taskLists` 解析器开关，但 inactive 行仍显示普通列表 bullet，且无法通过点击切换完成状态。

## What I already know

* 设置项 `markdown.taskLists`（默认 `true`）控制是否启用 GFM 扩展（`@lezer/markdown` GFM）
* `src/lib/codemirror/task-widgets.ts` 已实现 `TaskCheckboxWidget` + `markdownTaskWidgets()` ViewPlugin，但**未注册**到 `extensions.ts`（方案 A 暂缓）
* `src/lib/codemirror/live-preview.ts` 对 `ListItem` 统一将 `ListMark` 替换为 `•` / 序号 widget，未区分任务列表
* 历史调研（`06-17-codemirror-preview-stabilize/research/codemirror-bugs.md`）记录：`TaskMarker` 在 live-preview 与 task-widgets 双重 decoration 会导致 **range conflict**
* 方案 A 约束：保持**单一** `markdownLivePreview()` ViewPlugin，避免多插件 decoration 叠加
* `sticky-theme.ts` 有 `.cm-md-list-marker` 样式，**无** `.cm-md-task-checkbox` 样式
* `markdown-it-task-lists` 仅用于 `src/lib/markdown/index.ts`（导出/辅助），与编辑器 live preview 无关

## Assumptions (temporary)

* MVP 聚焦编辑器内交互；不改动 markdown-it 导出路径
* `taskLists: false` 时不渲染勾选框，行为与现有一致（普通列表）
* 点击切换写入源码 `[ ]` ↔ `[x]`（小写 `x`，与现有 `task-widgets.ts` 一致）

## Open Questions

* （暂无阻塞项）实现阶段若发现 nested task list 与 ListMark 替换范围冲突，优先在 live-preview 内统一处理

## Requirements

1. **渲染**：`taskLists` 开启时，inactive 行的 `- [ ]` / `- [x]` / `- [X]` 显示为可交互 checkbox（checked 状态与源码一致）
2. **编辑态**：光标所在行（active line）显示原始 Markdown 文本 `[ ]` / `[x]`，便于直接编辑
3. **点击切换**：点击 inactive 行 checkbox 切换 `[ ]` ↔ `[x]`，不移动光标、不引入双光标
4. **列表一致性**：任务项保留嵌套列表缩进（`cm-md-list-line` padding），不与普通 bullet 列表行为冲突
5. **设置联动**：`taskLists` 关闭时不应用 checkbox decoration；设置热更新（`settings-changed`）后即时生效
6. **架构合规**：在**单一** live-preview 插件内实现（或等价地确保无 decoration range 重叠）；不恢复 typographer / 多 ViewPlugin 叠加模式

## Acceptance Criteria

- [x] 输入 `- [ ] todo`，光标移开后显示未勾选 checkbox + 任务文本
- [x] 输入 `- [x] done`，光标移开后显示已勾选 checkbox
- [x] 点击 inactive 行 checkbox 可切换完成状态，磁盘内容变为 `[x]` 或 `[ ]`
- [x] 光标移回该行时显示原始 `[ ]` / `[x]` 文本
- [ ] 嵌套任务列表缩进正确（与现有列表 preview 一致）— 待手动验证
- [x] `taskLists: false` 时任务行按普通列表显示（无 checkbox widget）
- [ ] 无双光标、无 decoration 冲突导致的闪烁或编辑异常 — 待手动验证
- [x] `pnpm run type-check` 与 `pnpm run build` 通过

## Definition of Done

* 实现满足上述 Acceptance Criteria
* 更新 `.trellis/spec/frontend/live-markdown-editor.md` 与 `markdown-rendering.md`（移除 task checkboxes deferred 表述）
* Lint / typecheck / CI green
* 手动验证：新建便签、切换设置、嵌套列表、快速连续点击

## Technical Approach

**推荐：在 `live-preview.ts` 内扩展 `ListItem` 处理逻辑**（而非重新注册独立 `markdownTaskWidgets()`）

| 步骤 | 说明 |
|------|------|
| 1 | 在 `ListItem` 分支经 `Task` 子节点检测 `TaskMarker`（GFM AST） |
| 2 | 有 `TaskMarker` 时：隐藏 `ListMark` + `TaskMarker`（及尾随空格），替换为 `TaskCheckboxWidget` |
| 3 | `TaskCheckboxWidget`：`mousedown` preventDefault + `change` 时 patch 源码 `[` 后字符 |
| 4 | active line 跳过 decoration（与现有 `isActiveLine` 一致） |
| 5 | 在 `sticky-theme.ts` 添加 `.cm-md-task-checkbox` 样式 |
| 6 | 删除或归档 `task-widgets.ts` 中重复逻辑（合并后仅保留一处实现） |

**备选（不推荐）**：重新注册 `markdownTaskWidgets()` 作为第二 ViewPlugin — 需额外协调 live-preview 对 `TaskMarker`/`ListMark` 的处理，历史已证明易冲突。

## Decision (ADR-lite)

**Context**：方案 A 要求单一 live-preview 插件；`task-widgets.ts` 曾因与 live-preview 双重 decoration 冲突被暂缓。

**Decision**：将 checkbox widget 合并进 `live-preview.ts`，废弃独立 `task-widgets` 注册路径。

**Consequences**：`live-preview.ts` 略增复杂度，但 decoration 范围由单插件统一编排，避免 range conflict；与现有列表 bullet 逻辑共用 `ListItem` 入口。

## Out of Scope

* Typographer 预览
* markdown-it 导出 HTML 的 checkbox 样式改版（已有 `markdown-it-task-lists`）
* 键盘快捷键切换任务状态（如 Cmd+Enter）
* 只读/预览模式（非编辑器）的 checkbox 交互

## Technical Notes

### 关键文件

| 文件 | 角色 |
|------|------|
| `src/lib/codemirror/live-preview.ts` | 主要实现入口 |
| `src/lib/codemirror/extensions.ts` | 确认不引入第二 ViewPlugin |
| `src/lib/codemirror/facets.ts` | `markdownTaskListsFacet` 供 live-preview 读取设置 |
| `src/lib/codemirror/sticky-theme.ts` | checkbox 样式 |
| `src/components/settings/SettingsWindow.vue` | `taskLists` 开关（无需改逻辑） |

### 历史参考

* `.trellis/tasks/archive/2026-06/06-17-codemirror-preview-stabilize/prd.md` — 方案 A 决策
* `.trellis/tasks/archive/2026-06/06-17-codemirror-preview-stabilize/research/codemirror-bugs.md` — TaskMarker 冲突记录

### GFM AST（实际）

```text
BulletList
  ListItem
    ListMark      "- "
    Task
      TaskMarker  "[ ]" | "[x]"
      …inline content
```

> 实现陷阱：`TaskMarker` 不是 `ListItem` 的直接子节点；`ListItem.getChild('TaskMarker')` 恒为 null，会导致显示 `• [ ]`。

## Research References

* [codemirror-bugs.md（归档）](../archive/2026-06/06-17-codemirror-preview-stabilize/research/codemirror-bugs.md) — TaskMarker 双重 decoration 冲突根因
