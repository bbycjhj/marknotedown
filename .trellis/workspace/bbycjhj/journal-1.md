# Journal - bbycjhj (Part 1)

> AI development session journal
> Started: 2026-06-17

---



## Session 1: CodeMirror 6 方案 A 重构完成

**Date**: 2026-06-17
**Task**: CodeMirror 6 方案 A 重构完成
**Branch**: `dev`

### Summary

减法重构 CM6 live preview：单一 decoration 插件、嵌套列表与有序列表重编号、Tab 4 空格、修复窗口几何 inner 逻辑像素保存。质量检查通过，任务已归档。

### Main Changes

(Add details)

### Git Commits

| Hash | Message |
|------|---------|
| `71b4dee` | (see git log) |
| `ab3c240` | (see git log) |

### Testing

- [OK] (Add test results)

### Status

[OK] **Completed**

### Next Steps

- None - task complete


## Session 2: 关闭便签时确认并删除文档

**Date**: 2026-06-17
**Task**: 关闭便签时确认并删除文档
**Branch**: `dev`

### Summary

关窗即删便签：应用内确认框、app_exiting 区分退出、Cmd+W 快捷键拦截；type-check/cargo check 通过

### Main Changes

(Add details)

### Git Commits

| Hash | Message |
|------|---------|
| `f8d22ea` | (see git log) |

### Testing

- [OK] (Add test results)

### Status

[OK] **Completed**

### Next Steps

- None - task complete


## Session 3: GFM 任务列表勾选框 live preview

**Date**: 2026-06-18
**Task**: GFM 任务列表勾选框 live preview
**Branch**: `dev`

### Summary

在 live-preview 单插件内实现 GFM 任务列表 checkbox 渲染与点击切换；修复 TaskMarker AST 查找路径（ListItem→Task→TaskMarker）；删除遗留 task-widgets.ts；新增 markdownTaskListsFacet。

### Main Changes

(Add details)

### Git Commits

| Hash | Message |
|------|---------|
| `7a5acd7` | (see git log) |
| `f305d61` | (see git log) |
| `548510b` | (see git log) |

### Testing

- [OK] (Add test results)

### Status

[OK] **Completed**

### Next Steps

- None - task complete


## Session 4: Typora format menus and drawSelection cursor fix

**Date**: 2026-06-18
**Task**: Typora format menus and drawSelection cursor fix
**Branch**: `dev`

### Summary

Added native format/paragraph menus with window-scoped menu-action dispatch, markdown command keymap, Vitest coverage (53 tests), and drawSelection to fix WebKit ghost caret after undo/redo.

### Main Changes

(Add details)

### Git Commits

| Hash | Message |
|------|---------|
| `6e6aa97` | (see git log) |

### Testing

- [OK] (Add test results)

### Status

[OK] **Completed**

### Next Steps

- None - task complete


## Session 5: 便签六种预设颜色切换

**Date**: 2026-06-18
**Task**: 便签六种预设颜色切换
**Branch**: `dev`

### Summary

标题栏色块选择器切换六种便签颜色；颜色持久化到 window-state.json 的 WindowGeometry.color；新增 get_window_geometry 命令与 useNoteColor composable。

### Main Changes

(Add details)

### Git Commits

| Hash | Message |
|------|---------|
| `c49569c` | (see git log) |

### Testing

- [OK] (Add test results)

### Status

[OK] **Completed**

### Next Steps

- None - task complete


## Session 6: 内存与 CPU 性能优化

**Date**: 2026-06-18
**Task**: 内存与 CPU 性能优化
**Branch**: `dev`

### Summary

完成 P0–P2 性能优化：CM 编辑同步解耦、live preview 视口/行级重建、标题流式派生+300ms debounce、Rust window-state 内存缓存、history 深度限制、Settings 懒加载与 CodeMirror 拆包、移除未用 markdown-it。68 tests / build / cargo check 通过。

### Main Changes

(Add details)

### Git Commits

| Hash | Message |
|------|---------|
| `f9a4808` | (see git log) |
| `6a74837` | (see git log) |
| `c39193d` | (see git log) |
| `03462ac` | (see git log) |
| `b697af1` | (see git log) |

### Testing

- [OK] (Add test results)

### Status

[OK] **Completed**

### Next Steps

- None - task complete


## Session 7: Milkdown 编辑器迁移与右键菜单

**Date**: 2026-06-22
**Task**: Milkdown 编辑器迁移与右键菜单
**Branch**: `dev`

### Summary

将便签编辑器从自研 CM live preview 迁移至 Milkdown Crepe，完成菜单桥接、主题色适配、标题派生、滚动与 Cmd+W 修复；release 构建禁用 WebView 默认右键菜单；更新前端 spec 并归档两项任务。

### Main Changes

(Add details)

### Git Commits

| Hash | Message |
|------|---------|
| `35e072a` | (see git log) |
| `494beff` | (see git log) |

### Testing

- [OK] (Add test results)

### Status

[OK] **Completed**

### Next Steps

- None - task complete


## Session 8: 列表 marker 对齐治理

**Date**: 2026-06-25
**Task**: 列表 marker 对齐治理
**Branch**: `dev`

### Summary

完成可配置排版系统后的列表对齐治理：将 marker 间距/缩进/偏移收敛为 token 化 CSS 变量，并通过 type-check 与测试验证。

### Main Changes

(Add details)

### Git Commits

| Hash | Message |
|------|---------|
| `79338e1` | (see git log) |
| `2984a71` | (see git log) |

### Testing

- [OK] (Add test results)

### Status

[OK] **Completed**

### Next Steps

- None - task complete


## Session 9: Browser MCP 浏览器预览调试工作流

**Date**: 2026-06-26
**Task**: Browser MCP 浏览器预览调试工作流
**Branch**: `dev`

### Summary

固化前端 Browser MCP 视觉验证规范：新增 pnpm dev 预览宿主与 editor-typography 样本页，更新 Cursor rule 与 Trellis spec；Browser MCP 验证通过。

### Main Changes

(Add details)

### Git Commits

| Hash | Message |
|------|---------|
| `8b94659` | (see git log) |
| `d01c023` | (see git log) |
| `e9a0d43` | (see git log) |

### Testing

- [OK] (Add test results)

### Status

[OK] **Completed**

### Next Steps

- None - task complete
