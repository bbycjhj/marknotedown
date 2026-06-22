import type { Crepe } from '@milkdown/crepe'
import type { Ctx } from '@milkdown/kit/ctx'
import { editorViewCtx } from '@milkdown/kit/core'
import {
  createCodeBlockCommand,
  insertHrCommand,
  paragraphSchema,
  toggleEmphasisCommand,
  toggleInlineCodeCommand,
  toggleStrongCommand,
  turnIntoTextCommand,
  wrapInBlockquoteCommand,
  wrapInBulletListCommand,
  wrapInHeadingCommand,
  wrapInOrderedListCommand,
} from '@milkdown/kit/preset/commonmark'
import { toggleLinkCommand as openLinkTooltipCommand } from '@milkdown/kit/component/link-tooltip'
import { toggleStrikethroughCommand } from '@milkdown/kit/preset/gfm'
import { callCommand } from '@milkdown/kit/utils'
import { TextSelection } from '@milkdown/kit/prose/state'
import {
  isMarkdownMenuAction,
  type MarkdownMenuActionId,
} from '@/lib/milkdown/markdown-menu-ids'

export type { MarkdownMenuActionId } from '@/lib/milkdown/markdown-menu-ids'
export { isMarkdownMenuAction, MARKDOWN_MENU_ACTIONS } from '@/lib/milkdown/markdown-menu-ids'

export interface MilkdownMenuOptions {
  taskLists?: boolean
}

let lastMenuCommand: {
  crepe: Crepe | null
  id: MarkdownMenuActionId | null
  at: number
} = { crepe: null, id: null, at: 0 }

function focusEditor(ctx: Ctx): boolean {
  ctx.get(editorViewCtx).focus()
  return true
}

function runAction(crepe: Crepe, action: (ctx: Ctx) => boolean): boolean {
  try {
    return crepe.editor.action(action)
  } catch {
    return false
  }
}

function insertParagraphRelative(ctx: Ctx, direction: 'above' | 'below'): boolean {
  const view = ctx.get(editorViewCtx)
  const { state } = view
  const { $from } = state.selection
  const depth = $from.depth
  const insertPos = direction === 'above' ? $from.before(depth) : $from.after(depth)
  const paragraph = paragraphSchema.type(ctx).create()
  const tr = state.tr.insert(insertPos, paragraph)
  const selectionPos = direction === 'above' ? insertPos + 1 : insertPos + paragraph.nodeSize - 1
  tr.setSelection(TextSelection.near(tr.doc.resolve(selectionPos)))
  view.dispatch(tr)
  return true
}

function headingLevelAtSelection(ctx: Ctx): number | null {
  const { $from } = ctx.get(editorViewCtx).state.selection
  for (let depth = $from.depth; depth > 0; depth--) {
    const node = $from.node(depth)
    if (node.type.name === 'heading') {
      return node.attrs.level as number
    }
  }
  return null
}

function promoteHeading(ctx: Ctx): boolean {
  const level = headingLevelAtSelection(ctx)
  if (level == null || level <= 1) return false
  return callCommand(wrapInHeadingCommand.key, level - 1)(ctx)
}

function demoteHeading(ctx: Ctx): boolean {
  const level = headingLevelAtSelection(ctx)
  if (level == null || level >= 6) return false
  return callCommand(wrapInHeadingCommand.key, level + 1)(ctx)
}

function wrapInTaskList(ctx: Ctx): boolean {
  if (!callCommand(wrapInBulletListCommand.key)(ctx)) return false

  const view = ctx.get(editorViewCtx)
  const { state } = view
  const { $from } = state.selection
  let tr = state.tr
  let changed = false

  for (let depth = $from.depth; depth > 0; depth--) {
    const node = $from.node(depth)
    if (node.type.name !== 'list_item' || node.attrs.checked != null) continue
    const pos = $from.before(depth)
    tr = tr.setNodeMarkup(pos, undefined, { ...node.attrs, checked: false })
    changed = true
    break
  }

  if (changed) view.dispatch(tr)
  return true
}

type MenuRunner = (ctx: Ctx, options: MilkdownMenuOptions) => boolean

const MENU_RUNNERS: Record<MarkdownMenuActionId, MenuRunner> = {
  fmt_bold: (ctx) => callCommand(toggleStrongCommand.key)(ctx),
  fmt_italic: (ctx) => callCommand(toggleEmphasisCommand.key)(ctx),
  fmt_code: (ctx) => callCommand(toggleInlineCodeCommand.key)(ctx),
  fmt_strike: (ctx) => callCommand(toggleStrikethroughCommand.key)(ctx),
  fmt_link: (ctx) => callCommand(openLinkTooltipCommand.key)(ctx),
  para_h1: (ctx) => callCommand(wrapInHeadingCommand.key, 1)(ctx),
  para_h2: (ctx) => callCommand(wrapInHeadingCommand.key, 2)(ctx),
  para_h3: (ctx) => callCommand(wrapInHeadingCommand.key, 3)(ctx),
  para_h4: (ctx) => callCommand(wrapInHeadingCommand.key, 4)(ctx),
  para_h5: (ctx) => callCommand(wrapInHeadingCommand.key, 5)(ctx),
  para_h6: (ctx) => callCommand(wrapInHeadingCommand.key, 6)(ctx),
  para_paragraph: (ctx) => callCommand(turnIntoTextCommand.key)(ctx),
  para_promote: (ctx) => promoteHeading(ctx),
  para_demote: (ctx) => demoteHeading(ctx),
  para_quote: (ctx) => callCommand(wrapInBlockquoteCommand.key)(ctx),
  para_ordered: (ctx) => callCommand(wrapInOrderedListCommand.key)(ctx),
  para_bullet: (ctx) => callCommand(wrapInBulletListCommand.key)(ctx),
  para_task: (ctx, options) =>
    options.taskLists ? wrapInTaskList(ctx) : callCommand(wrapInBulletListCommand.key)(ctx),
  para_codeblock: (ctx) => callCommand(createCodeBlockCommand.key)(ctx),
  para_hr: (ctx) => callCommand(insertHrCommand.key)(ctx),
  para_insert_above: (ctx) => insertParagraphRelative(ctx, 'above'),
  para_insert_below: (ctx) => insertParagraphRelative(ctx, 'below'),
}

export function dispatchMilkdownMenuAction(
  crepe: Crepe | null,
  payload: string,
  options: MilkdownMenuOptions = {},
): boolean {
  if (!crepe || !isMarkdownMenuAction(payload)) return false

  const now = Date.now()
  if (
    lastMenuCommand.crepe === crepe &&
    lastMenuCommand.id === payload &&
    now - lastMenuCommand.at < 80
  ) {
    return true
  }
  lastMenuCommand = { crepe, id: payload, at: now }

  const runner = MENU_RUNNERS[payload]
  const ok = runAction(crepe, (ctx) => {
    focusEditor(ctx)
    return runner(ctx, options)
  })

  if (ok) {
    queueMicrotask(() => {
      runAction(crepe, focusEditor)
    })
  }

  return ok
}
