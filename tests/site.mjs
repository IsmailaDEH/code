import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { server } from '../scripts/server.mjs'
import { AxeBuilder } from '@axe-core/playwright'
const { origin, browser, stop } = await server()
const errors = []
async function visit(page, h) {
  await page.evaluate((h) => (location.hash = h), h)
  await page.waitForFunction(
    (h) => location.hash === '#' + h && document.querySelector('main')?.dataset.route === h,
    h,
    { timeout: 3500 },
  )
}
async function scan(page, label) {
  const res = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze()
  for (const v of res.violations) {
    errors.push(
      label +
        ' ' +
        v.id +
        ' ' +
        v.nodes
          .slice(0, 2)
          .map((n) => n.target + ' ' + n.failureSummary)
          .join(', '),
    )
  }
}
try {
  const ctx = await browser.newContext({ viewport: { width: 1366, height: 850 } })
  const page = await ctx.newPage()
  page.on('pageerror', (e) => errors.push(e.message))
  page.setDefaultTimeout(6000)
  await page.goto(origin)
  await page.locator('.hero').waitFor()
  await page.getByText('Disponible hors ligne', { exact: true }).waitFor()
  assert.equal(await page.locator('.module').count(), 7)
  await scan(page, 'accueil')
  await page.locator('.mainbtn').click()
  await page.locator('.lab').waitFor()
  await scan(page, 'charge')
  await page.locator('input[type=range]').first().press('ArrowRight')
  assert.match(await page.locator('output').innerText(), /125/)
  await page.locator('.lab button').click()
  assert.match(await page.locator('output').innerText(), /100/)
  await page.locator('.article .icon').first().click()
  await page.locator('.options button').filter({ hasText: 'Une tension' }).click()
  await page.getByText('Leçon validée', { exact: false }).first().waitFor()
  await page.keyboard.press('Control+k')
  await page.locator('dialog input').fill('cinematique directe')
  await page.keyboard.press('Enter')
  await page.getByRole('heading', { name: /Cinématique directe/ }).waitFor()
  await page.getByRole('button', { name: 'Mode sombre' }).click()
  await page.waitForTimeout(300)
  await scan(page, 'bras sombre')
  await page.reload()
  await page.locator('.article').waitFor()
  assert.equal(await page.locator('html').getAttribute('data-theme'), 'dark')
  await visit(page, 'favoris')
  assert.equal(await page.locator('.lessonrow').count(), 1)
  await visit(page, 'progression')
  assert.match(await page.locator('.box p').first().innerText(), /1 leçons? validée/)
  const json = page.waitForEvent('download')
  await page.getByText('Exporter', { exact: true }).click()
  const saved = await (await json).path()
  const values = JSON.parse(readFileSync(saved, 'utf8'))
  assert.deepEqual(values.done, ['charge'])
  values.done.push('securite')
  values.scores = { 0: 90 }
  await page
    .locator('input[type=file]')
    .setInputFiles({
      name: 'flux.json',
      mimeType: 'application/json',
      buffer: Buffer.from(JSON.stringify(values)),
    })
  await page.getByText(/Import réussi/).waitFor()
  assert.match(await page.locator('.box p').first().innerText(), /2 leçons/)
  await visit(page, 'examen/6')
  for (let i = 0; i < 6; i++) await page.locator('.options button').first().click()
  await page.getByText('Refaire l’examen').waitFor()
  await visit(page, 'atelier')
  await page.getByText('Cellule masquée').click()
  await page.getByRole('button', { name: 'Marche' }).click()
  await page.locator('[role=alert]').waitFor()
  await page.getByText('Cellule masquée').click()
  await page.getByRole('button', { name: 'Réarmer' }).click()
  assert.equal(await page.locator('[role=status]').innerText(), 'Prête')
  const download = page.waitForEvent('download')
  await page.getByText('Exporter en CSV').click()
  assert.ok(readFileSync(await (await download).path(), 'utf8').includes('absente au poste'))
  await scan(page, 'atelier')
  await ctx.setOffline(true)
  await page.reload()
  await page.locator('.plant').waitFor()
  assert.equal(
    await page.evaluate(async () => {
      const r = await fetch('/fiches/bras.pdf', { headers: { Range: 'bytes=0-3' } })
      return r.status + (await r.text())
    }),
    '206%PDF',
  )
  await visit(page, 'accueil')
  await scan(page, 'sombre')
  console.log('Parcours, quiz, recherche, favoris, examen, CSV et cache sans réseau vérifiés')
  const keys = readdirSync('src/content').map((x) => x.split('.')[0])
  const routes = [
    'accueil',
    'progression',
    'parcours',
    'labo',
    'examens',
    'examen/0',
    'glossaire',
    'favoris',
    'fiches',
    'atelier',
    'module/6',
    'module/1',
    'simulation/ros',
  ]
  for (const width of [320, 390, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 844 })
    for (const route of [
      ...routes,
      ...(width === 390 || width === 320 ? keys.map((id) => 'lecon/' + id) : ['lecon/pid']),
    ]) {
      await visit(page, route)
      if (route.startsWith('lecon/')) {
        assert.equal(await page.locator('details').count(), 3)
        assert.equal(await page.locator('.katex').count(), 1)
        assert.equal(await page.locator('.figs figure svg').count(), 2)
        const ok = await page.evaluate(() => {
          const inputs = [...document.querySelectorAll('input[type=range]')]
          for (const el of inputs) {
            const descriptor = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')
            descriptor.set.call(el, el.value === el.max ? el.min : el.max)
            el.dispatchEvent(new Event('input', { bubbles: true }))
          }
          return !/NaN|Infinity/.test(document.querySelector('output').innerText)
        })
        assert.ok(ok)
      }
      if (await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1))
        errors.push(width + ' débordement ' + route)
    }
    await visit(page, 'accueil')
    await page.getByRole('button', { name: 'Vue en liste' }).click()
    if (await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1))
      errors.push('liste ' + width)
    await page.getByRole('button', { name: 'Vue en grille' }).click()
  }
  console.log('52 leçons et contrôles sur 5 largeurs et deux thèmes')
  if (errors.length) {
    console.error(errors.slice(0, 15))
    throw Error(errors.length + ' anomalies')
  }
} finally {
  await stop()
}
