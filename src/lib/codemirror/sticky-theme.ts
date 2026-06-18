import { EditorView } from '@codemirror/view'

export const stickyEditorTheme = EditorView.theme(
  {
    '&': {
      height: '100%',
      fontSize: '15px',
      lineHeight: '1.6',
      fontFamily: "'PingFang SC', 'Microsoft YaHei', system-ui, sans-serif",
      color: 'var(--sticky-text)',
      backgroundColor: 'transparent',
    },
    '.cm-scroller': {
      overflow: 'auto',
      fontFamily: 'inherit',
      lineHeight: 'inherit',
    },
    '.cm-content': {
      padding: '12px',
      minHeight: '100%',
    },
    '.cm-line': {
      padding: '0',
    },
    '.cm-cursor, .cm-dropCursor': {
      borderLeftColor: 'var(--sticky-text)',
    },
    '&[data-editing="false"] .cm-cursor, &[data-editing="false"] .cm-dropCursor': {
      display: 'none',
    },
    '&[data-editing="false"] .cm-selectionBackground': {
      backgroundColor: 'transparent !important',
    },
    '&.cm-focused .cm-selectionBackground, .cm-selectionBackground': {
      backgroundColor: 'rgba(0, 0, 0, 0.12) !important',
    },
    '.cm-gutters': {
      display: 'none',
    },
    '.cm-activeLine': {
      backgroundColor: 'transparent',
    },
    '.cm-md-h1': { fontSize: '1.75em', fontWeight: '600', color: '#222' },
    '.cm-md-h2': { fontSize: '1.45em', fontWeight: '600', color: '#222' },
    '.cm-md-h3': { fontSize: '1.25em', fontWeight: '600', color: '#222' },
    '.cm-md-h4': { fontSize: '1.1em', fontWeight: '600', color: '#222' },
    '.cm-md-h5': { fontSize: '1em', fontWeight: '600', color: '#222' },
    '.cm-md-h6': { fontSize: '0.92em', fontWeight: '600', color: '#444' },
    '.cm-md-strong': { fontWeight: '600' },
    '.cm-md-em': { fontStyle: 'italic' },
    '.cm-md-strike': { textDecoration: 'line-through', opacity: '0.75' },
    '.cm-md-inline-code': {
      fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
      fontSize: '0.92em',
      background: 'rgba(0, 0, 0, 0.06)',
      borderRadius: '3px',
      padding: '0.05em 0.2em',
    },
    '.cm-md-fenced': {
      fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
      background: 'rgba(0, 0, 0, 0.04)',
      borderRadius: '4px',
      display: 'block',
      padding: '0.2em 0',
    },
    '.cm-md-blockquote': {
      color: '#555',
      borderLeft: '3px solid rgba(0, 0, 0, 0.15)',
      paddingLeft: '0.6em',
    },
    '.cm-md-link': {
      color: '#1565c0',
      textDecoration: 'underline',
      textUnderlineOffset: '2px',
    },
    '.cm-md-hr': {
      display: 'block',
      borderTop: '1px solid rgba(0, 0, 0, 0.2)',
      margin: '0.6em 0',
    },
    '.cm-md-list-marker': {
      display: 'inline-block',
      minWidth: '2ch',
      textAlign: 'left',
      userSelect: 'none',
    },
    '.cm-md-list-line': {
      listStyle: 'none',
    },
    '.cm-md-task-checkbox': {
      margin: '0 0.35em 0 0',
      accentColor: 'var(--sticky-pin-active, #e6a817)',
      verticalAlign: 'middle',
      cursor: 'pointer',
    },
    '&[data-source-mode="true"]': {
      fontFamily:
        'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", monospace',
      fontSize: '14px',
      lineHeight: '1.55',
    },
  },
  { dark: false },
)
