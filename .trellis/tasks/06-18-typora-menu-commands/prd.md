# Typora 风格格式与段落菜单命令

## Goal

从 Typora 的「格式」「段落」菜单中筛选 MarkNoteDown **当前技术栈可实现** 的 Markdown 编辑命令，通过顶部菜单栏 + 快捷键在便签 CodeMirror 编辑器中插入或切换对应语法，提升写作效率。

用户已具备基础菜单栏（文件 / 编辑 / 显示 / 窗口 / 帮助）；本任务新增 **格式**、**段落** 两个子菜单，并实现底层编辑器命令层。

## What I already know

* 编辑器：CodeMirror 6 + `@codemirror/lang-markdown` + GFM（`taskLists` 可开关）
* Live preview 单插件架构（`live-preview.ts`），不宜随意叠加多 ViewPlugin
* 应用菜单在 Rust `app_menu.rs` 定义；自定义项通过 `menu-action` 事件转发到聚焦窗口
* `LiveMarkdownEditor.vue` 持有 `EditorView` 实例，是挂载命令与监听菜单事件的入口
* `html: false`（markdown-it），不支持 HTML 标签类格式（如下划线 `<u>`、HTML 注释）
* 无数学（LaTeX）、脚注、目录、YAML front matter 插件
* 任务列表 checkbox 点击切换已在 `06-18-task-checkbox` 实现或进行中

## Typora 功能对照（筛选结果）

### 格式 — 纳入 MVP

| Typora 项 | 快捷键 (macOS) | Markdown | 纳入 | 说明 |
|-----------|----------------|----------|------|------|
| 加粗 | ⌘B | `**text**` | ✅ | 包裹选区或插入占位 |
| 斜体 | ⌘I | `*text*` | ✅ | 同上 |
| 代码 | ⌃\` | `` `code` `` | ✅ | 行内代码 |
| 删除线 | ⌃⇧\` | `~~text~~` | ✅ | 需确认 GFM strikethrough 解析；预览侧可后续补 |
| 超链接 | ⌘K | `[text](url)` | ✅ | MVP：包裹选区 + 空 URL 占位，无弹窗 |
| 下划线 | ⌘U | `<u>` | ❌ | HTML 禁用，非标准 MD |
| 内联公式 | ⌃M | `$...$` | ❌ | 无数学渲染栈 |
| 注释 | ⌃- | `<!-- -->` | ❌ | HTML 注释，便签场景价值低 |
| 链接操作 | 子菜单 | — | ❌ | 需链接解析/编辑 UI，后续任务 |
| 图像 | 子菜单 | `![alt](url)` | ⏸ | **Phase 2**：仅「插入图片模板」可纳入 |

### 段落 — 纳入 MVP

| Typora 项 | 快捷键 (macOS) | Markdown | 纳入 | 说明 |
|-----------|----------------|----------|------|------|
| 一级～六级标题 | ⌘1–⌘6 | `#` … `######` | ✅ | 行首切换 heading level |
| 段落 | ⌘0 | 清除标题前缀 | ✅ | 还原为普通段落 |
| 提升/降低标题级别 | ⌘+ / ⌘- | `#` 增减 | ✅ | 有标题时调整 level |
| 引用 | ⌥⌘Q | `> ` | ✅ | 行首 blockquote |
| 有序列表 | ⌥⌘O | `1. ` | ✅ | 行首或切换列表类型 |
| 无序列表 | ⌥⌘U | `- ` | ✅ | 同上 |
| 任务列表 | ⌥⌘X | `- [ ] ` | ✅ | 仅 `taskLists` 开启时显示/生效 |
| 代码块 | ⌥⌘C | ` ``` ` | ✅ | 插入围栏或包裹选区 |
| 水平分割线 | ⌥⌘- | `---` | ✅ | 独立一行插入 |
| 在上方/下方插入段落 | — | 换行 | ✅ | 光标处插入空行（编辑器操作） |
| 表格 | 子菜单 | GFM table | ❌ | 需表格编辑与 GFM table 扩展，复杂度高 |
| 公式块 | ⌥⌘B | `$$` | ❌ | 无数学栈 |
| 警告框 / Callout | 子菜单 | `> [!NOTE]` | ❌ | 非当前 MD 方言 |
| 链接引用 / 脚注 | ⌥⌘L/R | ref 语法 | ❌ | 无脚注插件 |
| 内容目录 | — | `[TOC]` | ❌ | 便签无长文目录需求 |
| YAML Front Matter | — | `---` yaml | ❌ | 便签场景不需要 |
| 列表缩进 / 任务状态 | 子菜单 | Tab / 点击 | ❌ | Tab 与 checkbox 已覆盖 |

## Requirements

### R1 — 编辑器命令层（CodeMirror）

1. 新增 `src/lib/codemirror/markdown-commands.ts`（或等价模块），提供可复用的 `Command` 函数：
   - **行内包裹**：bold、italic、inlineCode、strikethrough、link（占位 URL）
   - **行级变换**：setHeading(level 1–6)、setParagraph、promoteHeading、demoteHeading
   - **块级插入/切换**：blockquote、bulletList、orderedList、taskList、codeBlock、fencedHorizontalRule
   - **光标操作**：insertParagraphAbove、insertParagraphBelow
2. 命令在**有选区**时包裹/替换选区；**无选区**时插入占位符并将光标置于可编辑位置（Typora 惯例）
3. 行级命令识别当前行已有 Markdown 前缀（`#`、`-`、`>` 等），避免重复叠加
4. `taskList` 命令在 `markdownTaskListsFacet` 为 false 时 no-op 或降级为无序列表（与设置一致）

