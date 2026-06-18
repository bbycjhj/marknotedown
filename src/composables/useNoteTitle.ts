import { ref, onBeforeUnmount } from 'vue'
import { deriveTitle } from '@/lib/note-title'
import { debounce } from '@/lib/debounce'
import { UI_ZH } from '@/constants/ui-zh'

export type NoteTitleContentReader = () => string

export function useNoteTitle(readContent: NoteTitleContentReader) {
  const title = ref<string>(UI_ZH.window.untitled)

  const debouncedUpdate = debounce(() => {
    title.value = deriveTitle(readContent())
  }, 300)

  function onContentChange() {
    debouncedUpdate()
  }

  function syncTitle() {
    debouncedUpdate.cancel()
    title.value = deriveTitle(readContent())
  }

  onBeforeUnmount(() => {
    debouncedUpdate.cancel()
  })

  return { title, onContentChange, syncTitle }
}
