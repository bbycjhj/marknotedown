<script setup lang="ts">
import { ref, watch, onMounted, onBeforeUnmount } from 'vue'
import { listen, type UnlistenFn } from '@tauri-apps/api/event'
import { Compartment, EditorState } from '@codemirror/state'
import { EditorView } from '@codemirror/view'
import { getSettings } from '@/lib/tauri/settings'
import { buildMarkdownExtensions } from '@/lib/codemirror/extensions'
import { dispatchMarkdownMenuAction, listenWindowMenuAction } from '@/lib/menu-action'
import {
  editModeEffectChanged,
  isMarkdownSourceMode,
  markdownEditMode,
} from '@/lib/codemirror/edit-mode'
import { modeCompartmentReconfigure } from '@/lib/codemirror/facets'
import { UI_ZH } from '@/constants/ui-zh'
import type { AppSettings } from '@/types/settings'

const props = defineProps<{
  content: string
}>()

const emit = defineEmits<{
  input: []
  sourceModeChange: [value: boolean]
}>()

const containerRef = ref<HTMLElement | null>(null)
const markdownCompartment = new Compartment()

let view: EditorView | null = null
let unlistenSettings: UnlistenFn | null = null
let unlistenMenu: UnlistenFn | null = null
let syncingExternal = false
let externalContent = ''
let markdownSettings: AppSettings['markdown'] | null = null

function getContent(): string {
  return view?.state.doc.toString() ?? ''
}

defineExpose({ getContent })

function reconfigureMarkdown(sourceMode: boolean) {
  return markdownCompartment.reconfigure(
    buildMarkdownExtensions(markdownSettings!, UI_ZH.editor.placeholder, sourceMode),
  )
}

function createState(doc: string, markdown: AppSettings['markdown']) {
  markdownSettings = markdown
  return EditorState.create({
    doc,
    extensions: [
      markdownEditMode(),
      modeCompartmentReconfigure.of((sourceMode) => reconfigureMarkdown(sourceMode)),
      markdownCompartment.of(
        buildMarkdownExtensions(markdown, UI_ZH.editor.placeholder, false),
      ),
      EditorView.updateListener.of((update) => {
        if (editModeEffectChanged(update)) {
          emit('sourceModeChange', isMarkdownSourceMode(update.state))
        }
        if (!update.docChanged || syncingExternal) return
        emit('input')
      }),
    ],
  })
}

async function loadSettings() {
  const appSettings = await getSettings()
  return appSettings.markdown
}

onMounted(async () => {
  if (!containerRef.value) return

  const markdown = await loadSettings()
  externalContent = props.content
  view = new EditorView({
    parent: containerRef.value,
    state: createState(props.content, markdown),
  })

  unlistenSettings = await listen<AppSettings>('settings-changed', (event) => {
    if (!view) return
    markdownSettings = event.payload.markdown
    view.dispatch({
      effects: reconfigureMarkdown(isMarkdownSourceMode(view.state)),
    })
  })

  unlistenMenu = await listenWindowMenuAction<string>((payload) => {
    dispatchMarkdownMenuAction(view, payload)
  })
})

watch(
  () => props.content,
  (value) => {
    if (!view || value === externalContent) return
    // Skip when editor already matches (e.g. flushSave snapshot sync after typing).
    if (view.state.doc.toString() === value) {
      externalContent = value
      return
    }
    externalContent = value
    syncingExternal = true
    view.dispatch({
      changes: { from: 0, to: view.state.doc.length, insert: value },
    })
    syncingExternal = false
  },
)

onBeforeUnmount(() => {
  unlistenSettings?.()
  unlistenMenu?.()
  view?.destroy()
  view = null
})
</script>

<template>
  <div ref="containerRef" class="live-md-editor" :aria-label="UI_ZH.editor.aria" />
</template>

<style scoped>
.live-md-editor {
  flex: 1;
  min-height: 0;
  overflow: hidden;
}

.live-md-editor :deep(.cm-editor) {
  height: 100%;
  outline: none;
}

.live-md-editor :deep(.cm-scroller) {
  scrollbar-width: none;
  -ms-overflow-style: none;
}

.live-md-editor :deep(.cm-scroller::-webkit-scrollbar) {
  display: none;
}
</style>
