import type { UnlistenFn } from '@tauri-apps/api/event'
import { getCurrentWindow } from '@tauri-apps/api/window'
import {
  isMarkdownMenuAction,
  MARKDOWN_MENU_ACTIONS,
  type MarkdownMenuActionId,
} from '@/lib/milkdown/markdown-menu-ids'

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

export { isMarkdownMenuAction, MARKDOWN_MENU_ACTIONS, type MarkdownMenuActionId }

/** Must stay in sync with `src-tauri/src/app_menu.rs` menu item ids. */
export const RUST_MARKDOWN_MENU_IDS: readonly MarkdownMenuActionId[] = MARKDOWN_MENU_ACTIONS
