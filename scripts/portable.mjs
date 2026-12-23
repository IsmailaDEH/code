import { build } from 'vite'
import { readFileSync, readdirSync, writeFileSync, mkdirSync } from 'node:fs'
import { extname } from 'node:path'
const files = readdirSync('dist/_astro')
const bundle = await build({
  configFile: false,
  publicDir: false,
  build: {
    write: false,
    target: 'es2020',
    lib: { name: 'Flux', entry: 'src/portable.tsx', formats: ['iife'] },
  },
  define: { 'process.env.NODE_ENV': '"production"' },
})
const data = (path) => readFileSync('dist' + path).toString('base64')
const mime = {
  '.webp': 'image/webp',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.svg': 'image/svg+xml',
}
const url = (path) => 'data:' + mime[extname(path)] + ';base64,' + data(path)
const css = files
  .filter((n) => n.endsWith('.css'))
  .map((n) => readFileSync('dist/_astro/' + n, 'utf8'))
  .join('\n')
  .replace(/url\(\s*["']?(\/[^)'"]+)["']?\s*\)/g, (_, path) => 'url(' + url(path) + ')')
const scripts = (Array.isArray(bundle) ? bundle : [bundle])
  .flatMap((b) => b.output.filter((o) => o.type === 'chunk').map((o) => o.code))
  .join('\n')
  .replaceAll('/flux.svg', url('/flux.svg'))
  .replaceAll('</script', '<\\/script')
const pdfs = readdirSync('dist/fiches')
  .map(
    (n) =>
      '<script type="application/octet-stream" id="/fiches/' +
      n +
      '">' +
      data('/fiches/' + n) +
      '</script>',
  )
  .join('')
mkdirSync('release', { recursive: true })
writeFileSync(
  'release/Flux.html',
  '<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Flux · Formation interactive</title><style>' +
    css +
    '</style></head><body><div id="app"></div>' +
    pdfs +
    '<script>' +
    scripts +
    '</script></body></html>',
)
