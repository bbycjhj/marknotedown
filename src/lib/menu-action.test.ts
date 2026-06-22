import { describe, expect, it, vi } from 'vitest'
import {
  dispatchNoteMenuAction,
  isMarkdownMenuAction,
  isNoteMenuAction,
  MARKDOWN_MENU_ACTIONS,
} from '@/lib/menu-action'
import { dispatchMilkdownMenuAction } from '@/lib/milkdown/menu-commands'

describe('markdown menu ids', () => {
  it('recognizes rust menu ids', () => {
    for (const id of MARKDOWN_MENU_ACTIONS) {
      expect(isMarkdownMenuAction(id)).toBe(true)
    }
  })

  it('rejects note chrome actions', () => {
    expect(isMarkdownMenuAction('close-note')).toBe(false)
    expect(isMarkdownMenuAction('toggle-pin')).toBe(false)
  })
})

describe('dispatchNoteMenuAction', () => {
  it('routes close and pin handlers', () => {
    const onClose = vi.fn()
    const onTogglePin = vi.fn()

    expect(
      dispatchNoteMenuAction('close-note', { onClose, onTogglePin }),
    ).toBe(true)
    expect(onClose).toHaveBeenCalledOnce()

    expect(
      dispatchNoteMenuAction('toggle-pin', { onClose, onTogglePin }),
    ).toBe(true)
    expect(onTogglePin).toHaveBeenCalledOnce()
  })

  it('ignores markdown menu ids', () => {
    const onClose = vi.fn()
    const onTogglePin = vi.fn()
    expect(
      dispatchNoteMenuAction('fmt_bold', { onClose, onTogglePin }),
    ).toBe(false)
    expect(onClose).not.toHaveBeenCalled()
    expect(onTogglePin).not.toHaveBeenCalled()
  })
})

describe('isNoteMenuAction', () => {
  it('matches note chrome ids only', () => {
    expect(isNoteMenuAction('close-note')).toBe(true)
    expect(isNoteMenuAction('fmt_bold')).toBe(false)
  })
})

describe('dispatchMilkdownMenuAction', () => {
  it('returns false without an editor instance', () => {
    expect(dispatchMilkdownMenuAction(null, 'fmt_bold')).toBe(false)
    expect(dispatchMilkdownMenuAction(null, 'close-note')).toBe(false)
  })
})
