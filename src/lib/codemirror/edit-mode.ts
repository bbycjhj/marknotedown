import {
  StateEffect,
  StateField,
  type EditorState,
  type Extension,
} from '@codemirror/state'
import { EditorView, ViewPlugin, keymap, type ViewUpdate } from '@codemirror/view'
import { modeCompartmentReconfigure } from '@/lib/codemirror/facets'

export const setMarkdownEditMode = StateEffect.define<boolean>()
export const setMarkdownSourceMode = StateEffect.define<boolean>()

export const markdownEditModeField = StateField.define<boolean>({
  create: () => false,
  update(value, tr) {
    for (const effect of tr.effects) {
      if (effect.is(setMarkdownEditMode)) return effect.value
    }
    return value
  },
})

export const markdownSourceModeField = StateField.define<boolean>({
  create: () => false,
  update(value, tr) {
    for (const effect of tr.effects) {
      if (effect.is(setMarkdownSourceMode)) return effect.value
    }
    return value
  },
})

export function isMarkdownEditMode(state: EditorState): boolean {
  return state.field(markdownEditModeField)
}

export function isMarkdownSourceMode(state: EditorState): boolean {
  return state.field(markdownSourceModeField)
}

export function editModeEffectChanged(update: ViewUpdate): boolean {
  return update.transactions.some((tr) =>
    tr.effects.some((e) => e.is(setMarkdownEditMode) || e.is(setMarkdownSourceMode)),
  )
}

function dispatchModeChange(
  view: EditorView,
  sourceMode: boolean,
  editMode: boolean,
) {
  const effects: StateEffect<unknown>[] = [
    setMarkdownSourceMode.of(sourceMode),
    setMarkdownEditMode.of(editMode),
  ]
  const [reconfigure] = view.state.facet(modeCompartmentReconfigure)
  if (reconfigure) effects.push(reconfigure(sourceMode))
  view.dispatch({ effects })
}

export function toggleSourceMode(view: EditorView): boolean {
  const entering = !isMarkdownSourceMode(view.state)
  dispatchModeChange(view, entering, entering || view.hasFocus)
  if (entering) view.focus()
  return true
}

function isSourceModeShortcut(event: KeyboardEvent): boolean {
  return (
    event.key === '/' &&
    (event.metaKey || event.ctrlKey) &&
    !event.altKey &&
    !event.shiftKey
  )
}

function isFormFieldTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false
  return Boolean(target.closest('input, textarea, select'))
}

/** Cmd+/ works even when the editor has blurred after Escape or clicking away. */
const sourceModeWindowShortcut = ViewPlugin.fromClass(
  class {
    private readonly onKeyDown: (event: KeyboardEvent) => void

    constructor(private view: EditorView) {
      this.onKeyDown = (event: KeyboardEvent) => {
        if (!isSourceModeShortcut(event) || isFormFieldTarget(event.target)) return
        event.preventDefault()
        event.stopPropagation()
        toggleSourceMode(this.view)
      }
      window.addEventListener('keydown', this.onKeyDown, { capture: true })
    }

    destroy() {
      window.removeEventListener('keydown', this.onKeyDown, { capture: true })
    }
  },
)

function enterEditMode(view: EditorView) {
  if (view.state.field(markdownEditModeField)) return
  view.dispatch({ effects: setMarkdownEditMode.of(true) })
}

function exitEditMode(view: EditorView) {
  if (isMarkdownSourceMode(view.state)) {
    dispatchModeChange(view, false, false)
  } else if (view.state.field(markdownEditModeField)) {
    view.dispatch({ effects: setMarkdownEditMode.of(false) })
  }
  view.contentDOM.blur()
}

export function markdownEditMode(): Extension {
  return [
    markdownEditModeField,
    markdownSourceModeField,
    sourceModeWindowShortcut,
    EditorView.editorAttributes.of((view) => {
      const sourceMode = isMarkdownSourceMode(view.state)
      const editing = isMarkdownEditMode(view.state) || sourceMode
      return {
        'data-editing': editing ? 'true' : 'false',
        'data-source-mode': sourceMode ? 'true' : 'false',
      }
    }),
    EditorView.domEventHandlers({
      focus(_event, view) {
        if (!isMarkdownSourceMode(view.state)) enterEditMode(view)
        return false
      },
      blur(_event, view) {
        if (isMarkdownSourceMode(view.state)) return false
        if (view.state.field(markdownEditModeField)) {
          view.dispatch({ effects: setMarkdownEditMode.of(false) })
        }
        return false
      },
    }),
    keymap.of([
      {
        key: 'Escape',
        run: (view) => {
          exitEditMode(view)
          return true
        },
      },
    ]),
  ]
}
