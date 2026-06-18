import {
  defaultKeymap,
  deleteCharBackward,
  history,
  historyKeymap,
  indentWithTab,
  insertNewline,
} from '@codemirror/commands'
import { indentUnit } from '@codemirror/language'
import { markdown, markdownLanguage } from '@codemirror/lang-markdown'
import { GFM } from '@lezer/markdown'
import { EditorState, Prec, type Extension } from '@codemirror/state'
import { drawSelection, keymap, placeholder, type KeyBinding } from '@codemirror/view'
import type { MarkdownSettings } from '@/types/settings'
import { LIST_INDENT_SPACES, MARKDOWN_INDENT } from '@/lib/codemirror/constants'
import { markdownTaskListsFacet } from '@/lib/codemirror/facets'
import {
  previewMarkdownBackspace,
  previewMarkdownEnter,
} from '@/lib/codemirror/markdown-enter'
import { markdownCommandKeymap } from '@/lib/codemirror/markdown-commands'
import { markdownLivePreview } from '@/lib/codemirror/live-preview'
import { stickyEditorTheme } from '@/lib/codemirror/sticky-theme'

const BASE_KEYMAP = [
  ...defaultKeymap.filter((b) => b.key !== 'Mod-/' && b.key !== 'Enter'),
  ...historyKeymap.filter((b) => b.key !== 'Enter'),
]

function editorKeymap(input: KeyBinding[], markdownCommands: boolean): Extension[] {
  const layers: Extension[] = [
    Prec.highest(keymap.of([indentWithTab, ...input])),
  ]
  if (markdownCommands) {
    layers.push(Prec.high(keymap.of(markdownCommandKeymap)))
  }
  layers.push(keymap.of(BASE_KEYMAP))
  return layers
}

function buildSharedCore(
  opts: MarkdownSettings,
  placeholderText: string,
  sourceMode: boolean,
): Extension[] {
  const mdExtensions = opts.taskLists ? [GFM] : []

  return [
    history({ minDepth: 150, newGroupDelay: 500 }),
    markdown({
      base: markdownLanguage,
      extensions: mdExtensions,
      addKeymap: false,
      pasteURLAsLink: !sourceMode,
    }),
    stickyEditorTheme,
    drawSelection(),
    markdownTaskListsFacet.of(opts.taskLists),
    placeholder(placeholderText),
    indentUnit.of(MARKDOWN_INDENT),
    EditorState.tabSize.of(LIST_INDENT_SPACES),
  ]
}

/** Preview: live preview + markdown-smart Enter/Backspace + formatting shortcuts. */
export function buildPreviewExtensions(
  opts: MarkdownSettings,
  placeholderText: string,
): Extension[] {
  return [
    ...buildSharedCore(opts, placeholderText, false),
    markdownLivePreview(),
    ...editorKeymap(
      [
        { key: 'Enter', run: previewMarkdownEnter },
        { key: 'Backspace', run: previewMarkdownBackspace },
      ],
      true,
    ),
  ]
}

/** Source: syntax highlighting only; document is edited as plain text. */
export function buildSourceExtensions(
  opts: MarkdownSettings,
  placeholderText: string,
): Extension[] {
  return [
    ...buildSharedCore(opts, placeholderText, true),
    ...editorKeymap(
      [
        { key: 'Enter', run: insertNewline },
        { key: 'Backspace', run: deleteCharBackward },
      ],
      false,
    ),
  ]
}

export function buildMarkdownExtensions(
  opts: MarkdownSettings,
  placeholderText: string,
  sourceMode = false,
): Extension[] {
  return sourceMode
    ? buildSourceExtensions(opts, placeholderText)
    : buildPreviewExtensions(opts, placeholderText)
}
