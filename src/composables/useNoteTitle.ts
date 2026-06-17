import { computed, type Ref } from 'vue'
import { deriveTitle } from '@/lib/note-title'

export function useNoteTitle(content: Ref<string>) {
  const title = computed(() => deriveTitle(content.value))
  return { title }
}
