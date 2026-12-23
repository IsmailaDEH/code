import assert from 'node:assert/strict'
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { PDFDocument } from 'pdf-lib'
function file(s) {
  assert.ok(existsSync('dist' + s), s)
}
for (const asset of [
  ...readFileSync('dist/index.html', 'utf8').matchAll(
    /(?:href|src|component-url|renderer-url)="(\/[^"]+)"/g,
  ),
])
  file(asset[1])
const set = new Set()
for (const x of readdirSync('src/content')) {
  const id = x.split('.')[0]
  const path = '/fiches/' + id + '.pdf'
  file(path)
  const doc = await PDFDocument.load(readFileSync('dist' + path))
  assert.equal(doc.getPageCount(), 1)
  assert.match(doc.getTitle(), /Flux/)
  assert.ok(Math.abs(doc.getPage(0).getWidth() - 595) < 2)
  set.add(doc.getTitle())
}
assert.equal(set.size, 52)
assert.equal((await PDFDocument.load(readFileSync('dist/fiches/flux.pdf'))).getPageCount(), 52)
for (const pathname of JSON.parse(readFileSync('dist/sw.js', 'utf8').match(/const files=(\[.*\])/)[1]))
  file(pathname)
console.log('52 PDF uniques, recueil A4, page et ressources locales vérifiés')
