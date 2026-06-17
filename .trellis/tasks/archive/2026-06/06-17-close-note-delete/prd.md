# 关闭便签时确认并删除文档

## Goal

将 MarkNoteDown 的便签生命周期与「物理便签」对齐：**用户主动关闭便签窗口时删除磁盘上的 `.md` 文件**，避免关窗后文档残留且无法重新打开。非空便签关闭前需确认；空便签可直接关闭并删除。

## Background

当前行为（MVP）：

- 关闭窗口 → 仅 `mark_closed`，`notes/{uuid}.md` **保留**
- 无便签管理器 → 关掉的便签无法在应用内 reopen
- 底部「删除便签」为独立入口

用户反馈：作为便签定位，关窗即删更合理；非空内容需防误删确认。

## Requirements

### 1. 关闭窗口 = 删除文档（用户主动）

- [x] 用户点击标题栏 **×** 或触发等价「关闭便签」流程时：
  1. `flushSave()`（确保判断「是否非空」基于最新内容）
  2. 若 `content.trim()` **非空** → `window.confirm` 确认
  3. 用户确认（或内容为空跳过确认）→ 调用 `delete_note` → 更新 `window-state` → `destroy` 窗口
  4. 用户取消确认 → **不关闭**窗口
- [x] 空便签（仅空白/换行）关闭时**不弹确认**，直接删除并关窗

### 2. 与应用退出的区分

- [x] **托盘「退出」或系统级退出**时：
  - 对所有仍打开的便签窗口：`flushSave` 后正常关窗
  - **不**弹出关闭确认
  - **不**删除 `.md` 文件（保留以便下次启动 `restore_windows`）
- [1. 的实现不得让退出时对每个窗口弹出 N 次 confirm

> 设计意图：× = 扔掉这张便签；退出应用 = 收工，明天打开的便签还在。

### 3. UI 精简

- [x] 移除窗口底部独立的「删除便签」按钮（关闭即删除，避免双入口）
- [x] 在 `src/constants/ui-zh.ts` 增加关闭确认文案，例如：
  - `note.closeConfirm`: 「关闭并删除这条便签吗？此操作无法撤销。」
- [x] 复用或移除原有 `deleteConfirm` 等冗余 key（保持单一文案来源）

### 4. 后端 / 状态

- [x] 关闭并删除时：`delete_note` 已含 `window_state::remove_note`（现有逻辑），确认 `mark_closed` 与删除顺序无重复/竞态
- [x] 删除后 `open_note_ids` 与 `windows` geometry 中不再包含该 id

### 5. Spec 更新

- [x] 更新 `.trellis/spec/backend/window-management.md` 中「Close note window」与 P4 Discovery 相关段落，反映新语义

## Acceptance Criteria

- [x] 写入内容的便签：点 × → 出现确认；取消 → 窗口仍在、文件仍在
- [x] 确认关闭 → 窗口消失，`notes/{id}.md` 不存在
- [x] 空便签：点 × → 无确认，直接关窗并删文件
- [x] 托盘退出：不弹确认；重启后仍打开的便签可恢复
- [x] 底部「删除便签」按钮已移除
- [x] `pnpm run type-check` 通过；手动 smoke `pnpm run tauri dev`

## Out of Scope

- 回收站 / 撤销删除
- 设置项「关闭时是否删除」（默认行为即删除）
- 便签管理器 / 重新打开已关闭便签
- 修改存储根路径

## Technical Notes

### 主要改动文件（预估）

| 文件 | 变更 |
|------|------|
| `src/components/sticky/NoteSticky.vue` | `handleClose` 分支：确认 + delete；区分 quit |
| `src/constants/ui-zh.ts` | 关闭确认文案 |
| `src-tauri/src/lib.rs` 或 tray quit | 退出前设置 global/app flag，供前端识别 |
| `.trellis/spec/backend/window-management.md` | 文档同步 |

### 退出 vs 关窗实现思路（供 implement 阶段选用）

**方案 A（推荐）**：Rust 在 `RunEvent::ExitRequested` / tray quit 时写入 `AppHandle` 管理的 `AtomicBool`（如 `app_exiting`）；前端 `onCloseRequested` 若检测到 exiting → 仅 flush + destroy，不 confirm/delete。

**方案 B**：退出时不走 window `CloseRequested`，Rust 直接 `save` + `close` all windows（需验证 Tauri 2 生命周期）。

### 空内容判定

```typescript
content.value.trim().length === 0
```

与标题「未命名便签」无关——有文字即非空。

## Decisions (locked)

| ID | Topic | Decision |
|----|-------|----------|
| D1 | 关窗语义 | 用户 × 关闭 = 删除 `{uuid}.md` |
| D2 | 非空确认 | `window.confirm`，取消则中止关窗 |
| D3 | 空便签 | 无确认，直接删 |
| D4 | 应用退出 | 不删文件，不 confirm，下次 restore |
| D5 | 删除入口 | 仅关闭按钮；移除底部删除按钮 |
