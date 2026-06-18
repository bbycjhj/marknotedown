import { defaultKeymap, history, historyKeymap, indentWithTab } from '@codemirror/commands'
import { indentUnit } from '@codemirror/language'
import { markdown, markdownLanguage } from '@codemirror/lang-markdown'
import { GFM } from '@lezer/markdown'
import { EditorState, Prec, type Extension } from '@codemirror/state'
import { drawSelection, keymap, placeholder } from '@codemirror/view'
import type { MarkdownSettings } from '@/types/settings'
import { LIST_INDENT_SPACES, MARKDOWN_INDENT } from '@/lib/codemirror/constants'
import { markdownTaskListsFacet } from '@/lib/codemirror/facets'
import { markdownEditMode } from '@/lib/codemirror/edit-mode'
import { markdownCommandKeymap } from '@/lib/codemirror/markdown-commands'
import { markdownLivePreview } from '@/lib/codemirror/live-preview'
import { stickyEditorTheme } from '@/lib/codemirror/sticky-theme'

export function buildMarkdownExtensions(
  opts: MarkdownSettings,
  placeholderText: string,
): Extension[] {
  const mdExtensions = opts.taskLists ? [GFM] : []

  return [
    history(),
    markdown({
      base: markdownLanguage,
      extensions: mdExtensions,
    }),
    stickyEditorTheme,
    drawSelection(),
    markdownTaskListsFacet.of(opts.taskLists),
    markdownEditMode(),
    markdownLivePreview(),
    placeholder(placeholderText),
    Prec.highest(keymap.of([indentWithTab])),
    Prec.high(keymap.of(markdownCommandKeymap)),
    keymap.of([...defaultKeymap, ...historyKeymap]),
    indentUnit.of(MARKDOWN_INDENT),
    EditorState.tabSize.of(LIST_INDENT_SPACES),
  ]
}
