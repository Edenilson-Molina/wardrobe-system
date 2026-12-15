import type { MarkdownOptions } from 'vitepress'
import taskLists from 'markdown-it-task-lists'

export const markdown: MarkdownOptions = {
  config: (md) => {
    md.use(taskLists, { enabled: true, label: true })
  },
}
