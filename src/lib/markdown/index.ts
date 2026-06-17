import MarkdownIt from 'markdown-it'
import taskLists from 'markdown-it-task-lists'
import typographer from 'markdown-it-typographer'
import type { MarkdownSettings } from '@/types/settings'

export function createMarkdownIt(opts: MarkdownSettings): MarkdownIt {
  const md = new MarkdownIt({
    html: false,
    linkify: true,
    breaks: true,
  })

  if (opts.taskLists) {
    md.use(taskLists, { enabled: true })
  }
  if (opts.typographer) {
    md.use(typographer)
  }

  return md
}
