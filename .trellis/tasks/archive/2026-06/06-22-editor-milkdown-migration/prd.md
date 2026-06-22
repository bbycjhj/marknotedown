# 编辑器迁移至 Milkdown（替换自研 live preview）

## Goal

MarkNoteDown 当前使用 **CodeMirror 6 + 手写 `live-preview.ts` Decoration** 实现 Typora 式单栏预览，维护成本高、bug 面大（菜单命令、代码块、选区、渲染等反复出问题）。

本任务将编辑器替换为 **Milkdown Crepe**（ProseMirror 系成熟 WYSIWYG Markdown 框架），以库内置的编辑/渲染/命令替代自研层，**磁盘格式仍为纯 Markdown 文本**，与现有 `notes` 存储兼容。

## 背景与动机

| 现状 | 问题 |
|------|------|
| Lezer 解析（成熟）+ 手写 Decoration/命令/Enter 逻辑 | 等于自研「迷你 Typora」，边界情况无穷 |
| `markdown-it` 已从 bundle 移除 | 无成熟 HTML 渲染后备；spec 与实现脱节 |
| 菜单 `fmt_*` / `para_*` → `runMarkdownCommand` | 焦点/选区/双触发等应用层补丁越来越多 |

**原则**：渲染与编辑语义尽量交给成熟库；应用只负责便签壳（窗口、保存、菜单桥接、主题）。

## Decision (ADR-lite)

**Context**：用户反馈 bug 过多、维护困难；希望尽量使用成熟工具。

**Decision**：采用 **Milkdown Crepe + `@milkdown/vue`** 作为唯一编辑表面；删除自研 CM live-preview 栈。

**Consequences**：
- 优点：列表/引用/代码块/快捷键由 ProseMirror 生态处理；减少 `live-preview.ts` 等 ~10 个文件
- 代价：包体积需实测；Crepe 视觉与当前便签黄主题需适配；Vue 卸载生命周期需按官方示例处理（已知 unmount 坑）
- 风险：任务列表、GFM 扩展需验证 Crepe/插件是否覆盖；若不覆盖需明确降级或加插件

**Alternatives rejected**：
- 继续修补 CM Decoration — 债会继续增长
- CM 源码 + markdown-it 双栏 — 失去单栏 WYSIWYG，不符合产品方向
- TipTap — 可行但集成与 Markdown 往返需更多组装；Milkdown 以 Markdown 为一等公民更贴本项目

## Requirements

### R1 — Spike / POC（Phase 1）

