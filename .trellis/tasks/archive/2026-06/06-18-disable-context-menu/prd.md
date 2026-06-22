# 禁用 release 右键菜单，开发保留 Inspect

## Goal

MarkNoteDown 使用 Tauri 2 + WKWebView，窗口内右键会弹出 **WebKit / macOS 系统默认上下文菜单**（剪切、拼写检查、Inspect Element 等）。该菜单并非应用自定义，与顶部 `app_menu.rs` 菜单栏是两套东西。

本任务在 **release 构建** 中完全禁用 WebView 默认右键菜单，使便签应用更干净、专业；在 **开发模式**（`pnpm tauri dev`）保留默认菜单，方便使用 **Inspect Element** 调试。

## What I already know

* 项目未实现任何 `contextmenu` 处理；右键菜单来自 WKWebView 默认行为
* 顶部菜单栏在 `src-tauri/src/app_menu.rs` 已提供编辑操作（剪切/拷贝/粘贴/全选）及格式/段落命令
* 入口：`src/main.ts` → `App.vue`；适合在应用启动时注册全局监听
* Tauri 2 / macOS 无「配置项一键关闭右键菜单」；社区惯例为前端监听 `contextmenu` 并 `preventDefault()`
* Vite 提供 `import.meta.env.DEV` / `import.meta.env.PROD` 区分开发与生产构建
* Windows/Linux 亦可通过同一 JS 方案统一处理（跨平台一致）

## Requirements

### R1 — Release 禁用默认右键菜单

1. 在 **production 构建**（`import.meta.env.PROD`）下，全局拦截 `contextmenu` 事件并 `preventDefault()`，阻止 WKWebView 弹出系统默认菜单
2. 使用 `{ capture: true }` 在捕获阶段拦截，确保在子元素（含 CodeMirror 编辑区）之前生效
3. 覆盖所有窗口类型：便签窗口、设置窗口

### R2 — 开发模式保留默认菜单

1. 在 **development 构建**（`import.meta.env.DEV`）下，**不**注册禁用逻辑，保留完整默认右键菜单（含 Inspect Element）
2. 不引入 Rust 侧 dev/prod 分支，除非 JS 方案在 macOS 上验证无效

### R3 — 实现位置与可维护性

1. 逻辑集中在单一模块（如 `src/lib/context-menu.ts` 或 composable），由 `main.ts` 在 `createApp` 之前或 `App.vue` `onMounted` 时调用
2. 不破坏现有剪切/拷贝/粘贴：用户仍通过顶部菜单栏与快捷键（⌘C/⌘V 等）操作
3. 变更范围尽量小，不新增依赖

## Acceptance Criteria

* [ ] `pnpm tauri dev` 下在便签编辑区与空白区域右键，仍出现系统默认菜单，且包含 **Inspect Element**
* [ ] `pnpm build` + release 应用（或 `pnpm tauri build` 产物）下右键，**不出现**任何 WebView 默认菜单（剪切、拼写、Inspect 等均不可见）
* [ ] Release 下 ⌘C / ⌘V / ⌘X / ⌘A 及顶部「编辑」菜单仍正常工作
* [ ] `pnpm run build` 与 type-check 通过

## Definition of Done

* 实现符合 R1–R3
* `pnpm run build` 成功
* 手动验证 dev / release 两种模式右键行为
* 若形成可复用约定，在 `.trellis/spec/frontend/` 补充简短说明（可选，仅当实现非显而易见时）

## Technical Approach

**推荐：前端按构建模式分支（Approach A）**

```ts
// src/lib/context-menu.ts（示意）
export function setupContextMenuPolicy() {
  if (!import.meta.env.PROD) return

  document.addEventListener(
    'contextmenu',
    (event) => {
      event.preventDefault()
    },
    { capture: true },
  )
}
```

在 `src/main.ts` 中、`createApp` 之前调用 `setupContextMenuPolicy()`。

| 方面 | 说明 |
|------|------|
| 为何不用 Rust | Tauri 2 macOS 需 `with_webview` 或 `initialization_script`；JS 方案更简单，且 Vite 已区分 dev/prod |
| 为何不自定义菜单 | 用户明确要求 release 全部禁用，非替换为自定义菜单 |
| CodeMirror | 编辑器无内置右键菜单；全局拦截不影响编辑能力 |

**备选（不采用，除非 A 失败）**：Rust `WebviewWindowBuilder::initialization_script` 仅在 release 注入 `preventDefault` 脚本。

## Decision (ADR-lite)

**Context**：WKWebView 默认右键菜单不适合便签产品的 release 体验，但开发调试需要 Inspect Element。

**Decision**：使用 Vite `import.meta.env.PROD` 在 `main.ts` 入口注册全局 `contextmenu` 捕获监听并 `preventDefault()`；DEV 不注册。

**Consequences**：
- 优点：实现简单、跨平台一致、零 Rust 改动
- 风险：极少数 macOS WebKit 版本可能对 `preventDefault` 行为有差异，需真机验证
- 未来：若需「编辑区保留剪切/粘贴、空白区禁用」，可改为按 `event.target` 细分，本任务不做

## Out of Scope

* 自定义右键菜单（如仅显示剪切/粘贴）
* 按区域差异化（仅编辑区 / 仅非编辑区）
* 禁用顶部菜单栏或系统菜单
* Rust 原生 `willOpenMenu` 逐项删减菜单项
* 禁用文本选择（`selectstart`）

## Technical Notes

* 相关文件：`src/main.ts`、`src/App.vue`、`src-tauri/src/windows.rs`（窗口创建，本任务预计不改）
* 菜单栏：`src-tauri/src/app_menu.rs`（保持不变）
* 参考：[tauri discussion #11808](https://github.com/tauri-apps/tauri/discussions/11808)、[wry #30](https://github.com/tauri-apps/wry/issues/30)

## Implementation Plan

1. 新增 `src/lib/context-menu.ts`（或等价模块）+ 单元测试（可选，逻辑极简可省略）
2. 在 `main.ts` 调用 `setupContextMenuPolicy()`
3. 手动验证：`pnpm tauri dev` vs `pnpm tauri build` 产物
