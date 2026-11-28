// Gera public/rss.xml a partir de src/edicoes/*.md.
// Roda antes do `vite build` (ver package.json), então o feed nunca fica para trás.
import { readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const SITE = 'https://notasdeberlim.com'
const DIR = new URL('../src/edicoes/', import.meta.url).pathname
const OUT = new URL('../public/rss.xml', import.meta.url).pathname

const MESES = {
  janeiro: 0, fevereiro: 1, marco: 2, abril: 3, maio: 4, junho: 5,
  julho: 6, agosto: 7, setembro: 8, outubro: 9, novembro: 10, dezembro: 11,
}

function parseFrontmatter(raw) {
  const match = raw.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/)
  if (!match) return {}
  const meta = {}
  for (const line of match[1].split('\n')) {
    const i = line.indexOf(':')
    if (i === -1) continue
    meta[line.slice(0, i).trim()] = line.slice(i + 1).trim().replace(/^["']|["']$/g, '')
  }
  return meta
}

function toDate(data) {
  const m = (data || '').match(/^(\d{1,2})\s+de\s+(.+?)\s+de\s+(\d{4})$/i)
  if (!m) return null
  const mes = MESES[m[2].trim().toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')]
  if (mes == null) return null
  // 08:00 em Berlim
  return new Date(Date.UTC(Number(m[3]), mes, Number(m[1]), 7, 0, 0))
}

const esc = s => String(s ?? '')
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

const itens = readdirSync(DIR)
  .filter(f => f.endsWith('.md'))
  .map(f => {
    const meta = parseFrontmatter(readFileSync(join(DIR, f), 'utf8'))
    return { slug: f.replace(/\.md$/, ''), meta, date: toDate(meta.data) }
  })
  .filter(i => i.date)
  .sort((a, b) => b.date - a.date)

const ultima = itens[0]?.date ?? new Date()

const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>Notas de Berlim</title>
    <link>${SITE}/</link>
    <description>Ensaios sobre a vida em Berlim.</description>
    <language>pt-BR</language>
    <lastBuildDate>${ultima.toUTCString()}</lastBuildDate>
    <atom:link href="${SITE}/rss.xml" rel="self" type="application/rss+xml" />
${itens.map(({ slug, meta, date }) => {
  const url = `${SITE}/edicoes/${slug}`
  return `    <item>
      <title>${esc(meta.title || slug)}</title>
      <link>${url}</link>
      <guid>${url}</guid>
      <pubDate>${date.toUTCString()}</pubDate>
      <description>${esc(meta.teaser)}</description>
    </item>`
}).join('\n')}
  </channel>
</rss>
`

writeFileSync(OUT, xml)
console.log(`rss.xml: ${itens.length} edições`)
