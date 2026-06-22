import { describe, expect, it } from 'vitest'
import { deriveTitle } from '@/lib/note-title'
import { UI_ZH } from '@/constants/ui-zh'

describe('deriveTitle', () => {
  it('uses first ATX H1', () => {
    expect(deriveTitle('# 购物清单\n- milk')).toBe('购物清单')
  })

  it('falls back to first non-empty line when no H1', () => {
    expect(deriveTitle('## not h1\nhello')).toBe('hello')
  })

  it('falls through empty H1 to first non-empty line', () => {
    expect(deriveTitle('# \n\nbody only')).toBe('body only')
  })

  it('returns untitled for empty content', () => {
    expect(deriveTitle('')).toBe(UI_ZH.window.untitled)
  })

  it('truncates long fallback lines', () => {
    const long = 'a'.repeat(25)
    expect(deriveTitle(long)).toBe(`${'a'.repeat(20)}…`)
  })

  it('scans line-by-line without requiring trailing newline', () => {
    expect(deriveTitle('# Title')).toBe('Title')
  })

  it('strips inline markdown from fallback lines (milkdown serialization)', () => {
    expect(deriveTitle('**bold**')).toBe('bold')
    expect(deriveTitle('*italic*')).toBe('italic')
    expect(deriveTitle('`code`')).toBe('code')
  })

  it('strips list markers from fallback lines', () => {
    expect(deriveTitle('- milk')).toBe('milk')
    expect(deriveTitle('1. first')).toBe('first')
    expect(deriveTitle('- [ ] todo')).toBe('todo')
  })

  it('strips inline markdown from H1', () => {
    expect(deriveTitle('# **购物清单**')).toBe('购物清单')
  })

  it('ignores milkdown hard-break html as empty content', () => {
    expect(deriveTitle('<br />')).toBe(UI_ZH.window.untitled)
    expect(deriveTitle('<br />\n')).toBe(UI_ZH.window.untitled)
  })
})
