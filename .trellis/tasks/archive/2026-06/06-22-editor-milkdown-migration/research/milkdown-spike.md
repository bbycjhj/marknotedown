# Milkdown Crepe Spike 结果

**日期**: 2026-06-22  
**任务**: `06-22-editor-milkdown-migration` Phase 1  
**状态**: POC 已接入便签窗口，待手动验证

## 实现摘要

| 项 | 内容 |
|---|---|
| 依赖 | `@milkdown/vue@7.21.2`、`@milkdown/crepe@7.21.2`、`@milkdown/kit@7.21.2` |
| 组件 | `MilkdownEditor.vue` + `MilkdownEditorSurface.vue` |
| 配置 | `src/lib/milkdown/crepe-config.ts`（关闭 Toolbar/TopBar/AI/Table 等） |
| 接入 | `NoteSticky.vue` 已切换为 `MilkdownEditor`（Spike 期间并行保留 `LiveMarkdownEditor.vue` 文件） |
| 契约 | `getContent()`、`@input`、`:content` 与旧编辑器一致 |

## 构建体积（`pnpm run build`）

| Chunk | 大小 (min) | gzip | 说明 |
|-------|-----------|------|------|
| `index-*.js` | **1092 KB** | 341 KB | 含 Milkdown + ProseMirror + KaTeX 字体引用等 |
| `codemirror-*.js` | **1667 KB** | 570 KB | **旧 CM 栈仍在**（Phase 2 删除后应消失） |
| `index-*.css` | 87 KB | 17 KB | Crepe frame 主题 + KaTeX |

**结论**：当前 Spike 为 **双栈并存**，总体积约 **2.7 MB JS**（不可接受为最终态）。Phase 2 移除 `@codemirror/*` 后预计只剩 ~1 MB 主 chunk，需再评估是否可接受或需拆包/禁用 LaTeX 资源。

KaTeX 字体文件大量出现在 `dist/assets/` — Crepe 默认 bundle 含 LaTeX 相关资源，已通过 `CrepeFeature.Latex: false` 禁用功能，但字体可能仍被打进 bundle（Phase 2 需确认 tree-shake）。

## API 与集成要点

1. **CSS 路径**：须用 `@milkdown/crepe/theme/frame.css`，不是 `theme/frame/style.css`
2. **内容变更**：`crepe.on(listener => listener.markdownUpdated(...))` 触发 `@input`
3. **读取 Markdown**：`crepe.getMarkdown()`
4. **外部同步**：`:key` 递增 remount `MilkdownEditorSurface`（加载/flush 时替换全文）
5. **Provider**：`MilkdownProvider` 包裹 `useEditor` 子树

## 功能矩阵（待手动验证 `pnpm tauri dev`）

| 功能 | 预期 | 手动 |
|------|------|------|
| 中文输入 | Crepe/PM 默认支持 | ☐ |
| 加粗/斜体/列表/引用 | 内置 WYSIWYG / 快捷键 | ☐ |
| 任务列表 `- [ ]` | Crepe ListItem 特性 | ☐ |
| 围栏代码块 | Crepe CodeMirror 特性 | ☐ |
| 空白行保留 | ProseMirror 文档模型 | ☐ |
| 保存/重开 | `getMarkdown()` 往返 | ☐ |
| 窗口关闭 flush | `useNoteWindow` 不变 | ☐ |
| 组件卸载 | 关注 unmount 报错（[已知 issue](https://stackoverflow.com/questions/79650917)） | ☐ |

## Phase 1 已知限制

- **顶部菜单** `fmt_*` / `para_*` 尚未桥接（Phase 2 R3）
- **源码模式** Cmd+/ 未实现；`sourceMode` 标题栏指示不更新
- **设置** `taskLists` / `typographer` 未接 Crepe 配置
- **主题**：使用 Crepe `frame` 主题，尚未适配便签黄背景
- **LiveMarkdownEditor.vue** 仍保留在仓库，未删除

## Phase 2 建议

1. 删除整个 `src/lib/codemirror/` 及 CM 依赖 → 去掉 1.6 MB chunk
2. 实现 `menu-action` → Milkdown 命令映射
3. `vite.config` 增加 `manualChunks` 将 `@milkdown/*` 独立拆包
4. 调查 KaTeX 字体是否可剔除（LaTeX 已 disable）
5. 便签黄主题 CSS 覆盖 Crepe 变量

## 决策建议

**继续 Phase 2**：Milkdown 集成成本低（官方 Vue 示例 ~30 行），API 满足 `getContent`/保存契约；体积在移除 CM 后需再测一次再定是否优化。

**若手动验证失败项**：记录具体场景于本文件，再评估 TipTap 或 CM + markdown-it 双栏备选。
