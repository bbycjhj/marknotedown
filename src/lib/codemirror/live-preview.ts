import { syntaxTree } from '@codemirror/language'
import type { SyntaxNode } from '@lezer/common'
import type { EditorState } from '@codemirror/state'
import { RangeSetBuilder } from '@codemirror/state'
import {
  Decoration,
  type DecorationSet,
  EditorView,
  ViewPlugin,
  WidgetType,
  type ViewUpdate,
} from '@codemirror/view'
import {
  LIST_DEPTH_PAD_EM,
  LIST_INDENT_SPACES,
} from '@/lib/codemirror/constants'
import {
  editModeEffectChanged,
  isMarkdownEditMode,
  isMarkdownSourceMode,
} from '@/lib/codemirror/edit-mode'
import { markdownTaskListsFacet } from '@/lib/codemirror/facets'

const HIDE_MARK_NODES = new Set([
  'HeaderMark',
  'EmphasisMark',
  'StrikethroughMark',
  'CodeMark',
  'LinkMark',
  'ImageMark',
  'QuoteMark',
  'CodeInfo',
])

const hideMark = Decoration.replace({})

type PendingDeco = { from: number; to: number; value: Decoration }

function isActiveLine(state: EditorState, pos: number): boolean {
  if (!isMarkdownEditMode(state)) return false
  return (
    state.doc.lineAt(state.selection.main.head).number ===
    state.doc.lineAt(pos).number
  )
}

function atxHeadingLevel(name: string): number | null {
  const match = /^ATXHeading(\d)$/.exec(name)
  return match ? Number(match[1]) : null
}

function countMarks(node: SyntaxNode, markName: string): number {
  let count = 0
  for (let child = node.firstChild; child; child = child.nextSibling) {
    if (child.name === markName) count++
  }
  return count
}

function isClosedInline(node: SyntaxNode, markName: string): boolean {
  return countMarks(node, markName) >= 2
}

function hideSpaceAfter(state: EditorState, pos: number): number {
  return state.doc.sliceString(pos, pos + 1) === ' ' ? pos + 1 : pos
}

function listNestingDepth(itemNode: SyntaxNode): number {
  let depth = 0
  for (let p = itemNode.parent; p; p = p.parent) {
    if (p.name === 'BulletList' || p.name === 'OrderedList') depth++
  }
  return depth
}

/** AST depth + source leading spaces when parser keeps items flat. */
function effectiveListDepth(
  state: EditorState,
  listMarkFrom: number,
  itemNode: SyntaxNode,
): number {
  const astDepth = listNestingDepth(itemNode)
  if (astDepth > 1) return astDepth

  const line = state.doc.lineAt(listMarkFrom)
  const spaces = listMarkFrom - line.from
  if (spaces === 0) return 1
  return Math.floor(spaces / LIST_INDENT_SPACES) + 1
}

/** 1-based index within parent OrderedList (restarts each nested list). */
function orderedListIndex(itemNode: SyntaxNode): number {
  const parent = itemNode.parent
  if (!parent || parent.name !== 'OrderedList') return 1

  let index = 0
  for (let child = parent.firstChild; child; child = child.nextSibling) {
    if (child.name !== 'ListItem') continue
    index++
    if (child === itemNode) return index
  }
  return 1
}

function listMarkerLabel(itemNode: SyntaxNode, markText: string): string {
  if (/^\d+\.$/.test(markText)) {
    return `${orderedListIndex(itemNode)}.`
  }
  return '•'
}

function listLinePadding(depth: number): string {
  const padEm = (depth - 1) * LIST_DEPTH_PAD_EM
  return padEm > 0 ? `padding-left:${padEm}em` : ''
}

type TaskMarkerInfo = { from: number; to: number; checked: boolean }

/** TaskMarker lives under Task, not ListItem. Fall back to source text for bare `- [ ]`. */
function getListItemTaskMarker(
  state: EditorState,
  itemNode: SyntaxNode,
  listMark: SyntaxNode,
  taskListsEnabled: boolean,
): TaskMarkerInfo | null {
  if (!taskListsEnabled) return null

  const task = itemNode.getChild('Task')
  const astMarker = task?.getChild('TaskMarker')
  if (astMarker) {
    const marker = state.sliceDoc(astMarker.from, astMarker.to)
    return {
      from: astMarker.from,
      to: astMarker.to,
      checked: marker.includes('x') || marker.includes('X'),
    }
  }

  const line = state.doc.lineAt(listMark.from)
  const afterListMark = state.sliceDoc(listMark.to, line.to)
  const match = /^\[([ xX])\]/.exec(afterListMark)
  if (!match) return null

  const from = listMark.to + match.index
  return {
    from,
    to: from + match[0].length,
    checked: match[1] !== ' ',
  }
}

