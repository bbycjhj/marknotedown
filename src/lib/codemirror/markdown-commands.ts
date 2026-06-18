import {
  EditorSelection,
  type EditorState,
  type TransactionSpec,
} from '@codemirror/state'
import type { Command, KeyBinding } from '@codemirror/view'
import { EditorView } from '@codemirror/view'
import { isMarkdownEditMode, setMarkdownEditMode } from '@/lib/codemirror/edit-mode'
import { markdownTaskListsFacet } from '@/lib/codemirror/facets'
import {
  applyHeadingLevel,
  applyParagraph,
  formatLine,
  parseLine,
  toggleLineKind as toggleLineKindText,
  type LineKind,
} from '@/lib/codemirror/markdown-line'

// --- Menu action ids (sync with app_menu.rs) ---

export const MARKDOWN_MENU_ACTIONS = [
  'fmt_bold',
  'fmt_italic',
  'fmt_code',
  'fmt_strike',
  'fmt_link',
  'para_h1',
  'para_h2',
  'para_h3',
  'para_h4',
  'para_h5',
  'para_h6',
  'para_paragraph',
  'para_promote',
  'para_demote',
  'para_quote',
  'para_ordered',
  'para_bullet',
  'para_task',
  'para_codeblock',
  'para_hr',
  'para_insert_above',
  'para_insert_below',
] as const

export type MarkdownMenuActionId = (typeof MARKDOWN_MENU_ACTIONS)[number]

export function isMarkdownMenuAction(id: string): id is MarkdownMenuActionId {
  return (MARKDOWN_MENU_ACTIONS as readonly string[]).includes(id)
}

function lineRange(state: EditorState): { from: number; to: number }[] {
  const sel = state.selection.main
  const startLine = state.doc.lineAt(sel.from).number
  const endLine = state.doc.lineAt(sel.to).number
  const lines: { from: number; to: number }[] = []
  for (let n = startLine; n <= endLine; n++) {
    const line = state.doc.line(n)
    lines.push({ from: line.from, to: line.to })
  }
  return lines
}

function dispatchChange(view: EditorView, spec: TransactionSpec) {
  view.dispatch(spec)
  return true
}

function mapSelectedLines(
  state: EditorState,
  transform: (text: string) => string,
): TransactionSpec | null {
  const lines = lineRange(state)
  const changes = lines.map(({ from, to }) => ({
    from,
    to,
    insert: transform(state.doc.sliceString(from, to)),
  }))
  if (changes.every((c, i) => c.insert === state.doc.sliceString(lines[i].from, lines[i].to))) {
    return null
  }
  return { changes }
}

// --- Inline wrap / toggle ---

function toggleWrap(
  view: EditorView,
  open: string,
  close: string,
): boolean {
  const { from, to } = view.state.selection.main

  if (from === to) {
    const before = view.state.doc.sliceString(Math.max(0, from - open.length), from)
    const after = view.state.doc.sliceString(to, Math.min(view.state.doc.length, to + close.length))
    if (before === open && after === close) {
      return dispatchChange(view, {
        changes: [
          { from: from - open.length, to: from, insert: '' },
          { from: to, to: to + close.length, insert: '' },
        ],
        selection: EditorSelection.cursor(from - open.length),
      })
    }
    const insert = open + close
    const cursor = from + open.length
    return dispatchChange(view, {
      changes: { from, to, insert },
      selection: EditorSelection.cursor(cursor),
    })
  }

  const before = view.state.doc.sliceString(from - open.length, from)
  const after = view.state.doc.sliceString(to, to + close.length)
  const selected = view.state.doc.sliceString(from, to)

  if (before === open && after === close) {
    return dispatchChange(view, {
      changes: [
        { from: from - open.length, to: from, insert: '' },
        { from: to, to: to + close.length, insert: '' },
      ],
      selection: EditorSelection.range(from - open.length, to - open.length),
    })
  }

  return dispatchChange(view, {
    changes: { from, to, insert: open + selected + close },
    selection: EditorSelection.range(from + open.length, to + open.length),
  })
}

export const bold: Command = (view) => toggleWrap(view, '**', '**')
export const italic: Command = (view) => toggleWrap(view, '*', '*')
export const inlineCode: Command = (view) => toggleWrap(view, '`', '`')
export const strikethrough: Command = (view) => toggleWrap(view, '~~', '~~')

