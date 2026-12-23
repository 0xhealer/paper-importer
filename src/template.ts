import type { Paper } from './types'

export function renderPaper(paper: Paper): string {
  return `
## Metadata

- **arXiv ID:** ${paper.id}
- **Authors:** ${paper.authors.join(', ')}
- **Published:** ${paper.published}
- **Paper:** [arXiv](${paper.url})
- **PDF:** [Download PDF](${paper.pdfUrl})

## Abstract

${paper.abstract}

## Research objective

## Methodology

## Key findings

## Limitations

## Personal notes

## References
`.trim()
}
