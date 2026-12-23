import { getEnv } from './env'
import { renderPaper } from './template'
import type { Paper } from './types'

export async function importPaper(paper: Paper, bookId: string): Promise<void> {
  const env = getEnv()
  const notes = env.localDB.notes
  const noteId = await notes.createId()
  const now = Date.now()
  await notes.put({
    _id: noteId,
    doctype: 'markdown',
    bookId,
    title: paper.title,
    body: renderPaper(paper),
    createdAt: now,
    updatedAt: now,
    timestamp: now,
    status: 'active',
    share: 'private',
    numOfTasks: 0,
    numOfCheckedTasks: 0,
    pinned: false,
    tags: []
  })
  env.commands.dispatch(document.body, 'core:open-note', { noteId })
}
