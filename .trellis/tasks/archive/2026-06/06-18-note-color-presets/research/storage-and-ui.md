# Research: 便签颜色存储与 UI 模式

## 现有存储

- `window-state.json` → `WindowStateFile.windows: HashMap<noteId, WindowGeometry>`
- `WindowGeometry` 已有：`x, y, width, height, alwaysOnTop`（`#[serde(default)]` on `always_on_top`）
- 前端 `saveWindowGeometry(noteId, geometry)` → `save_window_geometry` command
- Pin 切换时 `useWindowPin.persistPin` 读取完整 geometry 再保存

## 推荐：扩展 WindowGeometry

**Pros**

- 与置顶、位置同属「每便签窗口偏好」
- 单文件、单 command，无需新 Tauri API
- `serde(default)` + `Option` 向后兼容

**Cons**

- 多处调用 `saveWindowGeometry` 必须 merge `color`，避免覆盖

**Mitigation**: `useNoteColor` 提供 `mergeGeometry(geo)` helper；或 `readWindowGeometry` 从已加载的 color ref 合并。

## UI 模式（同类工具）

- macOS Stickies / 常见便签 app：标题栏或工具栏色块
- Notion / Google Keep：卡片上颜色点

本项目为 frameless 自定义标题栏 → **标题栏色块按钮 + popover** 最一致。

## 六种预设色（建议）

| id | 名称 | bg | chrome |
|----|------|-----|--------|
| yellow | 黄（默认） | #fff9c4 | #fff59d |
| pink | 粉 | #fce4ec | #f8bbd0 |
| green | 绿 | #e8f5e9 | #c8e6c9 |
| blue | 蓝 | #e3f2fd | #bbdefb |
| purple | 紫 | #f3e5f5 | #e1bee7 |
| orange | 橙 | #fff3e0 | #ffe0b2 |

pin active 可用各色系深一档（如 yellow `#f9a825`）。

## CSS 应用方式

在 `NoteSticky` 根元素设置 inline style 或 `data-color="pink"` + scoped CSS 覆盖 `--sticky-*`，避免污染全局 `html/body`（设置窗口共用 `index.html`）。