export const link: Command = (view) => {
  const { from, to } = view.state.selection.main
  if (from === to) {
    const insert = '[](url)'
    return dispatchChange(view, {
      changes: { from, to, insert },
      selection: EditorSelection.cursor(from + 1),
    })
  }
  const selected = view.state.doc.sliceString(from, to)
  const insert = `[${selected}](url)`
  return dispatchChange(view, {
    changes: { from, to, insert },
    selection: EditorSelection.range(from + selected.length + 3, from + selected.length + 6),
  })
}

// --- Line-level transforms ---

function setHeadingLevel(level: number): Command {
  return (view) => {
    const spec = mapSelectedLines(view.state, (text) => applyHeadingLevel(text, level))
    if (!spec) return false
    return dispatchChange(view, spec)
  }
}

export const setHeading1 = setHeadingLevel(1)
export const setHeading2 = setHeadingLevel(2)
export const setHeading3 = setHeadingLevel(3)
export const setHeading4 = setHeadingLevel(4)
export const setHeading5 = setHeadingLevel(5)
export const setHeading6 = setHeadingLevel(6)

export const setParagraph: Command = (view) => {
  const spec = mapSelectedLines(view.state, (text) => applyParagraph(text))
  if (!spec) return false
  return dispatchChange(view, spec)
}

export const promoteHeading: Command = (view) => {
  let changed = false
  const spec = mapSelectedLines(view.state, (text) => {
    const parsed = parseLine(text)
    if (parsed.kind !== 'heading' || parsed.headingLevel <= 1) return text
    parsed.headingLevel -= 1
    changed = true
    return formatLine(parsed)
  })
  if (!changed || !spec) return false
  return dispatchChange(view, spec)
}

export const demoteHeading: Command = (view) => {
  let changed = false
  const spec = mapSelectedLines(view.state, (text) => {
    const parsed = parseLine(text)
    if (parsed.kind !== 'heading' || parsed.headingLevel >= 6) return text
    parsed.headingLevel += 1
    changed = true
    return formatLine(parsed)
  })
  if (!changed || !spec) return false
  return dispatchChange(view, spec)
}

function toggleLineKind(target: LineKind, state: EditorState): TransactionSpec | null {
  let anyChange = false
  const lines = lineRange(state)
  const changes = lines.map(({ from, to }) => {
    const text = state.doc.sliceString(from, to)
    const next = toggleLineKindText(text, target)
    if (next !== text) anyChange = true
    return { from, to, insert: next }
  })
  if (!anyChange) return null
  return { changes }
}

export const blockquote: Command = (view) => {
  const spec = toggleLineKind('blockquote', view.state)
  if (!spec) return false
  return dispatchChange(view, spec)
}

export const bulletList: Command = (view) => {
  const spec = toggleLineKind('bullet', view.state)
  if (!spec) return false
  return dispatchChange(view, spec)
}

export const orderedList: Command = (view) => {
  const spec = toggleLineKind('ordered', view.state)
  if (!spec) return false
  return dispatchChange(view, spec)
}

export const taskList: Command = (view) => {
  const taskListsEnabled = view.state.facet(markdownTaskListsFacet)
  if (!taskListsEnabled) {
    return bulletList(view)
  }
  const spec = toggleLineKind('task', view.state)
  if (!spec) return false
  return dispatchChange(view, spec)
}

export const codeBlock: Command = (view) => {
  const { from, to } = view.state.selection.main
  if (from === to) {
    const insert = '```\n\n```'
    return dispatchChange(view, {
      changes: { from, to, insert },
      selection: EditorSelection.cursor(from + 4),
    })
  }
  const selected = view.state.doc.sliceString(from, to)
  const insert = `\`\`\`\n${selected}\n\`\`\``
  return dispatchChange(view, {
    changes: { from, to, insert },
    selection: EditorSelection.cursor(from + insert.length),
  })
}

