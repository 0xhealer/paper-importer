import type { Paper } from './types'

export function extractArxivId(input: string): string {
  const text = input.trim()
  const url = /^https?:\/\/(?:www\.)?arxiv\.org\/(?:abs|pdf)\/([^?#]+?)(?:\.pdf)?\/?(?:[?#].*)?$/i.exec(text)
  const id = url?.[1] ?? text
  // Modern YYMM.number IDs and the older archive/YYMMnnn format.
  if (!/^(?:\d{2}(?:0[1-9]|1[0-2])\.\d{4,5}|[a-z][a-z.-]*\/\d{2}(?:0[1-9]|1[0-2])\d{3})(?:v[1-9]\d*)?$/i.test(id)) {
    throw new Error('Enter a valid arXiv ID or paper URL.')
  }
  return id
}

async function fetchFeed(url: URL): Promise<string> {
  const signal = AbortSignal.timeout(15000)
  try {
    const response = await fetch(url, { signal })
    if (!response.ok) throw new Error(`HTTP ${response.status}`)
    return await response.text()
  } catch (err) {
    // arXiv can omit CORS headers. Inkdrop 6.5's Electron renderer still
    // exposes Node built-ins; use HTTPS only when browser fetch is blocked.
    const host = globalThis as typeof globalThis & { require?: (name: 'node:https') => typeof import('node:https') }
    if (!(err instanceof TypeError) || !host.require) throw err
    const https = host.require('node:https')
    return new Promise((resolve, reject) => {
      const request = https.get(url, { signal }, response => {
        const status = response.statusCode ?? 0
        if (status < 200 || status >= 300) {
          response.resume()
          reject(new Error(`HTTP ${status}`))
          return
        }
        const chunks: string[] = []
        response.setEncoding('utf8')
        response.on('data', (chunk: string) => chunks.push(chunk))
        response.on('error', reject)
        response.on('end', () => resolve(chunks.join('')))
      })
      request.on('error', reject)
    })
  }
}

export async function fetchPaper(input: string): Promise<Paper> {
  const id = extractArxivId(input)
  const url = new URL('https://export.arxiv.org/api/query')
  url.searchParams.set('id_list', id)
  const xml = new DOMParser().parseFromString(await fetchFeed(url), 'application/xml')
  if (xml.querySelector('parsererror') || xml.documentElement.localName !== 'feed') {
    throw new Error('arXiv returned an invalid XML feed.')
  }
  const entry = xml.querySelector('feed > entry')
  if (!entry) throw new Error(`No paper found for ${id}.`)

  function requiredText(element: Element | null, field: string): string {
    const text = element?.textContent?.trim().replace(/\s+/g, ' ')
    if (!text) throw new Error(`arXiv returned a paper without ${field}.`)
    return text
  }
  const paperId = extractArxivId(requiredText(entry.querySelector('id'), 'an ID'))
  if (paperId !== id && paperId.replace(/v\d+$/, '') !== id) {
    throw new Error(`arXiv did not return the requested paper: ${id}.`)
  }
  const authors = Array.from(entry.querySelectorAll('author'), author =>
    requiredText(author.querySelector('name'), 'an author name')
  )
  if (!authors.length) throw new Error('arXiv returned a paper without authors.')

  return {
    id: paperId,
    title: requiredText(entry.querySelector('title'), 'a title'),
    authors,
    published: requiredText(entry.querySelector('published'), 'a publication date').split('T')[0],
    abstract: requiredText(entry.querySelector('summary'), 'an abstract'),
    url: `https://arxiv.org/abs/${paperId}`,
    pdfUrl: `https://arxiv.org/pdf/${paperId}`
  }
}
