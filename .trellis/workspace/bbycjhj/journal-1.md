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