### R2 — 快捷键（编辑器内）

在 CodeMirror `keymap`（`Prec.high`）注册与 Typora **不冲突系统菜单** 的快捷键：

| 命令 | 快捷键 |
|------|--------|
| bold | Mod-b |
| italic | Mod-i |
| inlineCode | Mod-\` |
| strikethrough | Mod-Shift-\` |
| link | Mod-k |
| heading 1–6 | Mod-1 … Mod-6 |
| paragraph | Mod-0 |
| promoteHeading | Mod-= |
| demoteHeading | Mod-- |
| blockquote | Alt-Mod-q |
| orderedList | Alt-Mod-o |
| bulletList | Alt-Mod-u |
| taskList | Alt-Mod-x |
| codeBlock | Alt-Mod-c |
| horizontalRule | Alt-Mod-- |

> macOS 菜单 accelerator 与 CodeMirror keymap 需同步；Rust 菜单项仅负责展示与触发同一 `menu-action` id。

### R3 — 顶部菜单（Rust）

在 `app_menu.rs` 增加：

* **格式** 子菜单：加粗、斜体、代码、删除线、分隔线、超链接（含 accelerator）
* **段落** 子菜单：一级～六级标题、段落、提升/降低标题、分隔线、引用、有序/无序/任务列表、代码块、水平线、分隔线、上方/下方插入段落

自定义菜单项 id 命名空间建议：`fmt_bold`、`fmt_italic`、`para_h1` … `para_insert_below`。

### R4 — 菜单 → 编辑器桥接

1. `app_menu.rs` 对格式/段落项 `emit(menu-action, "<id>")` 到聚焦便签窗口
2. `LiveMarkdownEditor.vue`（或薄封装 composable）监听 `menu-action`，映射到 `EditorView.dispatch` 执行对应命令
3. 执行前确保编辑器进入编辑态（`setMarkdownEditMode`）

### R5 — 文案

菜单中文标签写入 Rust（与托盘一致）或抽 `ui_zh.rs`；`ui-zh.ts` 补充菜单 key 备前端复用。

## Acceptance Criteria

- [ ] 顶部菜单出现 **格式**、**段落**，各项带正确快捷键提示（macOS）
- [ ] 选中文本后通过菜单/快捷键可切换加粗、斜体、行内代码、删除线
- [ ] ⌘K 对选区插入 `[text](url)` 模板
- [ ] ⌘1–⌘6 / ⌘0 正确切换标题与普通段落
- [ ] 引用、三种列表、代码块、水平线可通过菜单与快捷键插入
- [ ] `taskLists: false` 时任务列表菜单项禁用或变为无序列表
- [ ] 菜单命令仅作用于当前聚焦便签窗口的编辑器
- [ ] `pnpm run type-check` 与 `cargo check` 通过

## Definition of Done

* 满足 Acceptance Criteria
* 更新 `.trellis/spec/frontend/live-markdown-editor.md`（菜单命令与 keymap 约定）
* 手动验证：空选区/有选区、行首已有语法、嵌套列表行、设置开关 taskLists

## Technical Approach

**推荐：编辑器命令集中 + 菜单事件桥接**（与现有 `close-note` / `toggle-pin` 模式一致）

```
app_menu.rs (格式/段落 MenuItem + accelerator)
    → emit menu-action { id }
        → LiveMarkdownEditor listen
            → markdownCommands[id](view)
                → CodeMirror Transaction
