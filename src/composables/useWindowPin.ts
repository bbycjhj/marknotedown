import { ref, onMounted } from 'vue'
import { getCurrentWindow } from '@tauri-apps/api/window'
import { saveWindowGeometry } from '@/lib/tauri/windows'
import { readWindowGeometry } from '@/lib/window-geometry'

export function useWindowPin(noteId: string) {
  const pinned = ref(false)

  async function loadPinState() {
    try {
      const win = getCurrentWindow()
      pinned.value = await win.isAlwaysOnTop()
    } catch {
      pinned.value = false
    }
  }

  async function togglePin() {
    const win = getCurrentWindow()
    const next = !pinned.value
    await win.setAlwaysOnTop(next)
    pinned.value = next
    await persistPin(next)
  }

  async function persistPin(alwaysOnTop: boolean) {
    try {
      const win = getCurrentWindow()
      const geometry = await readWindowGeometry(win, alwaysOnTop)
      await saveWindowGeometry(noteId, geometry)
    } catch {
      // geometry persist is best-effort
    }
  }

  onMounted(() => {
    loadPinState()
  })

  return { pinned, togglePin }
}
