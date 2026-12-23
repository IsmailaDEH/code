import { chromium, webkit } from 'playwright'
import { existsSync, readFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import assert from 'node:assert/strict'
for (const engine of process.env.WEBKIT ? [chromium, webkit] : [chromium]) {
  const browser = await engine.launch({
    executablePath:
      engine === chromium && existsSync('/usr/bin/chromium') ? '/usr/bin/chromium' : undefined,
  })
  try {
    const page = await browser.newPage({ offline: true })
    const errors = []
    page.on('pageerror', (err) => {
      errors.push(err.message)
      console.log(err.message)
    })
    page.on('requestfailed', (req) => errors.push(req.url().slice(0, 40)))
    page.setDefaultTimeout(7500)
    if (engine === chromium) await page.setContent(readFileSync('release/Flux.html', 'utf8'))
    else await page.goto(pathToFileURL('release/Flux.html').href)
    await page.locator('.mainbtn').waitFor()
    assert.equal(await page.locator('.module').count(), 7)
    assert.equal(await page.locator('.brand img').evaluate((el) => el.naturalWidth > 0), true)
    assert.ok(
      (
        await page.locator('.heroimage').evaluate((el) => getComputedStyle(el).backgroundImage)
      ).includes('base64'),
    )
    await page.locator('.mainbtn').click()
    await page.locator('.lab').waitFor()
    const loaded = page.waitForEvent('download')
    await page.locator('.article a[href$="pdf"]').click()
    const pdf = await loaded
    assert.equal(pdf.suggestedFilename(), 'charge.pdf')
    assert.ok(readFileSync(await pdf.path()).equals(readFileSync('dist/fiches/charge.pdf')))
    assert.deepEqual(errors, [])
    console.log(
      engine.name() +
        ' · HTML autonome sans réseau, graphiques et téléchargement de la fiche conformes',
    )
  } finally {
    await browser.close()
  }
}
