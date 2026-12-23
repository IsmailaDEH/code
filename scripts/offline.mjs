import { readFileSync, writeFileSync, mkdirSync, readdirSync, cpSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { PDFDocument } from 'pdf-lib'
import { server } from './server.mjs'
const { browser, origin, stop } = await server()
const ids = [...readFileSync('src/models.ts', 'utf8').matchAll(/^\s*([a-z0-9]+):\s*\[/gm)]
  .map((x) => x[1])
  .filter((x) => readdirSync('src/content').includes(x + '.mdx'))
if (ids.length !== 52) throw Error('Modèles absents ' + ids.length)
mkdirSync('dist/fiches', { recursive: true })
const collection = await PDFDocument.create()
collection.setTitle('Flux · 52 fiches de formation')
collection.setLanguage('fr-FR')
try {
  const page = await browser.newPage({
    viewport: { width: 1000, height: 1200 },
    serviceWorkers: 'block',
  })
  page.on('pageerror', (e) => console.error(e.message))
  await page.goto(origin + '/#imprimer/charge')
  let i = 0,
    max = 0
  for (const id of ids) {
    const title = JSON.parse(
      readFileSync('src/content/' + id + '.mdx', 'utf8').match(/^title: (.*)$/m)[1],
    )
    await page.evaluate((id) => (location.hash = 'imprimer/' + id), id)
    await page.waitForFunction((t) => document.querySelector('.sheet h1')?.textContent === t, title, {
      timeout: 5000,
    })
    await page.evaluate(async () => {
      await document.fonts.ready
    })
    const h = await page.locator('.sheet').evaluate((el) => el.offsetHeight)
    max = Math.max(max, h)
    if (h > 1122) throw Error(id + ' trop haut ' + h)
    const bytes = await page.pdf({ preferCSSPageSize: true, printBackground: true, tagged: true })
    const doc = await PDFDocument.load(bytes)
    if (doc.getPageCount() !== 1) throw Error('Débordement sur ' + id)
    doc.setTitle(title + ' · Flux')
    doc.setLanguage('fr-FR')
    writeFileSync('dist/fiches/' + id + '.pdf', await doc.save())
    const [sheet] = await collection.copyPages(doc, [0])
    collection.addPage(sheet)
    if (++i % 10 === 0) console.log(i + ' fiches')
  }
  writeFileSync('dist/fiches/flux.pdf', await collection.save())
  console.log('52 pages A4 · hauteur maximale', max, '/ 1122 px')
} finally {
  await stop()
}
const files = readdirSync('dist', { recursive: true, withFileTypes: true })
  .filter((e) => e.isFile() && e.name !== 'sw.js')
  .map((e) => (e.parentPath + '/' + e.name).replace(/^dist/, ''))
const hash = createHash('sha256')
for (const url of files) hash.update(url).update(readFileSync('dist' + url))
const version = hash.digest('hex').slice(0, 12)
const sw = `const version="flux-${version}"
const files=${JSON.stringify(['/', ...files])}
self.addEventListener("install",e=>e.waitUntil((async()=>{
 const cache=await caches.open(version)
 for(let i=0;i<files.length;i+=16)await cache.addAll(files.slice(i,i+16).map(path=>new Request(path,{cache:"reload"})))
 await self.skipWaiting()
})()))
self.addEventListener("activate",e=>e.waitUntil((async()=>{
 await Promise.all((await caches.keys()).filter(k=>k.startsWith('flux-')&&k!==version).map(k=>caches.delete(k)))
 await self.clients.claim()
})()))
self.addEventListener("fetch",e=>{
 const req=e.request
 const url=new URL(req.url)
 if(req.method!=="GET"||url.origin!==self.location.origin||!files.includes(url.pathname))return
 e.respondWith((async()=>{
 const cache=await caches.open(version)
 const item=await cache.match(url.pathname)
 if(!item)return fetch(req)
 const range=req.headers.get("Range")?.match(/^bytes=(\\d+)-(\\d*)$/)
 if(range&&url.pathname.endsWith(".pdf")){
 const bytes=await item.arrayBuffer()
 const start=+range[1], end=range[2]?Math.min(+range[2],bytes.byteLength-1):bytes.byteLength-1
 if(start>end)return new Response(null,{status:416})
 return new Response(bytes.slice(start,end+1),{status:206,headers:{"Content-Type":"application/pdf","Content-Range":"bytes "+start+"-"+end+"/"+bytes.byteLength,"Content-Length":String(end-start+1)}})
 }
 return item
 })())
})`
writeFileSync('dist/sw.js', sw)
cpSync('dist/fiches', 'public/fiches', { recursive: true })
console.log(files.length + ' ressources locales mises à disposition pour le cache.')
