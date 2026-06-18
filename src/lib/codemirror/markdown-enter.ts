import { insertNewlineAndIndent } from '@codemirror/commands'
import { EditorSelection } from '@codemirror/state'
import type { EditorView } from '@codemirror/view'
import {
  deleteMarkupBackward,
  insertNewlineContinueMarkup,
} from '@codemirror/lang-markdown'

/** Inline emphasis like *asd* — not a bullet list (* item). */
function isInlineEmphasisLine(text: string): boolean {
  return /^\*[^*\s].*\*$/.test(text) || /^_[^_\s].*_$/.test(text)
}

function insertNewlineAtLineEnd(view: EditorView): boolean {
  const { state } = view
  const sel = state.selection.main

  if (!sel.empty) {
    view.dispatch(state.update(state.replaceSelection(state.lineBreak), { userEvent: 'input' }))
    return true
  }

  const line = state.doc.lineAt(sel.head)
  view.dispatch({
    changes: { from: line.to, to: line.to, insert: state.lineBreak },
    selection: EditorSelection.cursor(line.to + state.lineBreak.length),
    userEvent: 'input',
  })
  return true
}

export function previewMarkdownEnter(view: EditorView): boolean {
  const line = view.state.doc.lineAt(view.state.selection.main.from)

  if (isInlineEmphasisLine(line.text)) {
    return insertNewlineAtLineEnd(view)
  }
  if (/^\* .+\*$/.test(line.text)) {
    return insertNewlineAndIndent(view)
  }
  return insertNewlineContinueMarkup(view) || insertNewlineAndIndent(view)
}

export function previewMarkdownBackspace(view: EditorView): boolean {
  return deleteMarkupBackward(view)
}
