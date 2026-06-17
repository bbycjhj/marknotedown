/**
 * Deferred — interactive task checkboxes disabled per approach A (prd.md).
 * Re-enable after list/cursor stability is verified.
 */
import { syntaxTree } from '@codemirror/language'
import type { EditorState } from '@codemirror/state'
import {
  Decoration,
  type DecorationSet,
  EditorView,
  ViewPlugin,
  WidgetType,
  type ViewUpdate,
} from '@codemirror/view'
import { RangeSetBuilder } from '@codemirror/state'

class TaskCheckboxWidget extends WidgetType {
  constructor(
    readonly checked: boolean,
    readonly pos: number,
  ) {
    super()
  }

  eq(other: TaskCheckboxWidget) {
    return other.checked === this.checked && other.pos === this.pos
  }

  toDOM(view: EditorView) {
    const input = document.createElement('input')
    input.type = 'checkbox'
    input.checked = this.checked
    input.className = 'cm-md-task-checkbox'
    input.addEventListener('mousedown', (event) => event.preventDefault())
    input.addEventListener('change', () => {
      const line = view.state.doc.lineAt(this.pos)
      const bracketMatch = /\[[ xX]\]/.exec(line.text)
      if (!bracketMatch) return
      const from = line.from + bracketMatch.index + 1
      const next = input.checked ? 'x' : ' '
      view.dispatch({
        changes: { from, to: from + 1, insert: next },
      })
    })
    return input
  }
}

function isActiveLine(state: EditorState, pos: number): boolean {
  return (
    state.doc.lineAt(state.selection.main.head).number ===
    state.doc.lineAt(pos).number
  )
}

function buildTaskDecorations(view: EditorView): DecorationSet {
  const { state } = view
  const builder = new RangeSetBuilder<Decoration>()
  const tree = syntaxTree(state)

  tree.iterate({
    enter(node) {
      if (node.name !== 'TaskMarker') return
      if (isActiveLine(state, node.from)) return

      const marker = state.sliceDoc(node.from, node.to)
      const checked = marker.includes('x') || marker.includes('X')
      builder.add(
        node.from,
        node.to,
        Decoration.replace({
          widget: new TaskCheckboxWidget(checked, node.from),
          inclusive: false,
        }),
      )
    },
  })

  return builder.finish()
}

export function markdownTaskWidgets() {
  return ViewPlugin.fromClass(
    class {
      decorations: DecorationSet

      constructor(view: EditorView) {
        this.decorations = buildTaskDecorations(view)
      }

      update(update: ViewUpdate) {
        if (
          update.docChanged ||
          update.selectionSet ||
          update.viewportChanged
        ) {
          this.decorations = buildTaskDecorations(update.view)
        }
      }
    },
    { decorations: (plugin) => plugin.decorations },
  )
}
