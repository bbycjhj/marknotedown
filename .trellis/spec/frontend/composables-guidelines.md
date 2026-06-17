# Composables Guidelines

> Vue composables (`use*`) — shared reactive logic.

*(Replaces generic "hooks" guidance; Vue uses composables, not React hooks.)*

---

## Overview

Composables encapsulate stateful logic used by multiple components. They call Tauri wrappers and markdown helpers; components call composables.

Each **note window** mounts its own composable instances — no global note list composable in MVP (P4).

---

## Naming

- File: `useNoteWindow.ts`, `useLiveMarkdownPreview.ts`
- Export: `export function useNoteWindow(noteId: string) { ... }`
- One primary concern per composable

---

## Pattern

```typescript
// src/composables/useNoteWindow.ts
import { ref, onBeforeUnmount } from 'vue'
import { readNote, saveNote } from '@/lib/tauri/notes'
import { useDebounceFn } from '@vueuse/core' // or src/lib/debounce.ts

export function useNoteWindow(noteId: string) {
  const content = ref('')
  const loading = ref(false)
  const error = ref<string | null>(null)

  async function load() {
    loading.value = true
    error.value = null
    try {
      const note = await readNote(noteId)
      content.value = note.content
    } catch (e) {
      error.value = '无法加载便签' // map via ui-zh.ts in real code
      throw e
    } finally {
      loading.value = false
    }
  }

  const debouncedSave = useDebounceFn(async (body: string) => {
    await saveNote({ id: noteId, content: body })
  }, 400)

  function onContentInput(body: string) {
    content.value = body
    debouncedSave(body)
  }

  onBeforeUnmount(async () => {
    debouncedSave.cancel?.()
    // flush if dirty — see timing.md
  })

  return { content, loading, error, load, onContentInput }
}
```

---

## Responsibilities

| Composable | Owns |
|------------|------|
| `useNoteWindow` | Load/save note content; **400ms** save debounce (T9) |
| `useWindowPin` | Pin toggle, `setAlwaysOnTop`, sync with persisted state |
| `useWindowGeometry` | Move/resize → `save_window_state` (~300ms) |
| `useLiveMarkdownPreview` | Render HTML; **80ms** debounce (separate from save) |
| `useNoteTitle` | Derived title + debounced `setTitle` |
| `useAppSettings` | Load/save `settings.json`; used in Settings window (T6) |

---

## Rules

- Composables may call other composables sparingly — avoid deep chains
- Return refs/readonly refs and methods; don't return huge opaque objects
- Auto-save: debounce **`400ms`** in `useNoteWindow` (T9) — not per keystroke IPC
- Preview: debounce **`80ms`** in `useLiveMarkdownPreview` — independent timer
- Cleanup: `onUnmounted` / `onBeforeUnmount` for timers; flush save on window close

---

## Anti-Patterns

- `useNotes` list composable in note window UI — no list view in MVP (P4)
- Composable that imports Vue components
- Duplicating `invoke` logic already in `lib/tauri/`
- Global singleton state hidden inside composable without Pinia when multiple roots need it

---

## Related

- [State Management](./state-management.md)
- [Timing](./timing.md)
- [Tauri Commands](../backend/tauri-commands.md)
