import { afterEach, describe, expect, it } from 'vitest'
import { Compartment, EditorSelection, EditorState } from '@codemirror/state'
import { EditorView, runScopeHandlers } from '@codemirror/view'
import {
  buildPreviewExtensions,
  buildSourceExtensions,
} from '@/lib/codemirror/extensions'
import {
  isMarkdownSourceMode,
  toggleSourceMode,
  markdownEditMode,
} from '@/lib/codemirror/edit-mode'
import { modeCompartmentReconfigure } from '@/lib/codemirror/facets'
import { previewMarkdownEnter } from '@/lib/codemirror/markdown-enter'

const MARKDOWN_OPTS = { taskLists: true, typographer: false }
const PLACEHOLDER = 'placeholder'

function pressEnter(view: EditorView) {
  return runScopeHandlers(
    view,
    new KeyboardEvent('keydown', {
      key: 'Enter',
      code: 'Enter',
      keyCode: 13,
      which: 13,
      bubbles: true,
      cancelable: true,
    }),
    'editor',
  )
}

function createEditor(doc: string, pos = doc.length, sourceMode = false) {
  const parent = document.createElement('div')
  document.body.appendChild(parent)
  const view = new EditorView({
    parent,
    state: EditorState.create({
      doc,
      selection: EditorSelection.cursor(pos),
      extensions: [
        markdownEditMode(),
        ...(sourceMode
          ? buildSourceExtensions(MARKDOWN_OPTS, PLACEHOLDER)
          : buildPreviewExtensions(MARKDOWN_OPTS, PLACEHOLDER)),
      ],
    }),
  })
  return view
}

function createLiveEditor(doc: string, pos = doc.length) {
  const parent = document.createElement('div')
  document.body.appendChild(parent)
  const compartment = new Compartment()
  const view = new EditorView({
    parent,
    state: EditorState.create({
      doc,
      selection: EditorSelection.cursor(pos),
      extensions: [
        markdownEditMode(),
        modeCompartmentReconfigure.of((source) =>
          compartment.reconfigure(
            source
              ? buildSourceExtensions(MARKDOWN_OPTS, PLACEHOLDER)
              : buildPreviewExtensions(MARKDOWN_OPTS, PLACEHOLDER),
          ),
        ),
        compartment.of(buildPreviewExtensions(MARKDOWN_OPTS, PLACEHOLDER)),
      ],
    }),
  })
  return view
}

function typeText(view: EditorView, text: string) {
  for (const ch of text) {
    const pos = view.state.selection.main.head
    view.dispatch({
      changes: { from: pos, to: pos, insert: ch },
      selection: EditorSelection.cursor(pos + 1),
      userEvent: 'input.type',
    })
  }
}

const views: EditorView[] = []

afterEach(() => {
  while (views.length) views.pop()?.destroy()
  document.body.innerHTML = ''
})

describe('source mode Enter', () => {
  it('appends a newline after typed *asd*', () => {
    const view = createEditor('', undefined, true)
    views.push(view)
    typeText(view, '*asd*')
    expect(pressEnter(view)).toBe(true)
    expect(view.state.doc.toString()).toBe('*asd*\n')
  })

  it('toggleSourceMode swaps extensions atomically', () => {
    const doc = '*asd*'
    const view = createLiveEditor(doc)
    views.push(view)

    toggleSourceMode(view)
    expect(isMarkdownSourceMode(view.state)).toBe(true)
    expect(pressEnter(view)).toBe(true)
    expect(view.state.doc.toString()).toBe('*asd*\n')
  })

  it('toggleSourceMode works after Escape blurs the editor', () => {
    const view = createLiveEditor('*asd*')
    views.push(view)

    view.contentDOM.focus()
    expect(runScopeHandlers(
      view,
      new KeyboardEvent('keydown', { key: 'Escape', code: 'Escape', bubbles: true, cancelable: true }),
      'editor',
    )).toBe(true)
    expect(view.hasFocus).toBe(false)

    window.dispatchEvent(
      new KeyboardEvent('keydown', { key: '/', code: 'Slash', metaKey: true, bubbles: true, cancelable: true }),
    )
    expect(isMarkdownSourceMode(view.state)).toBe(true)
    expect(view.hasFocus).toBe(true)
  })
})

describe('preview mode Enter', () => {
  it('does not split *asd* when cursor is before the hidden closing mark', () => {
    const view = createEditor('*asd*', 4, false)
    views.push(view)
    expect(previewMarkdownEnter(view)).toBe(true)
    expect(view.state.doc.toString()).toBe('*asd*\n')
  })

  it('appends a newline after typed *asd* with cursor before closing mark', () => {
    const view = createEditor('', undefined, false)
    views.push(view)
    typeText(view, '*asd*')
    view.dispatch({ selection: EditorSelection.cursor(view.state.doc.length - 1) })
    expect(pressEnter(view)).toBe(true)
    expect(view.state.doc.toString()).toBe('*asd*\n')
  })

  it('continues bullet lists', () => {
    const view = createEditor('* item', undefined, false)
    views.push(view)
    expect(pressEnter(view)).toBe(true)
    expect(view.state.doc.toString()).toBe('* item\n* ')
  })
})