1. 新增依赖：`@milkdown/vue`、`@milkdown/crepe`（及 `@milkdown/kit` 若 Crepe 需要）
2. 新建 `MilkdownEditor.vue`（或等价），参考 [Milkdown vue-crepe example](https://github.com/Milkdown/examples/tree/main/vue-crepe)
3. POC 能力：
   - 从 props 加载 Markdown 字符串，变更时 `emit('input')`
   - 暴露 `getContent(): string`（与 `LiveMarkdownEditor` 契约一致，供 `useNoteWindow` 使用）
   - 在便签窗口内可输入中文、换行、基本格式
4. Spike 验收文档写入 `research/milkdown-spike.md`（体积、卸载、任务列表、代码块表现）

### R2 — 替换编辑器（Phase 2）

1. `NoteSticky.vue` 用 `MilkdownEditor` 替换 `LiveMarkdownEditor`
2. 保持现有数据流不变：
   - `useNoteWindow` / `flushSave` / debounce 400ms
   - `useNoteTitle` 仍从 `getContent()` 派生标题
3. 删除（或移至 `_archive` 后删除）自研 CM 层：
   - `src/lib/codemirror/live-preview.ts`
   - `markdown-commands.ts`、`markdown-line.ts`、`markdown-enter.ts`
   - `editor-menu-context.ts`、`edit-mode.ts`（若不再需要）
   - 相关 `*.test.ts`
4. 从 `package.json` 移除未使用的 `@codemirror/*`、`codemirror`、`@lezer/*`（保留前确认无引用）
5. 更新 `vite.config.ts` manualChunks（移除 codemirror chunk 或改为 milkdown 拆包）

### R3 — 应用菜单桥接（Phase 2）

1. 顶部菜单 `fmt_*` / `para_*` 仍由 Rust `app_menu.rs` 发出 `menu-action`
2. 前端将 `menu-action` 映射为 **Milkdown / Crepe 命令**（非 `runMarkdownCommand`）
3. 保持 `listenWindowMenuAction` 窗口隔离；选区由 ProseMirror 在菜单点击时处理（验证 macOS 菜单焦点行为，必要时保留轻量 focus 恢复）
4. 菜单 id 与 Rust 侧保持同步（可保留 `RUST_MARKDOWN_MENU_IDS` 常量或迁到共享配置）

### R4 — 设置与功能对齐（Phase 2–3）

| 现有设置/功能 | 迁移要求 |
|---------------|----------|
| `markdown.taskLists` | 验证 Crepe/GFM 任务列表；设置变更时重建或切换插件 |
| `markdown.typographer` | Phase 2 可暂不实现编辑器内 typographer；记录为 Out of Scope 或 Phase 3 |
| 源码模式 Cmd+/ | 评估 Crepe 是否内置；若无，Phase 3 用 Milkdown 官方 Dual（Crepe + CM）或暂移除 |
| 占位符 | Crepe 配置或 CSS |
| 便签黄主题 | 覆盖 Crepe CSS 变量 / 自定义 theme，与 `sticky-theme.css` 协调 |

### R5 — 测试与质量（Phase 2–3）

1. 删除/重写 CM 单元测试；新增少量集成测试：
   - `getContent()` 往返 Markdown
   - `dispatchMarkdownMenuAction` 映射（若保留该 API）
2. `pnpm run build`、`pnpm test`、`cargo check` 通过
3. 手动测试清单（见 Acceptance Criteria）

### R6 — 文档与 Spec（Phase 3）

1. 更新 `.trellis/spec/frontend/markdown-rendering.md`、`live-markdown-editor.md`
2. 更新 `project-overview.md`（不再声称 markdown-it 为运行时渲染）
3. 可选：加回 `markdown-it` **仅用于未来导出/打印**（本任务可不实现导出，仅在 spec 注明预留）

## Acceptance Criteria

### Phase 1（Spike）

- [ ] `MilkdownEditor.vue` 在 `pnpm tauri dev` 便签窗口可加载、编辑、获取 Markdown
- [ ] `research/milkdown-spike.md` 记录：bundle 体积对比、任务列表、代码块、卸载是否报错

### Phase 2（替换）

- [ ] 自研 `live-preview.ts` 及关联 CM 命令文件已移除
- [ ] 便签：加粗/斜体/链接/列表/引用/代码块/分割线 — **菜单点击与快捷键**均可用且**不重复插入**
- [ ] 保存/重开便签内容一致（纯 `.md` 文本）
- [ ] 任务列表（设置开启时）可显示并可点击切换（或 PRD 明确降级并用户确认）
- [ ] 窗口拖拽、置顶、关闭、标题派生行为不变
- [ ] `pnpm test` / `pnpm run build` 通过

### Phase 3（收尾）

- [ ] Spec 文档与实现一致
- [ ] 主题与便签 UI 无明显违和（不要求像素级 Typora）

## Definition of Done

- Phase 2 Acceptance Criteria 全部满足
- 无对已删除 CM 模块的残留 import
- Journal / 任务归档由 `/finish-work` 处理

## Out of Scope

- 导出 PDF/HTML（可后续用 markdown-it）
- 数学公式、脚注、表格编辑
- 代码块行号（除非 Crepe 自带且零配置可用）
- 多栏编辑、协同编辑
- 完整 typographer 排版（引号弯折等）在编辑器内重现

## Technical Notes

### 建议包结构（目标态）

```
src/
├── components/sticky/
│   ├── MilkdownEditor.vue      # 新
│   └── NoteSticky.vue          # 改用 MilkdownEditor
├── lib/
│   ├── milkdown/
│   │   ├── setup.ts            # Crepe 配置、主题、插件
│   │   └── menu-commands.ts    # menu-action id → Milkdown action
│   └── menu-action.ts          # 保留窗口级 listen，改 dispatch 实现
```

### 待删除（Phase 2 确认后）

```
src/lib/codemirror/   # 整目录（除迁移期临时保留）
```

### 参考

- [Milkdown Vue 文档](https://milkdown.dev/docs/guide/using-vue)
- [vue-crepe example](https://github.com/Milkdown/examples/tree/main/vue-crepe)
- [Crepe unmount 注意](https://stackoverflow.com/questions/79650917/milkdown-crepe-editor-integration-throws-on-unmount-in-vue-3) — 按官方生命周期销毁

### 现有契约（须保持）

```typescript
// NoteSticky 依赖
editorRef.value?.getContent()  // string
@input                         // 触发 debounced save
```

## Implementation Plan

| Phase | 内容 | 产出 |
|-------|------|------|
| **1. Spike** | 安装 Milkdown、POC 组件、并行挂载对比 | `MilkdownEditor.vue`、`research/milkdown-spike.md` |
| **2a. 切换** | NoteSticky 切到 Milkdown、删 CM 栈 | 主路径可发布 |
| **2b. 菜单** | menu-action → Milkdown 命令 | 顶部菜单可用 |
| **3. 主题/设置** | 黄便签主题、taskLists 设置 | 视觉与设置对齐 |
| **3. Spec** | 更新 `.trellis/spec` | 文档一致 |

建议 **2a 与 2b 同一 PR**，避免过渡期双编辑器并存过久。

## Open Questions（Spike 时解答）

1. Crepe 默认是否包含 GFM 任务列表？`settings.taskLists` 如何热切换？
2. 生产 bundle 体积相对当前 `codemirror` + `language-data` chunk 的变化？
3. 源码模式是否保留？若保留，用 Crepe only 还是 Dual 模式？
4. macOS 菜单点击 + ProseMirror 选区是否仍需 `editor-menu-context` 类补丁？
