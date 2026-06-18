import { EditorSelection, EditorState } from '@codemirror/state'
import { EditorView } from '@codemirror/view'
import { afterEach, describe, expect, it } from 'vitest'
import { markdownEditMode } from '@/lib/codemirror/edit-mode'
import { markdownTaskListsFacet } from '@/lib/codemirror/facets'
import {
  MARKDOWN_MENU_ACTIONS,
  runMarkdownCommand,
  runMarkdownCommandById,
} from '@/lib/codemirror/markdown-commands'
import {
  dispatchMarkdownMenuAction,
  dispatchNoteMenuAction,
  isNoteMenuAction,
  RUST_MARKDOWN_MENU_IDS,
} from '@/lib/menu-action'

function createView(doc: string, taskLists = true) {
  const parent = document.createElement('div')
  document.body.appendChild(parent)
  const state = EditorState.create({
    doc,
    selection: EditorSelection.cursor(doc.length),
    extensions: [markdownTaskListsFacet.of(taskLists), markdownEditMode()],
  })
  return new EditorView({ state, parent })
}

const views: EditorView[] = []

afterEach(() => {
  while (views.length) views.pop()?.destroy()
  document.body.innerHTML = ''
})

function track(view: EditorView) {
  views.push(view)
  return view
}

function select(view: EditorView, from: number, to: number) {
  view.dispatch({ selection: EditorSelection.range(from, to) })
}

function cursor(view: EditorView, pos: number) {
  view.dispatch({ selection: EditorSelection.cursor(pos) })
}

describe('menu action id sync', () => {
  it('matches MARKDOWN_MENU_ACTIONS and Rust menu ids', () => {
    expect([...RUST_MARKDOWN_MENU_IDS].sort()).toEqual([...MARKDOWN_MENU_ACTIONS].sort())
  })
})

describe('dispatchMarkdownMenuAction window isolation', () => {
  it('only updates the editor it is called with', () => {
    const viewA = track(createView('aaa'))
    const viewB = track(createView('bbb'))
    select(viewA, 0, 3)

    expect(dispatchMarkdownMenuAction(viewA, 'fmt_bold')).toBe(true)

    expect(viewA.state.doc.toString()).toBe('**aaa**')
    expect(viewB.state.doc.toString()).toBe('bbb')
  })

  it('documents global-listen failure mode: broadcasting hits every editor', () => {
    const viewA = track(createView('aaa'))
    const viewB = track(createView('bbb'))
    select(viewA, 0, 3)

    for (const view of [viewA, viewB]) {
      dispatchMarkdownMenuAction(view, 'fmt_bold')
    }

    expect(viewA.state.doc.toString()).toBe('**aaa**')
    expect(viewB.state.doc.toString()).toBe('bbb****')
  })

  it('ignores note chrome actions', () => {
    const view = track(createView('x'))
    expect(dispatchMarkdownMenuAction(view, 'close-note')).toBe(false)
    expect(view.state.doc.toString()).toBe('x')
  })
})

describe('dispatchNoteMenuAction', () => {
  it('routes close and pin handlers', () => {
    let closed = false
    let pinned = false
    expect(
      dispatchNoteMenuAction('close-note', {
        onClose: () => {
          closed = true
        },
        onTogglePin: () => {
          pinned = true
        },
      }),
    ).toBe(true)
    expect(closed).toBe(true)
    expect(pinned).toBe(false)

    expect(
      dispatchNoteMenuAction('toggle-pin', {
        onClose: () => {
          closed = false
        },
        onTogglePin: () => {
          pinned = true
        },
      }),
    ).toBe(true)
    expect(pinned).toBe(true)
  })

  it('ignores markdown commands', () => {
    expect(
      dispatchNoteMenuAction('fmt_bold', {
        onClose: () => {},
        onTogglePin: () => {},
      }),
    ).toBe(false)
    expect(isNoteMenuAction('fmt_bold')).toBe(false)
  })
})

describe('inline format commands', () => {
  it('wraps selection without literal placeholder text', () => {
    const view = track(createView('word'))
    select(view, 0, 4)
    runMarkdownCommandById(view, 'fmt_bold')
    expect(view.state.doc.toString()).toBe('**word**')
  })

  it('inserts empty bold markers at cursor (not the word "text")', () => {
    const view = track(createView('hello'))
    cursor(view, 5)
    runMarkdownCommandById(view, 'fmt_bold')
    expect(view.state.doc.toString()).toBe('hello****')
    expect(view.state.doc.toString()).not.toContain('text')
  })

  it('inserts empty code markers (not the word "code")', () => {
    const view = track(createView(''))
    runMarkdownCommandById(view, 'fmt_code')
    expect(view.state.doc.toString()).toBe('``')
    expect(view.state.doc.toString()).not.toContain('code')
  })

  it('unwraps existing bold markers', () => {
    const view = track(createView('**x**'))
    select(view, 2, 3)
    runMarkdownCommandById(view, 'fmt_bold')
    expect(view.state.doc.toString()).toBe('x')
  })

  it.each([
    ['fmt_italic', '*word*'],
    ['fmt_strike', '~~word~~'],
    ['fmt_code', '`word`'],
  ] as const)('wraps selection for %s', (id, expected) => {
    const view = track(createView('word'))
    select(view, 0, 4)
    runMarkdownCommandById(view, id)
    expect(view.state.doc.toString()).toBe(expected)
  })

  it('inserts link with empty label when no selection', () => {
    const view = track(createView(''))
    runMarkdownCommandById(view, 'fmt_link')
    expect(view.state.doc.toString()).toBe('[](url)')
    expect(view.state.doc.toString()).not.toContain('text')
  })

  it('wraps selection in link', () => {
    const view = track(createView('docs'))
    select(view, 0, 4)
    runMarkdownCommandById(view, 'fmt_link')
    expect(view.state.doc.toString()).toBe('[docs](url)')
  })
})

