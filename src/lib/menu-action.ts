import type { UnlistenFn } from '@tauri-apps/api/event'
import { getCurrentWindow } from '@tauri-apps/api/window'
import type { EditorView } from '@codemirror/view'
import {
  isMarkdownMenuAction,
  runMarkdownCommand,
  type MarkdownMenuActionId,
} from '@/lib/codemirror/markdown-commands'

export const MENU_ACTION_EVENT = 'menu-action' as const

/** Note chrome actions (handled in NoteSticky, not the editor). */
export const NOTE_MENU_ACTIONS = ['close-note', 'toggle-pin'] as const
export type NoteMenuAction = (typeof NOTE_MENU_ACTIONS)[number]

export function isNoteMenuAction(payload: string): payload is NoteMenuAction {
  return (NOTE_MENU_ACTIONS as readonly string[]).includes(payload)
}

/**
 * Listen for menu-action on the **current webview window only**.
 * Global `listen()` receives events emitted to every window — never use it here.
 */
export async function listenWindowMenuAction<T>(
  handler: (payload: T) => void,
): Promise<UnlistenFn> {
  const window = getCurrentWindow()
  return window.listen<T>(MENU_ACTION_EVENT, (event) => {
    handler(event.payload)
  })
}

/** Run a markdown format/paragraph command on this window's editor. */
export function dispatchMarkdownMenuAction(
  view: EditorView | null,
  payload: string,
): boolean {
  if (!view || !isMarkdownMenuAction(payload)) return false
  return runMarkdownCommand(view, payload)
}

export function dispatchNoteMenuAction(
  payload: string,
  handlers: {
    onClose: () => void
    onTogglePin: () => void
  },
): boolean {
  if (payload === 'close-note') {
    handlers.onClose()
    return true
  }
  if (payload === 'toggle-pin') {
    handlers.onTogglePin()
    return true
  }
  return false
}

/** Must stay in sync with `src-tauri/src/app_menu.rs` menu item ids. */
export const RUST_MARKDOWN_MENU_IDS: readonly MarkdownMenuActionId[] = [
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
