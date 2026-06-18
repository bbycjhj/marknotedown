import { onMounted, onBeforeUnmount } from 'vue'
import { getCurrentWindow } from '@tauri-apps/api/window'
import type { UnlistenFn } from '@tauri-apps/api/event'
import { saveWindowGeometry } from '@/lib/tauri/windows'
import { mergeNoteColorIntoGeometry } from '@/lib/window-geometry-persist'
import { readWindowGeometry } from '@/lib/window-geometry'
import { debounce } from '@/lib/debounce'

export function useWindowGeometry(noteId: string, pinned: { value: boolean }) {
  const debouncedSave = debounce(async () => {
    try {
      const win = getCurrentWindow()
      const geometry = mergeNoteColorIntoGeometry(
        noteId,
        await readWindowGeometry(win, pinned.value),
      )
      await saveWindowGeometry(noteId, geometry)
    } catch {
      // best-effort
    }
  }, 300)

  let unlistenMove: UnlistenFn | null = null
  let unlistenResize: UnlistenFn | null = null

  onMounted(async () => {
    const win = getCurrentWindow()
    unlistenMove = await win.onMoved(() => debouncedSave())
    unlistenResize = await win.onResized(() => debouncedSave())
  })

  onBeforeUnmount(() => {
    debouncedSave.flush()
    unlistenMove?.()
    unlistenResize?.()
  })
}