describe('paragraph commands', () => {
  it.each([
    ['para_h1', '# Title'],
    ['para_h2', '## Title'],
    ['para_h3', '### Title'],
    ['para_h4', '#### Title'],
    ['para_h5', '##### Title'],
    ['para_h6', '###### Title'],
  ] as const)('sets %s', (id, expected) => {
    const view = track(createView('Title'))
    cursor(view, 0)
    runMarkdownCommandById(view, id)
    expect(view.state.doc.toString()).toBe(expected)
  })

  it('clears heading via para_paragraph', () => {
    const view = track(createView('## Sub'))
    cursor(view, 0)
    runMarkdownCommandById(view, 'para_paragraph')
    expect(view.state.doc.toString()).toBe('Sub')
  })

  it('promotes heading level', () => {
    const view = track(createView('## Sub'))
    cursor(view, 0)
    runMarkdownCommandById(view, 'para_promote')
    expect(view.state.doc.toString()).toBe('# Sub')
  })

  it('demotes heading level', () => {
    const view = track(createView('# Sub'))
    cursor(view, 0)
    runMarkdownCommandById(view, 'para_demote')
    expect(view.state.doc.toString()).toBe('## Sub')
  })

  it.each([
    ['para_quote', '> item'],
    ['para_ordered', '1. item'],
    ['para_bullet', '- item'],
  ] as const)('toggles %s', (id, expected) => {
    const view = track(createView('item'))
    cursor(view, 0)
    runMarkdownCommandById(view, id)
    expect(view.state.doc.toString()).toBe(expected)
  })

  it('toggles task list when enabled', () => {
    const view = track(createView('todo', true))
    cursor(view, 0)
    runMarkdownCommandById(view, 'para_task')
    expect(view.state.doc.toString()).toBe('- [ ] todo')
  })

  it('degrades task list to bullet when facet disabled', () => {
    const view = track(createView('todo', false))
    cursor(view, 0)
    runMarkdownCommandById(view, 'para_task')
    expect(view.state.doc.toString()).toBe('- todo')
  })

  it('inserts fenced code block on empty selection', () => {
    const view = track(createView(''))
    runMarkdownCommandById(view, 'para_codeblock')
    expect(view.state.doc.toString()).toBe('```\n\n```')
  })

  it('wraps selection in code block', () => {
    const view = track(createView('code'))
    select(view, 0, 4)
    runMarkdownCommandById(view, 'para_codeblock')
    expect(view.state.doc.toString()).toBe('```\ncode\n```')
  })

  it('inserts horizontal rule on empty line', () => {
    const view = track(createView(''))
    runMarkdownCommandById(view, 'para_hr')
    expect(view.state.doc.toString()).toBe('---')
  })

  it('inserts paragraph above', () => {
    const view = track(createView('line'))
    cursor(view, 0)
    runMarkdownCommandById(view, 'para_insert_above')
    expect(view.state.doc.toString()).toBe('\nline')
  })

  it('inserts paragraph below', () => {
    const view = track(createView('line'))
    cursor(view, 4)
    runMarkdownCommandById(view, 'para_insert_below')
    expect(view.state.doc.toString()).toBe('line\n')
  })
})

describe('runMarkdownCommand (menu path)', () => {
  it('invokes a handler for every registered menu id without throwing', () => {
    for (const id of MARKDOWN_MENU_ACTIONS) {
      const view = track(createView('plain'))
      cursor(view, 0)
      view.focus = () => view
      runMarkdownCommand(view, id)
      expect(view.state.doc.length).toBeGreaterThan(0)
    }
  })

  it('enters edit mode before applying command', () => {
    const view = track(createView('z'))
    select(view, 0, 1)
    view.focus = () => view
    runMarkdownCommand(view, 'fmt_bold')
    expect(view.state.doc.toString()).toBe('**z**')
  })
})

describe('multi-line selection', () => {
  it('applies heading to all selected lines', () => {
    const view = track(createView('a\nb'))
    select(view, 0, 3)
    runMarkdownCommandById(view, 'para_h1')
    expect(view.state.doc.toString()).toBe('# a\n# b')
  })
})