export const horizontalRule: Command = (view) => {
  const { head } = view.state.selection.main
  const line = view.state.doc.lineAt(head)
  const lineText = line.text.trim()

  if (lineText.length === 0) {
    return dispatchChange(view, {
      changes: { from: line.from, to: line.to, insert: '---' },
      selection: EditorSelection.cursor(line.from + 3),
    })
  }

  const pos = line.to
  const insert = '\n---\n'
  return dispatchChange(view, {
    changes: { from: pos, to: pos, insert },
    selection: EditorSelection.cursor(pos + 5),
  })
}

export const insertParagraphAbove: Command = (view) => {
  const line = view.state.doc.lineAt(view.state.selection.main.head)
  return dispatchChange(view, {
    changes: { from: line.from, to: line.from, insert: '\n' },
    selection: EditorSelection.cursor(line.from),
  })
}

export const insertParagraphBelow: Command = (view) => {
  const line = view.state.doc.lineAt(view.state.selection.main.head)
  const pos = line.to
  return dispatchChange(view, {
    changes: { from: pos, to: pos, insert: '\n' },
    selection: EditorSelection.cursor(pos + 1),
  })
}

// --- Keymap + menu dispatch ---

const COMMAND_BY_ID: Record<MarkdownMenuActionId, Command> = {
  fmt_bold: bold,
  fmt_italic: italic,
  fmt_code: inlineCode,
  fmt_strike: strikethrough,
  fmt_link: link,
  para_h1: setHeading1,
  para_h2: setHeading2,
  para_h3: setHeading3,
  para_h4: setHeading4,
  para_h5: setHeading5,
  para_h6: setHeading6,
  para_paragraph: setParagraph,
  para_promote: promoteHeading,
  para_demote: demoteHeading,
  para_quote: blockquote,
  para_ordered: orderedList,
  para_bullet: bulletList,
  para_task: taskList,
  para_codeblock: codeBlock,
  para_hr: horizontalRule,
  para_insert_above: insertParagraphAbove,
  para_insert_below: insertParagraphBelow,
}

function ensureEditMode(view: EditorView) {
  if (!isMarkdownEditMode(view.state)) {
    view.dispatch({ effects: setMarkdownEditMode.of(true) })
  }
}

function withEditMode(command: Command): Command {
  return (view) => {
    ensureEditMode(view)
    const ok = command(view)
    queueMicrotask(() => view.focus())
    return ok
  }
}

export function runMarkdownCommand(view: EditorView, id: MarkdownMenuActionId): boolean {
  const command = COMMAND_BY_ID[id]
  if (!command) return false
  ensureEditMode(view)
  const ok = command(view)
  queueMicrotask(() => view.focus())
  return ok
}

export const markdownCommandKeymap: KeyBinding[] = [
  { key: 'Mod-b', run: withEditMode(bold) },
  { key: 'Mod-i', run: withEditMode(italic) },
  { key: 'Mod-`', run: withEditMode(inlineCode) },
  { key: 'Mod-Shift-`', run: withEditMode(strikethrough) },
  { key: 'Mod-k', run: withEditMode(link) },
  { key: 'Mod-1', run: withEditMode(setHeading1) },
  { key: 'Mod-2', run: withEditMode(setHeading2) },
  { key: 'Mod-3', run: withEditMode(setHeading3) },
  { key: 'Mod-4', run: withEditMode(setHeading4) },
  { key: 'Mod-5', run: withEditMode(setHeading5) },
  { key: 'Mod-6', run: withEditMode(setHeading6) },
  { key: 'Mod-0', run: withEditMode(setParagraph) },
  { key: 'Mod-=', run: withEditMode(promoteHeading) },
  { key: 'Mod--', run: withEditMode(demoteHeading) },
  { key: 'Alt-Mod-q', run: withEditMode(blockquote) },
  { key: 'Alt-Mod-o', run: withEditMode(orderedList) },
  { key: 'Alt-Mod-u', run: withEditMode(bulletList) },
  { key: 'Alt-Mod-x', run: withEditMode(taskList) },
  { key: 'Alt-Mod-c', run: withEditMode(codeBlock) },
  { key: 'Alt-Mod--', run: withEditMode(horizontalRule) },
]

/** @internal Exposed for exhaustive command tests (no edit-mode / focus side effects). */
export function runMarkdownCommandById(view: EditorView, id: MarkdownMenuActionId): boolean {
  return COMMAND_BY_ID[id](view)
}
