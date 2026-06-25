<script setup lang="ts">
import { onMounted, onBeforeUnmount, ref, watch, computed } from 'vue'
import { listen, type UnlistenFn } from '@tauri-apps/api/event'
import { getCurrentWindow } from '@tauri-apps/api/window'
import { dispatchNoteMenuAction, listenWindowMenuAction } from '@/lib/menu-action'
import StickyTitleBar from '@/components/sticky/StickyTitleBar.vue'
import MilkdownEditor from '@/components/sticky/MilkdownEditor.vue'
import { useNoteWindow } from '@/composables/useNoteWindow'
import { useNoteTitle } from '@/composables/useNoteTitle'
import { useWindowPin } from '@/composables/useWindowPin'
import { useWindowGeometry } from '@/composables/useWindowGeometry'
import { useNoteColor } from '@/composables/useNoteColor'
import { deleteNote } from '@/lib/tauri/notes'
import { isAppExiting } from '@/lib/tauri/windows'
import { debounce } from '@/lib/debounce'
import { deriveTitle } from '@/lib/note-title'
import { stickyTypographyStyle } from '@/constants/sticky-typography'
import { UI_ZH } from '@/constants/ui-zh'
import { DEFAULT_SETTINGS, type AppSettings } from '@/types/settings'
import { getSettings } from '@/lib/tauri/settings'

const props = defineProps<{
  noteId: string
}>()

const editorRef = ref<InstanceType<typeof MilkdownEditor> | null>(null)

function readEditorContent(): string {
  return editorRef.value?.getContent() ?? content.value
}

const { content, loading, error, load, onContentInput, flushSave } = useNoteWindow(
  props.noteId,
  readEditorContent,
)
const { title, onContentChange, syncTitle } = useNoteTitle(readEditorContent)

function handleContentInput() {
  onContentInput()
  onContentChange()
}
const { pinned, togglePin } = useWindowPin(props.noteId)
const { colorId, colorStyle, setColor } = useNoteColor(props.noteId)
const typographyStyle = ref<Record<string, string>>(
  stickyTypographyStyle(DEFAULT_SETTINGS.markdown.typography),
)
const noteStyle = computed(() => ({ ...colorStyle.value, ...typographyStyle.value }))
useWindowGeometry(props.noteId, pinned)
const debouncedSetTitle = debounce(async (t: string) => {
  try {
    await getCurrentWindow().setTitle(t)
  } catch {
    // best-effort
  }
}, 300)

watch(title, (t) => debouncedSetTitle(t), { immediate: true })

const showCloseConfirm = ref(false)

let closing = false
let unlistenClose: (() => void) | null = null
let unlistenMenu: (() => void) | null = null
let unlistenSettings: UnlistenFn | null = null
let confirmResolver: ((confirmed: boolean) => void) | null = null

function applyTypographySettings(settings: AppSettings) {
  typographyStyle.value = stickyTypographyStyle(settings.markdown.typography)
}

function isEmptyNote(): boolean {
  const body = editorRef.value?.getContent() ?? content.value
  return deriveTitle(body) === UI_ZH.window.untitled
}

function askCloseConfirm(): Promise<boolean> {
  if (isEmptyNote()) return Promise.resolve(true)
  showCloseConfirm.value = true
  return new Promise((resolve) => {
    confirmResolver = resolve
  })
}

function resolveCloseConfirm(confirmed: boolean) {
  showCloseConfirm.value = false
  confirmResolver?.(confirmed)
  confirmResolver = null
}

async function finishClose(deleteFile: boolean) {
  if (closing) return
  closing = true
  try {
    await flushSave()
    unlistenClose?.()
    unlistenClose = null
    unlistenMenu?.()
    unlistenMenu = null
    if (deleteFile) {
      try {
        await deleteNote(props.noteId)
      } catch {
        // still close the window even if delete fails
      }
    }
    await getCurrentWindow().destroy()
  } catch {
    closing = false
  }
}

