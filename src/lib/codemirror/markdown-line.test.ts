import { describe, expect, it } from 'vitest'
import {
  applyHeadingLevel,
  applyParagraph,
  formatLine,
  parseLine,
  toggleLineKind,
} from '@/lib/codemirror/markdown-line'

describe('parseLine', () => {
  it('parses ATX headings', () => {
    expect(parseLine('## Title')).toEqual({
      indent: '',
      kind: 'heading',
      headingLevel: 2,
      content: 'Title',
    })
  })

  it('parses task list lines', () => {
    expect(parseLine('- [x] done')).toEqual({
      indent: '',
      kind: 'task',
      headingLevel: 0,
      content: 'done',
    })
  })

  it('parses bullet before task pattern would match task', () => {
    expect(parseLine('- item')).toEqual({
      indent: '',
      kind: 'bullet',
      headingLevel: 0,
      content: 'item',
    })
  })

  it('parses ordered lists', () => {
    expect(parseLine('  2. step')).toEqual({
      indent: '  ',
      kind: 'ordered',
      headingLevel: 0,
      content: 'step',
    })
  })

  it('parses blockquotes', () => {
    expect(parseLine('> quote')).toEqual({
      indent: '',
      kind: 'blockquote',
      headingLevel: 0,
      content: 'quote',
    })
  })

  it('parses plain paragraphs with indent', () => {
    expect(parseLine('  plain')).toEqual({
      indent: '  ',
      kind: 'paragraph',
      headingLevel: 0,
      content: 'plain',
    })
  })
})

describe('formatLine', () => {
  it('round-trips heading lines', () => {
    const line = '### Section'
    expect(formatLine(parseLine(line))).toBe(line)
  })

  it('round-trips task lines as unchecked', () => {
    const line = '- [ ] todo'
    expect(formatLine(parseLine(line))).toBe(line)
  })
})

describe('applyHeadingLevel', () => {
  it('converts paragraph to heading', () => {
    expect(applyHeadingLevel('hello', 1)).toBe('# hello')
  })

  it('changes heading level', () => {
    expect(applyHeadingLevel('## hi', 4)).toBe('#### hi')
  })
})

describe('applyParagraph', () => {
  it('strips heading markers', () => {
    expect(applyParagraph('## Title')).toBe('Title')
  })

  it('strips list prefix', () => {
    expect(applyParagraph('- item')).toBe('item')
  })
})

describe('toggleLineKind', () => {
  it('adds blockquote prefix', () => {
    expect(toggleLineKind('text', 'blockquote')).toBe('> text')
  })

  it('removes blockquote on second toggle', () => {
    expect(toggleLineKind('> text', 'blockquote')).toBe('text')
  })

  it('switches to task list', () => {
    expect(toggleLineKind('item', 'task')).toBe('- [ ] item')
  })

  it('switches to ordered list', () => {
    expect(toggleLineKind('step', 'ordered')).toBe('1. step')
  })
})
