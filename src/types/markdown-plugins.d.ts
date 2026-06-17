declare module 'markdown-it-task-lists' {
  import type MarkdownIt from 'markdown-it'
  function taskLists(md: MarkdownIt, options?: { enabled?: boolean }): void
  export default taskLists
}

declare module 'markdown-it-typographer' {
  import type MarkdownIt from 'markdown-it'
  function typographer(md: MarkdownIt): void
  export default typographer
}
