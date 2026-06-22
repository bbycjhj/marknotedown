/** Must stay in sync with `src-tauri/src/app_menu.rs` menu item ids. */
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
