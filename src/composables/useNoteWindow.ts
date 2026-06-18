import { ref, onBeforeUnmount } from 'vue'
import { readNote, saveNote } from '@/lib/tauri/notes'
import { debounce } from '@/lib/debounce'
import { UI_ZH } from '@/constants/ui-zh'
import type { Note } from '@/types/note'

export type NoteContentReader = () => string

export function useNoteWindow(noteId: string, readEditorContent?: NoteContentReader) {
  const content = ref('')
  const loading = ref(false)
  const error = ref<string | null>(null)
  const isDirty = ref(false)

  function getBody(): string {
    return readEditorContent?.() ?? content.value
  }

  async function load() {
    loading.value = true
    error.value = null
    try {
      const note = await readNote(noteId)
      content.value = note.content
      isDirty.value = false
    } catch {
      error.value = UI_ZH.error.loadNote
    } finally {
      loading.value = false
    }
  }

  const debouncedSave = debounce(async () => {
    try {
      const body = getBody()
      const note: Note = { id: noteId, content: body }
      await saveNote(note)
      isDirty.value = false
      error.value = null
    } catch {
      error.value = UI_ZH.error.saveNote
    }
  }, 400)

  function onContentInput() {
    isDirty.value = true
    debouncedSave()
  }

  async function flushSave() {
    debouncedSave.cancel()
    if (isDirty.value) {
      const body = getBody()
      try {
        await saveNote({ id: noteId, content: body })
        content.value = body
        isDirty.value = false
      } catch {
        error.value = UI_ZH.error.saveNote
      }
    }
  }

  onBeforeUnmount(() => {
    debouncedSave.flush()
  })

  return {
    content,
    loading,
    error,
    load,
    onContentInput,
    flushSave,
  }
}
