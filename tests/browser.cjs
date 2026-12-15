// Run with Playwright and Microsoft Edge. Uses a fresh, temporary browser profile.
const assert = require('node:assert/strict')
const path = require('node:path')
const fs = require('node:fs/promises')
const { pathToFileURL } = require('node:url')
const { chromium } = require('playwright')

async function check() {
  const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || 'msedge' })
  try {
    const page = await browser.newPage({ viewport: { width: 1366, height: 768 } })
    page.setDefaultTimeout(15000)
    const errors = []
    page.on('pageerror', (e) => errors.push(e.message))
    page.on('response', (r) => {
      if (r.status() >= 400) errors.push(r.url() + ' ' + r.status())
    })
    const base = process.argv[2] || pathToFileURL(path.resolve(__dirname, '../index.html')).href
    const click = (action) =>
      page
        .locator('[data-act="' + action + '"]')
        .first()
        .click()
    const nav = (pageId) =>
      page
        .locator('a[href="#' + pageId + '"]')
        .first()
        .click()
    const saved = () => page.evaluate(() => JSON.parse(localStorage.getItem('world-football-archive:v1')))
    await page.goto(base)
    await page.locator('.hero').waitFor()
    await page.locator('.c1').click()
    await page.locator('.dossier').waitFor()
    assert.match(await page.locator('.identity').innerText(), /Lionel Messi/)
    assert.match(await page.locator('#profile-content').innerText(), /左脚/)
    for (const tab of ['career', 'honours', 'card', 'bio']) await click('tab:' + tab)
    await click('profile-back')
    await click('draw:1')
    await page.locator('.single-result .pull').waitFor()
    await click('flip')
    assert.equal(await page.locator('.flipped').count(), 1)
    await click('dismiss')
    await click('mode:explore')
    await click('draw:10')
    await click('reveal')
    assert.equal(await page.locator('.pull .badge.new').count(), 10)
    const ids = (await saved()).history[1].ids
    assert.equal(new Set(ids).size, 10)
    await page.locator('.pull .soft').first().click()
    await page.waitForSelector('.dossier')
    assert.ok(page.url().endsWith(ids[0]))
    await click('profile-back')
    await page.locator('dialog [data-act="go:archive"]').click()
    await page.selectOption('#ownership', 'owned')
    assert.equal(await page.locator('.tile').count(), 11)
    await click('clear')
    await page.fill('#search', '利昂内尔·梅西')
    assert.equal(await page.locator('.tile').count(), 1)
    await page.reload()
    await page.waitForSelector('.filters')
    assert.equal(Object.keys((await saved()).owned).length, 11)
    await nav('settings')
    await click('setting:quick')
    const download = page.waitForEvent('download')
    await click('export')
    const backup = await fs.readFile(await (await download).path())
    await nav('home')
    await click('draw:10')
    await click('dismiss')
    assert.equal(Object.keys((await saved()).owned).length, 21)
    await nav('settings')
    const upload = (buffer) =>
      page.setInputFiles('#save-file', { name: 'test.json', mimeType: 'application/json', buffer })
    await upload(Buffer.from('{"version":1}'))
    await page.waitForFunction(() => document.querySelector('#notice').textContent.includes('导入失败'))
    assert.equal(Object.keys((await saved()).owned).length, 21)
    await upload(backup)
    await click('confirm-import')
    assert.deepEqual(await saved(), JSON.parse(backup))
    console.log('Draw, reveal, flip, profile, search, persistence, invalid import and recovery passed')
    for (const width of [320, 390, 768, 1366]) {
      await page.setViewportSize({ width, height: 820 })
      for (const key of ['home', 'draw', 'archive', 'stats', 'awards', 'settings', 'profile/player_000001']) {
        await page.evaluate((route) => (location.hash = route), key)
        await page.waitForFunction((pageId) => page === pageId, key.split('/')[0])
        if (key.startsWith('profile')) await page.waitForSelector('.dossier')
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
        assert.ok(overflow <= 1, key + ' overflow ' + overflow + ' pixels at ' + width)
      }
    }
    console.log('All seven views fit 320, 390, 768 and 1366 px')
    await nav('home')
    for (let i = 0; i < 11; i++) {
      await click('draw:10')
      await page.locator('dialog[open] .pull').first().waitFor()
      await click('dismiss')
    }
    await page.waitForSelector('.completed')
    assert.equal(Object.keys((await saved()).owned).length, 120)
    await page.reload()
    await page.waitForSelector('.completed')
    await click('mode:world')
    await click('draw:10')
    assert.equal(await page.locator('.pull .badge.dupe').count(), 10)
    await click('dismiss')
    const missing = await page.evaluate(async () => {
      const failed = []
      for (const p of players) {
        const image = new Image()
        image.src = 'assets/players/' + p.portrait.asset
        try {
          await image.decode()
          await loadProfile(p)
          if (!window.profiles[p.id]) failed.push(p.id)
        } catch {
          failed.push(p.id)
        }
      }
      return failed
    })
    assert.deepEqual(missing, [])
    assert.deepEqual(errors, [])
    console.log('Completion, repeat draws, all 120 portraits and profile shards passed')
  } finally {
    await browser.close()
  }
}
check().catch((error) => {
  console.error(error)
  process.exitCode = 1
})
