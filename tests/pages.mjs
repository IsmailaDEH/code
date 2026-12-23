import { server } from '../scripts/server.mjs'
import { readFileSync } from 'node:fs'
import { dirname } from 'node:path'
import assert from 'node:assert/strict'
const dir = readFileSync('release/pages-path.txt', 'utf8')
const { browser, origin, stop } = await server(dirname(dir))
try {
  const ctx = await browser.newContext({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
  })
  const page = await ctx.newPage()
  page.setDefaultTimeout(12000)
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('requestfailed', (req) => errors.push(req.url()))
  page.on('response', (res) => {
    if (res.status() >= 400) errors.push(res.url())
  })
  await page.goto(origin + '/code/')
  await page.locator('.mainbtn').waitFor()
  await page.getByText('Disponible hors ligne', { exact: true }).waitFor({ state: 'attached' })
  await page.evaluate(() => navigator.serviceWorker.ready)
  assert.equal(await page.locator('.module').count(), 7)
  assert.ok(await page.locator('.brand img').evaluate((el) => el.naturalWidth > 0))
  await page.locator('.mainbtn').tap()
  await page.locator('.lab').waitFor()
  const href = await page.locator('.article a[href$=".pdf"]').getAttribute('href')
  assert.equal(href, '/code/fiches/charge.pdf')
  await ctx.setOffline(true)
  await page.reload()
  await page.locator('.lab').waitFor()
  assert.equal(
    await page.evaluate(async (path) => {
      const r = await fetch(path, { headers: { Range: 'bytes=0-3' } })
      return r.status + (await r.text())
    }, href),
    '206%PDF',
  )
  await page.goto(origin + '/code/#atelier')
  await page.locator('.plant').waitFor()
  assert.deepEqual(errors, [])
  console.log('Sous /code/ · sept modules, cours, PDF, cache hors ligne et mini-usine vérifiés')
} finally {
  await stop()
}
