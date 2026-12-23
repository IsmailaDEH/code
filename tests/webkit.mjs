import { webkit, devices } from 'playwright'
import { server } from '../scripts/server.mjs'
import assert from 'node:assert/strict'
const { origin, stop } = await server()
const browser = await webkit.launch()
try {
  const page = await browser.newPage({ ...devices['iPhone 13'] })
  page.setDefaultTimeout(7500)
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.goto(origin)
  await page.locator('.mainbtn').tap()
  await page.locator('.lab').waitFor()
  await page.locator('.options button').filter({ hasText: 'Une tension' }).tap()
  await page.getByText('Leçon validée', { exact: false }).first().waitFor()
  await page.getByRole('button', { name: 'Menu', exact: true }).tap()
  await page.getByText('Laboratoire', { exact: true }).tap()
  await page.locator('.feature').tap()
  await page.getByText('Marche', { exact: true }).tap()
  await page.waitForTimeout(450)
  await page.getByText('Arrêt', { exact: true }).tap()
  await page.locator('[role=alert]').waitFor()
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false)
  assert.deepEqual(errors, [])
  console.log('WebKit au format iPhone · navigation tactile, validation, laboratoire, marche et arrêt')
} finally {
  await browser.close()
  await stop()
}
