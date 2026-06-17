# Platform Targets

> Desktop platform support and development priority (P7 — locked).

---

## Decision

| Aspect | Choice |
|--------|--------|
| Supported platforms | macOS, Windows, Linux (Tauri cross-platform) |
| **MVP dev priority** | **macOS first** — develop and manually test on macOS before other OS |
| MVP acceptance | macOS must pass all acceptance criteria; Windows/Linux best-effort, fix blockers if trivial |

---

## macOS-First Implications

### Window chrome (frameless)

- Validate `data-tauri-drag-region` and pin/close hit targets on macOS first
- Traffic lights: MVP uses **fully custom chrome** (no native traffic lights) — acceptable on macOS for sticky UX
- Post-MVP polish: optional `titleBarStyle: Overlay` if needed for macOS aesthetics

### Tray

- Use macOS menu bar tray icon; test template icon (@2x) for Retina
- Tray menu:「新建便签」「退出」

### Pin / always-on-top

- Test `setAlwaysOnTop` on macOS; document behavior difference on Windows/Linux in task notes if found later

### Paths

- App data dir: `~/Library/Application Support/com.<identifier>.MarkNoteDown/` (exact id from `tauri.conf.json` at scaffold)

### Build / dev

Primary dev loop:

```bash
pnpm run tauri dev   # on macOS
```

Before release milestone: run `pnpm run tauri build` on Windows/Linux CI or manual smoke.

---

## Testing Checklist (macOS MVP)

- [ ] Frameless drag + pin + close
- [ ] Tray create note + quit (app survives closing all windows)
- [ ] Restore windows + geometry + pin state after relaunch
- [ ] Yellow theme + live markdown overlay readable on Retina
- [ ] Chinese UI strings display correctly (PingFang)

---

## Related

- [Window Management](./window-management.md)
- [Visual Theme](../frontend/visual-theme.md)