class ListMarkerWidget extends WidgetType {
  constructor(readonly label: string) {
    super()
  }

  eq(other: ListMarkerWidget) {
    return other.label === this.label
  }

  toDOM() {
    const span = document.createElement('span')
    span.textContent = this.label
    span.className = 'cm-md-list-marker'
    return span
  }
}

class TaskCheckboxWidget extends WidgetType {
  constructor(
    readonly checked: boolean,
    readonly taskMarkerFrom: number,
  ) {
    super()
  }

  eq(other: TaskCheckboxWidget) {
    return (
      other.checked === this.checked &&
      other.taskMarkerFrom === this.taskMarkerFrom
    )
  }

  toDOM(view: EditorView) {
    const input = document.createElement('input')
    input.type = 'checkbox'
    input.checked = this.checked
    input.className = 'cm-md-task-checkbox'
    input.addEventListener('mousedown', (event) => event.preventDefault())
    input.addEventListener('change', () => {
      const line = view.state.doc.lineAt(this.taskMarkerFrom)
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

function pushHide(pending: PendingDeco[], from: number, to: number) {
  if (from < to) pending.push({ from, to, value: hideMark })
}

function styleInlineEmphasis(
  pending: PendingDeco[],
  state: EditorState,
  node: SyntaxNode,
  markName: string,
  className: string,
) {
  if (!isClosedInline(node, markName)) return

  const marks: SyntaxNode[] = []
  for (let child = node.firstChild; child; child = child.nextSibling) {
    if (child.name === markName) marks.push(child)
  }
  if (marks.length < 2) return

  const open = marks[0]
  const close = marks[marks.length - 1]
  if (isActiveLine(state, open.from)) return

  pushHide(pending, open.from, open.to)
  pushHide(pending, close.from, close.to)
  const contentFrom = hideSpaceAfter(state, open.to)
  const contentTo = close.from
  if (contentFrom < contentTo) {
    pending.push({
      from: contentFrom,
      to: contentTo,
      value: Decoration.mark({ class: className }),
    })
  }
}

function buildDecorations(view: EditorView): DecorationSet {
  const { state } = view
  if (isMarkdownSourceMode(state)) return Decoration.none
  const taskListsEnabled = state.facet(markdownTaskListsFacet)
  const pending: PendingDeco[] = []
  const tree = syntaxTree(state)
  const { from: vpFrom, to: vpTo } = view.viewport

  tree.iterate({
    from: vpFrom,
    to: vpTo,
    enter(node) {
      const { name, from, to } = node
      if (isActiveLine(state, from)) return

      const atxLevel = atxHeadingLevel(name)
      if (atxLevel !== null) {
        const headerMark = node.node.getChild('HeaderMark')
        if (headerMark) {
          pushHide(pending, headerMark.from, headerMark.to)
          const contentStart = hideSpaceAfter(state, headerMark.to)
          if (contentStart < to) {
            pending.push({
              from: contentStart,
              to,
              value: Decoration.mark({ class: `cm-md-h${atxLevel}` }),
            })
          }
        }
        return false
      }

      if (name === 'StrongEmphasis') {
        styleInlineEmphasis(pending, state, node.node, 'EmphasisMark', 'cm-md-strong')
        return false
      }

      if (name === 'Emphasis') {
        styleInlineEmphasis(pending, state, node.node, 'EmphasisMark', 'cm-md-em')
        return false
      }

      if (name === 'Strikethrough') {
        styleInlineEmphasis(
          pending,
          state,
          node.node,
          'StrikethroughMark',
          'cm-md-strike',
        )
        return false
      }

      if (name === 'InlineCode') {
        const codeMark = node.node.getChild('CodeMark')
        if (codeMark) {
          pushHide(pending, codeMark.from, codeMark.to)
          const close = node.node.lastChild
          if (close?.name === 'CodeMark' && close !== codeMark) {
            pushHide(pending, close.from, close.to)
          }
          const innerFrom = codeMark.to
          const innerTo = close?.name === 'CodeMark' ? close.from : to
          if (innerFrom < innerTo) {
            pending.push({
              from: innerFrom,
              to: innerTo,
              value: Decoration.mark({ class: 'cm-md-inline-code' }),
            })
          }
        }
        return false
      }

      if (name === 'Link') {
        const linkMark = node.node.getChild('LinkMark')
        if (linkMark) {
          for (let child = node.node.firstChild; child; child = child.nextSibling) {
            if (child.name === 'LinkMark') pushHide(pending, child.from, child.to)
          }
          const url = node.node.getChild('URL')
          const textStart = linkMark.to
          const textEnd = url ? url.from : to
          if (textStart < textEnd) {
            pending.push({
              from: textStart,
              to: textEnd,
              value: Decoration.mark({ class: 'cm-md-link' }),
            })
          }
        }
        return false
      }

      if (name === 'Blockquote') {
        const quoteMark = node.node.getChild('QuoteMark')
        if (quoteMark) {
          pushHide(pending, quoteMark.from, quoteMark.to)
          const after = hideSpaceAfter(state, quoteMark.to)
          if (after > quoteMark.to) pushHide(pending, quoteMark.to, after)
        }
        pending.push({
          from,
          to,
          value: Decoration.mark({ class: 'cm-md-blockquote' }),
        })
        return false
      }

      if (name === 'ListItem') {
        const listMark = node.node.getChild('ListMark')
        if (!listMark || isActiveLine(state, listMark.from)) return

        const line = state.doc.lineAt(listMark.from)
        const depth = effectiveListDepth(state, listMark.from, node.node)
        const padStyle = listLinePadding(depth)

        pending.push({
          from: line.from,
          to: line.from,
          value: Decoration.line({
            class: 'cm-md-list-line',
            ...(padStyle ? { attributes: { style: padStyle } } : {}),
          }),
        })

        if (line.from < listMark.from) {
          const prefix = state.sliceDoc(line.from, listMark.from)
          if (/^ +$/.test(prefix)) {
            pushHide(pending, line.from, listMark.from)
          }
        }

        const taskMarker = getListItemTaskMarker(
          state,
          node.node,
          listMark,
          taskListsEnabled,
        )
        if (taskMarker) {
          const replaceEnd = hideSpaceAfter(state, taskMarker.to)
          pending.push({
            from: listMark.from,
            to: replaceEnd,
            value: Decoration.replace({
              widget: new TaskCheckboxWidget(taskMarker.checked, taskMarker.from),
              inclusive: false,
            }),
          })
          return
        }

        const markText = state.sliceDoc(listMark.from, listMark.to)
        const hideEnd = hideSpaceAfter(state, listMark.to)
        const label = listMarkerLabel(node.node, markText)

        pending.push({
          from: listMark.from,
          to: hideEnd,
          value: Decoration.replace({
            widget: new ListMarkerWidget(label),
            inclusive: false,
          }),
        })
        return
      }

      if (name === 'FencedCode') {
        pending.push({
          from,
          to,
          value: Decoration.mark({ class: 'cm-md-fenced' }),
        })
        return false
      }

      if (name === 'HorizontalRule') {
        pending.push({
          from,
          to,
          value: Decoration.mark({ class: 'cm-md-hr' }),
        })
        return false
      }

      if (HIDE_MARK_NODES.has(name)) {
        pushHide(pending, from, to)
      }
    },
  })

  pending.sort((a, b) => a.from - b.from || a.to - b.to)

  const builder = new RangeSetBuilder<Decoration>()
  for (const { from, to, value } of pending) {
    builder.add(from, to, value)
  }

  return builder.finish()
}

export function markdownLivePreview() {
  return ViewPlugin.fromClass(
    class {
      decorations: DecorationSet
      private activeLineNumber = 0

      constructor(view: EditorView) {
        this.activeLineNumber = view.state.doc.lineAt(
          view.state.selection.main.head,
        ).number
        this.decorations = buildDecorations(view)
      }

      private selectionLineChanged(update: ViewUpdate): boolean {
        const lineNumber = update.state.doc.lineAt(
          update.state.selection.main.head,
        ).number
        if (lineNumber === this.activeLineNumber) return false
        this.activeLineNumber = lineNumber
        return true
      }

      update(update: ViewUpdate) {
        if (
          update.docChanged ||
          update.viewportChanged ||
          editModeEffectChanged(update) ||
          (update.selectionSet && this.selectionLineChanged(update))
        ) {
          this.decorations = buildDecorations(update.view)
        }
      }
    },
    { decorations: (plugin) => plugin.decorations },
  )
}
