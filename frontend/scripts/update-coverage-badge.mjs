import { readFile, writeFile } from 'node:fs/promises'

const summaryPath = new URL('../coverage/unit/coverage-summary.json', import.meta.url)
const badgePath = new URL('../../coverage.svg', import.meta.url)
const summary = JSON.parse(await readFile(summaryPath, 'utf8'))
const percentage = Math.round(summary.total.lines.pct)

if (!Number.isFinite(percentage)) {
  throw new Error('Coverage summary does not contain a valid total line percentage')
}

const color = percentage >= 80 ? '#4c1' : percentage >= 60 ? '#dfb317' : '#e05d44'
const badge = `<svg xmlns="http://www.w3.org/2000/svg" width="126" height="20" role="img" aria-label="Frontend test coverage: ${percentage}%"><title>Frontend test coverage: ${percentage}%</title><linearGradient id="a" x2="0" y2="100%"><stop offset="0" stop-color="#bbb" stop-opacity=".1"/><stop offset="1" stop-opacity=".1"/></linearGradient><clipPath id="b"><rect width="126" height="20" rx="3" fill="#fff"/></clipPath><g clip-path="url(#b)"><path fill="#555" d="M0 0h73v20H0z"/><path fill="${color}" d="M73 0h53v20H73z"/><path fill="url(#a)" d="M0 0h126v20H0z"/></g><g fill="#fff" text-anchor="middle" font-family="Verdana,Geneva,DejaVu Sans,sans-serif" font-size="11"><text x="37" y="15" fill="#010101" fill-opacity=".3">coverage</text><text x="37" y="14">coverage</text><text x="99" y="15" fill="#010101" fill-opacity=".3">${percentage}%</text><text x="99" y="14">${percentage}%</text></g></svg>\n`

await writeFile(badgePath, badge)
console.log(`Updated frontend coverage badge: ${percentage}%`)
