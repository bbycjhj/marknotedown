# 便签颜色切换（六种预设）

## Goal

用户可为每条便签选择六种预设颜色之一，用于区分不同笔记；颜色随便签持久化，重启后恢复。

## What I already know

* 当前主题通过 CSS 变量 `--sticky-bg`、`--sticky-chrome-bg`、`--sticky-pin-active` 等定义（`src/assets/sticky-theme.css`），默认经典黄色。
* 便签窗口由 `NoteSticky.vue` + `StickyTitleBar.vue` 组成；置顶状态已保存在 `window-state.json` 的 `WindowGeometry.alwaysOnTop` 中。
* 窗口几何与置顶通过 `save_window_geometry` Tauri 命令持久化；`useWindowPin` / `useWindowGeometry` composable 负责读写。
* 无 Pinia；状态用 composable + Tauri 存储（T2）。
* UI 文案使用 `UI_ZH`（简体中文）。

## Assumptions (temporary)

* 颜色属于「窗口/便签外观偏好」，与几何、置顶一并存入 `WindowGeometry`（`#[serde(default)]` 保证旧数据兼容）。
* 六种预设为经典便签色系：黄（默认）、粉、绿、蓝、紫、橙。
* 颜色切换入口：**标题栏色块按钮**（置顶按钮左侧），点击展开 6 色面板；不新增 macOS 菜单项（MVP）。

## Open Questions

* （已解决）UI：标题栏色块按钮 + 弹出面板（用户选择方案 1）

## Requirements (evolving)

* 提供 6 种预设便签颜色，默认黄色（与现有一致）。
* 用户在便签窗口内可切换当前便签颜色。
* 颜色按 `noteId` 持久化到 `window-state.json`，关闭再打开、应用重启后保持。
* 切换颜色后，便签背景、标题栏、确认对话框等使用对应色系；编辑器/CodeMirror 透明背景随父容器变色。
* 新创建的便签默认黄色。

## Acceptance Criteria (evolving)

* [x] 标题栏可见颜色切换控件，展示当前颜色
* [x] 点击后可选择 6 种预设之一，界面立即更新
* [x] 重启应用后该便签颜色保持不变（`window-state.json`）
* [x] 旧版 `window-state.json`（无 `color` 字段）仍正常加载，视为黄色
* [x] `pnpm run build` 与 type-check 通过

## Definition of Done (team quality bar)

* 前后端类型与 Rust model 字段一致（camelCase）
* 中文 UI 文案写入 `ui-zh.ts`
* Lint / typecheck 通过
* 必要时更新 visual-theme spec

## Out of Scope (explicit)

* 自定义颜色 / 取色器
* 暗色模式
* 托盘菜单或全局设置中的颜色
* 跨窗口实时同步（单窗口编辑即可）

## Technical Notes

### 数据模型

在 `WindowGeometry` 增加可选字段 `color: Option<String>`（Rust）/ `color?: StickyColorId`（TS），值为预设 id：`yellow` | `pink` | `green` | `blue` | `purple` | `orange`。

### 前端

* 新建 `src/constants/sticky-colors.ts`：预设 id → `{ bg, chromeBg, pinActive }` token 映射。
* 新建 `useNoteColor(noteId)` composable：加载/切换/持久化颜色；通过 `document.documentElement.style.setProperty` 或根元素 class 应用 CSS 变量。
* `StickyTitleBar` 增加颜色按钮 + 弹出面板（`app-region: no-drag`）。
* `saveWindowGeometry` 调用处合并 `color` 字段（`useWindowPin`、`useWindowGeometry`、`useNoteColor` 需协调，避免互相覆盖 geometry）。

### 后端

* `src-tauri/src/models/window_state.rs`：`WindowGeometry` 增加 `#[serde(default)] pub color: Option<String>`。
* `open_note_window` 持久化时保留已有 `color`。

### 关键文件

* `src/components/sticky/NoteSticky.vue`
* `src/components/sticky/StickyTitleBar.vue`
* `src/types/window.ts`
* `src-tauri/src/models/window_state.rs`

## Decision (ADR-lite) — draft

**Context**: 颜色需按便签持久化，且与窗口状态强相关。

**Decision**: 存入 `WindowGeometry.color`，前端 composable 管理，标题栏色块选择器切换。

**Consequences**: 与 geometry 保存路径耦合；切换颜色时需 read-merge-write geometry，或抽独立 command（MVP 用 merge 即可）。
