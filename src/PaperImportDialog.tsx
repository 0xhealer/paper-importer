import { useEffect, useState } from 'react'
import { useModal } from 'inkdrop'
import type { Dialog as DialogClass } from '@inkdropapp/types'
import { getEnv } from './env'
import { fetchPaper } from './arxiv'
import { importPaper } from './importer'

export function PaperImportDialog() {
  const { state, show, close } = useModal()
  const env = getEnv()
  const Dialog = env.components.getComponentClass('Dialog') as DialogClass
  const [input, setInput] = useState('')
  const [books, setBooks] = useState<{ _id: string; name: string }[]>([])
  const [bookId, setBookId] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    const sub = env.commands.add(document.body, { 'paper-importer:import': show })
    return () => sub.dispose()
  }, [env, show])

  useEffect(() => {
    if (!state.visible) return
    let cancelled = false
    setInput('')
    setError('')
    setBooks([])
    setBookId('')
    async function loadBooks() {
      try {
        const available = await env.localDB.books.all()
        if (cancelled) return
        const { queryContext } = env.store.getState()
        const selected = queryContext.mode === 'book' ? queryContext.bookId : ''
        setBooks(available)
        setBookId(available.find(book => book._id === selected)?._id ?? available[0]?._id ?? '')
        if (!available.length) setError('Create a notebook before importing a paper.')
      } catch (err) {
        if (!cancelled) setError(err instanceof Error ? err.message : String(err))
      }
    }
    void loadBooks()
    return () => { cancelled = true }
  }, [env, state.visible])

  const disabled = loading || !input.trim() || !bookId
  async function submit() {
    if (disabled) return
    setLoading(true)
    setError('')
    try {
      await importPaper(await fetchPaper(input), bookId)
      close()
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err))
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog {...state} onBackdropClick={loading ? undefined : close} onEscKeyDown={loading ? undefined : close}>
      <Dialog.Title>Import from arXiv</Dialog.Title>
      <Dialog.Content>
        <form id="paper-importer-form" className="ui form" onSubmit={event => { event.preventDefault(); void submit() }}>
          <div className="field">
            <label htmlFor="paper-importer-id">arXiv ID or URL</label>
            <input id="paper-importer-id" value={input} disabled={loading} placeholder="1703.06870" onChange={event => setInput(event.target.value)} />
          </div>
          <div className="field">
            <label htmlFor="paper-importer-book">Notebook</label>
            <select id="paper-importer-book" value={bookId} disabled={loading || !books.length} onChange={event => setBookId(event.target.value)}>
              {books.map(book => <option key={book._id} value={book._id}>{book.name}</option>)}
            </select>
          </div>
          {loading && <p role="status">Importing paper…</p>}
          {error && <p role="alert">{error}</p>}
        </form>
      </Dialog.Content>
      <Dialog.Actions>
        <button className="ui button" disabled={loading} onClick={close}>Cancel</button>
        <button className="ui primary button" form="paper-importer-form" type="submit" disabled={disabled}>Import</button>
      </Dialog.Actions>
    </Dialog>
  )
}
