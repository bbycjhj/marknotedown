import {
  StateEffect,
  StateField,
  type EditorState,
  type Extension,
} from '@codemirror/state'
import { EditorView, keymap, type ViewUpdate } from '@codemirror/view'

export const setMarkdownEditMode = StateEffect.define<boolean>()

export const markdownEditModeField = StateField.define<boolean>({
  create: () => false,
  update(value, tr) {
    for (const effect of tr.effects) {
      if (effect.is(setMarkdownEditMode)) return effect.value
    }
    return value
  },
})

export function isMarkdownEditMode(state: EditorState): boolean {
  return state.field(markdownEditModeField)
}

export function editModeEffectChanged(update: ViewUpdate): boolean {
  return update.transactions.some((tr) =>
    tr.effects.some((e) => e.is(setMarkdownEditMode)),
  )
}

function enterEditMode(view: EditorView) {
  if (view.state.field(markdownEditModeField)) return
  view.dispatch({ effects: setMarkdownEditMode.of(true) })
}

function exitEditMode(view: EditorView) {
  if (view.state.field(markdownEditModeField)) {
    view.dispatch({ effects: setMarkdownEditMode.of(false) })
  }
  view.contentDOM.blur()
}

export function markdownEditMode(): Extension {
  return [
    markdownEditModeField,
    EditorView.editorAttributes.of((view) => ({
      'data-editing': view.state.field(markdownEditModeField) ? 'true' : 'false',
    })),
    EditorView.domEventHandlers({
      focus(_event, view) {
        enterEditMode(view)
        return false
      },
      blur(_event, view) {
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
