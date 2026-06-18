import { computed, onMounted, ref } from 'vue'
import { getCurrentWindow } from '@tauri-apps/api/window'
import {
  DEFAULT_STICKY_COLOR_ID,
  isStickyColorId,
  stickyColorStyle,
  type StickyColorId,
} from '@/constants/sticky-colors'
import { getWindowGeometry, saveWindowGeometry } from '@/lib/tauri/windows'
import {
  getPersistedNoteColor,
  mergeNoteColorIntoGeometry,
  setPersistedNoteColor,
} from '@/lib/window-geometry-persist'
import { readWindowGeometry } from '@/lib/window-geometry'

export function useNoteColor(noteId: string) {
  const colorId = ref<StickyColorId>(DEFAULT_STICKY_COLOR_ID)

  const colorStyle = computed(() => stickyColorStyle(colorId.value))

  async function loadColor() {
    try {
      const saved = await getWindowGeometry(noteId)
      const id = isStickyColorId(saved?.color) ? saved.color : DEFAULT_STICKY_COLOR_ID
      colorId.value = id
      setPersistedNoteColor(noteId, id)
    } catch {
      colorId.value = DEFAULT_STICKY_COLOR_ID
      setPersistedNoteColor(noteId, DEFAULT_STICKY_COLOR_ID)
    }
  }

  async function persistColor(next: StickyColorId) {
    try {
      const win = getCurrentWindow()
      const alwaysOnTop = await win.isAlwaysOnTop()
      const geometry = mergeNoteColorIntoGeometry(
        noteId,
        await readWindowGeometry(win, alwaysOnTop),
      )
      await saveWindowGeometry(noteId, { ...geometry, color: next })
    } catch {
      // geometry persist is best-effort
    }
  }

  async function setColor(next: StickyColorId) {
    if (next === colorId.value) return
    colorId.value = next
    setPersistedNoteColor(noteId, next)
    await persistColor(next)
  }

  onMounted(() => {
    const cached = getPersistedNoteColor(noteId)
    if (cached) {
      colorId.value = cached
    }
    void loadColor()
  })

  return { colorId, colorStyle, setColor }
}
