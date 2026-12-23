import { mkdirSync, readFileSync, readdirSync, writeFileSync, copyFileSync, mkdtempSync } from 'node:fs'
import { dirname, join, relative } from 'node:path'
import { createHash } from 'node:crypto'

// Conserver la distribution à la racine pour le serveur local et produire une copie préfixée.
const base = '/code/'
mkdirSync('release', { recursive: true })
const root = mkdtempSync('release/pages-')
const out = join(root, base)
const assets = ['/']
const hash = createHash('sha256')
for (const item of readdirSync('dist', { recursive: true, withFileTypes: true })) {
  if (!item.isFile() || item.name === 'sw.js') continue
  const input = join(item.parentPath, item.name)
  const path = relative('dist', input).replaceAll('\\', '/')
  const dest = join(out, path)
  mkdirSync(dirname(dest), { recursive: true })
  assets.push('/' + path)
  if (path === 'app.webmanifest') {
    const manifest = JSON.parse(readFileSync(input, 'utf8'))
    manifest.scope = manifest.start_url = base
    for (const icon of manifest.icons) icon.src = base + icon.src.slice(1)
    writeFileSync(dest, JSON.stringify(manifest))
  } else if (/\.(css|js|html)$/.test(path)) {
    const code = readFileSync(input, 'utf8')
    const links =
      /(["'(])\/(?=_astro\/|flux\.svg|flux-\d+\.png|app\.webmanifest|sw\.js|fiches\/|[\w-]+\.webp)/g
    writeFileSync(dest, code.replace(links, '$1' + base))
  } else copyFileSync(input, dest)
  hash.update(path).update(readFileSync(dest))
}
const cacheName = 'flux-code-' + hash.digest('hex').slice(0, 12)
const worker = readFileSync('dist/sw.js', 'utf8')
  .replace(/^const version=.*$/m, 'const version=' + JSON.stringify(cacheName))
  .replace(
    /^const files=.*$/m,
    'const files=' + JSON.stringify(assets.map((path) => base + path.slice(1))),
  )
  .replace("startsWith('flux-')", "startsWith('flux-code-')")
writeFileSync(join(out, 'sw.js'), worker)
writeFileSync(join(out, '.nojekyll'), '')
writeFileSync('release/pages-path.txt', out)
console.log('Version GitHub Pages', out, assets.length, 'ressources')