async function requestClose(deleteFile: boolean) {
  if (closing || showCloseConfirm.value) return
  if (deleteFile) {
    const confirmed = await askCloseConfirm()
    if (!confirmed) return
  }
  await finishClose(deleteFile)
}

function onCloseShortcut(event: KeyboardEvent) {
  if (event.code !== 'KeyW' || !(event.metaKey || event.ctrlKey) || event.altKey) return
  event.preventDefault()
  event.stopImmediatePropagation()
  void requestClose(true)
}

function bindCloseHandlers() {
  window.addEventListener('keydown', onCloseShortcut, { capture: true })
  document.addEventListener('keydown', onCloseShortcut, { capture: true })
}

function unbindCloseHandlers() {
  window.removeEventListener('keydown', onCloseShortcut, { capture: true })
  document.removeEventListener('keydown', onCloseShortcut, { capture: true })
}

onMounted(async () => {
  bindCloseHandlers()
  try {
    applyTypographySettings(await getSettings())
  } catch {
    // keep defaults when settings are temporarily unavailable
  }
  unlistenSettings = await listen<AppSettings>('settings-changed', (event) => {
    applyTypographySettings(event.payload)
  })
  unlistenMenu = await listenWindowMenuAction<string>((payload) => {
    dispatchNoteMenuAction(payload, {
      onClose: () => void requestClose(true),
      onTogglePin: () => void togglePin(),
    })
  })
  unlistenClose = await getCurrentWindow().onCloseRequested(async (event) => {
    if (closing) return
    event.preventDefault()

    let exiting = false
    try {
      exiting = await isAppExiting()
    } catch {
      exiting = false
    }

    await requestClose(!exiting)
  })

  await load()
  syncTitle()
})

onBeforeUnmount(() => {
  unbindCloseHandlers()
  unlistenSettings?.()
  unlistenMenu?.()
  unlistenClose?.()
  resolveCloseConfirm(false)
})
</script>

<template>
  <div class="note-sticky" :style="noteStyle">
    <StickyTitleBar
      :title="title"
      :pinned="pinned"
      :color-id="colorId"
      @update:color-id="setColor"
      @toggle-pin="togglePin"
      @close="requestClose(true)"
    />
    <div v-if="loading" class="note-sticky__status">{{ UI_ZH.common.loading }}</div>
    <p v-else-if="error" class="note-sticky__error">{{ error }}</p>
    <MilkdownEditor
      v-else
      ref="editorRef"
      :content="content"
      @input="handleContentInput"
    />

    <div
      v-if="showCloseConfirm"
      class="note-sticky__confirm-backdrop"
      role="dialog"
      aria-modal="true"
      :aria-label="UI_ZH.note.closeConfirm"
    >
      <div class="note-sticky__confirm">
        <p class="note-sticky__confirm-text">{{ UI_ZH.note.closeConfirm }}</p>
        <div class="note-sticky__confirm-actions">
          <button type="button" @click="resolveCloseConfirm(false)">
            {{ UI_ZH.note.closeConfirmCancel }}
          </button>
          <button type="button" class="note-sticky__confirm-danger" @click="resolveCloseConfirm(true)">
            {{ UI_ZH.note.closeConfirmOk }}
          </button>
        </div>
      </div>
    </div>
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
  position: relative;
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

.note-sticky__confirm-backdrop {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
  background: rgba(0, 0, 0, 0.28);
  z-index: 10;
}

.note-sticky__confirm {
  width: min(100%, 280px);
  padding: 16px;
  border-radius: 8px;
  background: var(--sticky-chrome-bg);
  box-shadow: var(--sticky-shadow);
}

.note-sticky__confirm-text {
  margin: 0 0 16px;
  font-size: 14px;
  line-height: 1.5;
}

.note-sticky__confirm-actions {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
}

.note-sticky__confirm-actions button {
  border: none;
  border-radius: 4px;
  padding: 6px 12px;
  font-size: 13px;
  cursor: pointer;
  background: rgba(0, 0, 0, 0.06);
  color: var(--sticky-text);
}

.note-sticky__confirm-danger {
  background: #c62828 !important;
  color: #fff !important;
}
</style>