```

| 步骤 | 说明 |
|------|------|
| 1 | 实现 `markdown-commands.ts` + 单元测试（纯文本变换逻辑） |
| 2 | 注册 CodeMirror keymap；暴露 `runMarkdownCommand(view, id)` |
| 3 | `LiveMarkdownEditor` 监听 `menu-action` 并 dispatch |
| 4 | 扩展 `app_menu.rs` 子菜单与 id 映射 |
| 5 | 补充 `ui-zh` / spec 文档 |

**行首语法切换**：参考 CodeMirror `@codemirror/commands` 的 `toggleMark` 模式，自研基于行的 `toggleLinePrefix` / `setHeading` 工具，解析当前行 lezer 节点或正则行首。

## Decision (ADR-lite)

**Context**：Typora 能力远超便签 MVP；需在 live-preview 单插件约束下快速交付写作增强。

**Decision**：

* MVP 只做 **纯 Markdown 文本变换**（无对话框、无 WYSIWYG 工具栏）
* 超链接 MVP 用占位 URL，图像插入放到 Phase 2
* 快捷键由 CodeMirror 处理编辑命令；Rust 菜单 accelerator 触发同一 id（避免双份逻辑）

**Consequences**：体验略逊于 Typora 弹窗式插入，但实现面小、与源码编辑模型一致；后续可加「插入链接/图片」对话框子任务。

## Out of Scope

* 下划线、数学公式、HTML 注释、脚注、TOC、YAML front matter
* 表格编辑与子菜单
* 警告框 / Callout、链接操作子菜单
* 主题菜单（已有 `visual-theme` spec，独立任务）
* 只读导出 HTML 的格式改版
* Windows/Linux 快捷键文案差异的完整本地化审计（跟随 `CmdOrCtrl` 即可）

## Phase 2（后续任务，不在本 PR 实现）

* 图像：插入 `![描述](url)` 模板 + 可选文件选择
* 删除线 GFM 预览装饰（若 live-preview 未渲染 `~~`）
* 链接编辑对话框（⌘K 增强）
* 键盘切换任务状态（⌘Enter）

## Technical Notes

### 关键文件

| 文件 | 角色 |
|------|------|
| `src/lib/codemirror/markdown-commands.ts` | **新建** — 命令实现 |
| `src/lib/codemirror/extensions.ts` | 注册 keymap |
| `src/components/sticky/LiveMarkdownEditor.vue` | 监听 menu-action |
| `src-tauri/src/app_menu.rs` | 格式/段落子菜单 |
| `src/constants/ui-zh.ts` | 菜单文案（可选同步） |

### 已有模式参考

* `NoteSticky.vue` — `menu-action` 监听（close-note、toggle-pin）
* `app_menu.rs` — `MenuItemBuilder` + accelerator + `emit_to_focused_window`

### GFM 删除线

`@lezer/markdown` GFM 扩展可能需额外启用 `strikethrough`；实现阶段确认 `markdown({ extensions })` 配置，否则 `~~` 仅作纯文本。

## Research References

* （实现前阅读）`.trellis/spec/frontend/live-markdown-editor.md`
* （实现前阅读）`.trellis/spec/frontend/localization.md`
* Typora 截图（用户提供的格式/段落菜单）— 本 PRD 对照表
