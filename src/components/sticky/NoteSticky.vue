<script setup lang="ts">
import { onMounted, onBeforeUnmount, watch } from 'vue'
import { getCurrentWindow } from '@tauri-apps/api/window'
import StickyTitleBar from '@/components/sticky/StickyTitleBar.vue'
import LiveMarkdownEditor from '@/components/sticky/LiveMarkdownEditor.vue'
import { useNoteWindow } from '@/composables/useNoteWindow'
import { useNoteTitle } from '@/composables/useNoteTitle'
import { useWindowPin } from '@/composables/useWindowPin'
import { useWindowGeometry } from '@/composables/useWindowGeometry'
import { useLiveMarkdownPreview } from '@/composables/useLiveMarkdownPreview'
import { deleteNote } from '@/lib/tauri/notes'
import { noteWindowClosed } from '@/lib/tauri/windows'
import { debounce } from '@/lib/debounce'
import { UI_ZH } from '@/constants/ui-zh'

const props = defineProps<{
  noteId: string
}>()

const { content, loading, error, load, onContentInput, flushSave } = useNoteWindow(
  props.noteId,
)
const { title } = useNoteTitle(content)
const { pinned, togglePin } = useWindowPin(props.noteId)
useWindowGeometry(props.noteId, pinned)
const { html } = useLiveMarkdownPreview(content)

const debouncedSetTitle = debounce(async (t: string) => {
  try {
    await getCurrentWindow().setTitle(t)
  } catch {
    // best-effort
  }
}, 300)

watch(title, (t) => debouncedSetTitle(t), { immediate: true })

let closing = false
let unlistenClose: (() => void) | null = null

async function handleClose() {
  if (closing) return
  closing = true
  await flushSave()
  await noteWindowClosed(props.noteId)
  await getCurrentWindow().close()
}

onMounted(async () => {
  await load()
  unlistenClose = await getCurrentWindow().onCloseRequested(async (event) => {
    if (closing) return
    event.preventDefault()
    await handleClose()
  })
})

onBeforeUnmount(() => {
  unlistenClose?.()
})

async function confirmDelete() {
  const ok = window.confirm(UI_ZH.note.deleteConfirm)
  if (!ok) return
  await flushSave()
  await deleteNote(props.noteId)
}
</script>

<template>
  <div class="note-sticky">
    <StickyTitleBar
      :title="title"
      :pinned="pinned"
      @toggle-pin="togglePin"
      @close="handleClose"
    />
    <div v-if="loading" class="note-sticky__status">{{ UI_ZH.common.loading }}</div>
    <p v-else-if="error" class="note-sticky__error">{{ error }}</p>
    <LiveMarkdownEditor
      v-else
      :content="content"
      :html="html"
      @input="onContentInput"
    />
    <footer class="note-sticky__footer">
      <button type="button" class="note-sticky__delete" @click="confirmDelete">
        {{ UI_ZH.note.delete }}
      </button>
    </footer>
  </div>
</template>

<style scoped>
.note-sticky {
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  background: var(--sticky-bg);
  border-radius: var(--sticky-radius);
  box-shadow: var(--sticky-shadow);
  overflow: hidden;
}

.note-sticky__status,
.note-sticky__error {
  flex: 1;
  padding: 12px;
  margin: 0;
  font-size: 14px;
}

.note-sticky__error {
  color: #c62828;
}

.note-sticky__footer {
  flex-shrink: 0;
  padding: 4px 8px 8px;
  display: flex;
  justify-content: flex-end;
}

.note-sticky__delete {
  border: none;
  background: transparent;
  color: #888;
  font-size: 12px;
  cursor: pointer;
  padding: 4px 8px;
  border-radius: 4px;
}

.note-sticky__delete:hover {
  color: #c62828;
  background: rgba(198, 40, 40, 0.08);
}
</style>
