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
    const saved = () => page.evaluate(() => JSON.parse(localStorage.getItem('world-football-archive:v2')))
    await page.goto(base)
    await page.locator('.hero').waitFor()
    const before = await saved()
    await click('go:studio')
    await page.waitForSelector('.studio')
    assert.equal(await page.locator('.studio .tile').count(), 24)
    assert.equal(await page.locator('.studio .locked').count(), 0)
    const images = await page.evaluate(async () => {
      const imgs = [...document.querySelectorAll('.studio .figure img, .studio [data-crest]')]
      await Promise.all(
        imgs.map((img) => {
          img.loading = 'eager'
          return img.decode()
        }),
      )
      return imgs.length
    })
    assert.equal(images, 48)
    await click('profile:card_000003_club_santos')
    await click('tab:team')
    assert.match(await page.locator('#profile-content').innerText(), /未按年代匹配/)
    await click('profile-back')
    await page.waitForSelector('.studio')
    assert.deepEqual(await saved(), before)
    await page.evaluate(() => (location.hash = 'profile/card_000024_club_chelsea'))
    await page.waitForSelector('.figure canvas[data-shirt="31"]')
    await click('tab:team')
    assert.match(await page.locator('#profile-content').innerText(), /#31/)
    await page.evaluate(() => (location.hash = 'profile/card_000014_club_ac_milan'))
    await page.waitForSelector('.dossier img[src*=ac_milan]')
    await click('tab:team')
    assert.match(await page.locator('#profile-content').innerText(), /2025–26/)
    assert.equal(await page.locator('#profile-content a[href*="statmuse"]').count(), 1)
    await nav('home')
    await page.locator('.c1').click()
    await page.locator('.dossier').waitFor()
    assert.match(await page.locator('.identity').innerText(), /Lionel Messi/)
    assert.match(await page.locator('#profile-content').innerText(), /左脚/)
    const count = await page.evaluate(() => game.cards.length)
    assert.equal(await page.locator('.album-list button').count(), 4)
    await click('choose:card_000001_club_paris_saint_germain')
    await page.waitForSelector('.dossier .figure img[src*=paris]')
    assert.match(await page.locator('.team-data').innerText(), /58/)
    await click('choose:card_000001_national_argentina')
    await click('tab:team')
    assert.match(await page.locator('#profile-content').innerText(), /世界杯/)
    assert.equal(await page.locator('.dossier .national .crest img').count(), 1)
    await page.locator('.dossier .national .crest img').evaluate((el) => el.dispatchEvent(new Event('error')))
    assert.equal(await page.locator('.dossier .national .crest span').innerText(), 'AFA')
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
    await nav('cards')
    await page.selectOption('#ownership', 'owned')
    assert.equal(await page.locator('.tile').count(), 11)
    await click('clear')
    await nav('clubs')
    await page.fill('#search', '曼联')
    await page.locator('.team-tile[href="#clubs/club_manchester_united"]').click()
    await page.locator('.tile[data-act="profile:card_000002_club_manchester_united"]').click()
    await click('tab:team')
    await page.waitForSelector('.timeline')
    assert.equal(await page.locator('.timeline li').count(), 2)
    assert.match(await page.locator('.team-data').innerText(), /236/)
    await click('profile-back')
    await page.waitForSelector('.filters')
    await nav('national')
    await page.fill('#search', '阿根廷')
    await page.locator('.team-tile').first().click()
    await page.waitForSelector('.tile')
    assert.equal(await page.locator('.card.club').count(), 0)
    await nav('archive')
    await page.fill('#search', '利昂内尔·梅西')
    assert.equal(await page.locator('.tile').count(), 1)
    await page.reload()
    await page.waitForSelector('.filters')
    assert.equal(Object.keys((await saved()).ownedCards).length, 11)
    await nav('settings')
    await click('setting:quick')
    const download = page.waitForEvent('download')
    await click('export')
    const backup = await fs.readFile(await (await download).path())
    await nav('home')
    await click('draw:10')
    await click('dismiss')
    assert.equal(Object.keys((await saved()).ownedCards).length, 21)
    await nav('settings')
    const upload = (buffer) =>
      page.setInputFiles('#save-file', { name: 'test.json', mimeType: 'application/json', buffer })
    await upload(Buffer.from('{"version":1}'))
    await page.waitForFunction(() => document.querySelector('#notice').textContent.includes('导入失败'))
    assert.equal(Object.keys((await saved()).ownedCards).length, 21)
    await upload(backup)
    await click('confirm-import')
    assert.deepEqual(await saved(), JSON.parse(backup))
    console.log('Draw, reveal, flip, profile, search, persistence, invalid import and recovery passed')
    for (const width of [320, 390, 768, 1366]) {
      await page.setViewportSize({ width, height: 820 })
      for (const key of [
        'home',
        'draw',
        'archive',
        'studio',
        'cards',
        'national',
        'clubs',
        'clubs/club_manchester_united',
        'stats',
        'awards',
        'settings',
        'profile/player_000001',
      ]) {
        await page.evaluate((route) => (location.hash = route), key)
        await page.waitForFunction((pageId) => page === pageId, key.split('/')[0])
        if (key.startsWith('profile')) await page.waitForSelector('.dossier')
        if (key === 'studio') {
          const faults = await page.evaluate(() =>
            [...document.querySelectorAll('.studio .card')]
              .filter((el) => {
                const box = (sel) => el.querySelector(sel).getBoundingClientRect()
                const f = box('.figure'),
                  n = box('.cardName'),
                  h = el.getBoundingClientRect().height
                return (
                  f.bottom > n.top + 1 ||
                  f.height / h < 0.59 ||
                  f.height / h > 0.65 ||
                  el.querySelector('.cardNo').scrollWidth > el.querySelector('.cardNo').clientWidth + 1
                )
              })
              .map((el) => el.textContent),
          )
          assert.deepEqual(faults, [], 'sample layout at ' + width + ' ' + faults.join(', '))
        }
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
        assert.ok(overflow <= 1, key + ' overflow ' + overflow + ' pixels at ' + width)
      }
    }
    console.log('All views fit 320, 390, 768 and 1366 px')
    await nav('home')
    await page.evaluate(() => {
      let s = state
      while (game.summary(s).cardCount < game.cards.length - 3) {
        s = game.draw(s, game.cards.length - game.summary(s).cardCount >= 13 ? 10 : 1).state
      }
      if (!commit(s)) throw Error('could not save progress')
      render()
    })
    await click('draw:10')
    await page.waitForSelector('.pull')
    assert.equal(await page.locator('.pull').count(), 3)
    await click('dismiss')
    await page.waitForSelector('.completed')
    assert.equal(Object.keys((await saved()).ownedCards).length, count)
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
          for (const id of p.cardIds) if (!window.profiles[p.id]?.details[id]) failed.push(id)
        } catch {
          failed.push(p.id)
        }
      }
      return failed
    })
    assert.deepEqual(missing, [])
    await page.evaluate(() => {
      let s = state
      for (let i = 0; i < 300; i++) s = game.draw(s, 1).state
      if (!commit(s)) throw Error('segment commit')
    })
    assert.ok((await saved()).segments.length > 0)
    await page.reload()
    await page.waitForSelector('.hero')
    assert.equal(await page.evaluate(() => game.summary(state).draws), count + 310)
    const v1 = {
      version: 1,
      settings: { mode: 'world', quick: true, sound: false },
      history: [{ mode: 'world', size: 1, at: 1000, ids: ['player_000001'] }],
      owned: { player_000001: { first: 1000, last: 1000, size: 1, mode: 'world', count: 1 } },
      unlocked: ['first'],
    }
    await page.evaluate((v) => {
      localStorage.clear()
      localStorage.setItem('world-football-archive:v1', JSON.stringify(v))
    }, v1)
    await page.reload()
    await page.waitForSelector('.hero')
    assert.equal((await saved()).ownedCards.card_000001_national_argentina.count, 1)
    assert.deepEqual(
      await page.evaluate(() => JSON.parse(localStorage.getItem('world-football-archive:v1'))),
      v1,
    )
    await page.selectOption('#pool', 'club')
    await click('draw:10')
    assert.equal(await page.locator('dialog .card.club').count(), 10)
    await click('dismiss')
    await page.selectOption('#pool', 'national')
    await click('draw:10')
    assert.equal(await page.locator('dialog .card.national').count(), 10)
    await click('dismiss')
    assert.deepEqual(errors, [])
    console.log(
      'Completion, repeat draws, all profile shards, segmented history, V1 migration and team pools passed',
    )
  } finally {
    await browser.close()
  }
}
check().catch((error) => {
  console.error(error)
  process.exitCode = 1
})
