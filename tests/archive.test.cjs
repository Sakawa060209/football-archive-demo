const { test } = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const vm = require('node:vm')
const players = require('../data/players.json')
const countries = require('../data/countries.json')
const game = require('../js/game.js')(players)

test('120 IDs, assets and bios agree with the browser index and every profile shard', () => {
  assert.equal(players.length, 120)
  assert.equal(game.byId.size, 120)
  assert.equal(new Set(players.map((p) => p.number)).size, 120)
  assert.equal(players.filter((p) => p.portrait.custom).length, 24)
  const root = path.resolve(__dirname, '..')
  const context = { window: { profiles: {} } }
  const read = (file) => vm.runInNewContext(fs.readFileSync(path.join(root, file), 'utf8'), context)
  read('data/index.js')
  for (const chunk of new Set(context.window.WFA.players.map((p) => p.chunk)))
    read('data/profiles/' + chunk + '.js')
  assert.equal(context.window.WFA.players.length, players.length)
  for (const p of context.window.WFA.players) {
    const { chunk, ...details } = p
    const original = game.byId.get(p.id)
    assert.deepEqual(JSON.parse(JSON.stringify({ ...details, ...context.window.profiles[p.id] })), original)
    assert.ok(game.rarities.includes(p.rarity))
    assert.match(p.position, /^(GK|DF|MF|FW)$/)
    assert.ok(original.sources.length && original.sources.every((s) => new URL(s).protocol === 'https:'))
    assert.ok(original.clubs.length && original.nationalTeam.length && original.honours.length)
    assert.ok(Number.isFinite(Date.parse(original.birthDate)))
    assert.ok(fs.existsSync(path.join(root, 'assets/flags', countries[p.country].flag + '.svg')))
    const png = fs.readFileSync(path.join(root, 'assets/players', p.portrait.asset))
    assert.equal(png.toString('ascii', 1, 4), 'PNG')
  }
  const regions = Object.values(Object.groupBy(players, (p) => countries[p.country].region))
  assert.deepEqual(
    regions.map((a) => a.length).sort((a, b) => a - b),
    [8, 12, 15, 20, 25, 40],
  )
})

test('world draws map each random index to exactly one player regardless of rarity', () => {
  for (const [i, p] of players.entries()) {
    const { results } = game.draw(game.fresh(), 1, (n) => {
      assert.equal(n, 120)
      return i
    })
    assert.deepEqual(results, [{ id: p.id, isNew: true }])
  }
  assert.throws(() => game.draw(game.fresh(), 100))
})

test('duplicates preserve first, latest, count, mode and time even within one pack', () => {
  const first = game.draw(game.fresh(), 1, () => 0, 1000)
  const pack = game.draw(first.state, 10, () => 0, 2000)
  assert.equal(pack.results.length, 10)
  assert.ok(pack.results.every((r) => !r.isNew))
  assert.deepEqual(pack.state.owned[players[0].id], {
    first: 1000,
    last: 2000,
    count: 11,
    mode: 'world',
    size: 10,
  })
  assert.equal(game.summary(pack.state).duplicates, 10)
  assert.equal(first.state.owned[players[0].id].count, 1)
  const mixed = game.draw(game.fresh(), 10, () => 0)
  assert.equal(mixed.results.filter((r) => r.isNew).length, 1)
})

test('exploration removes owned IDs, truncates the last pack, finishes and unlocks all achievements', () => {
  let state = game.draw(game.fresh(), 1, () => 0).state
  state.settings.mode = 'explore'
  for (let i = 0; i < 12; i++) {
    const pack = game.draw(state, 10)
    assert.equal(pack.results.length, i === 11 ? 9 : 10)
    assert.equal(new Set(pack.results.map((r) => r.id)).size, pack.results.length)
    assert.ok(pack.results.every((r) => r.isNew && !state.owned[r.id]))
    state = pack.state
  }
  assert.equal(game.draw(state, 1).results.length, 0)
  assert.equal(game.summary(state).count, 120)
  state.settings.mode = 'world'
  state = game.draw(game.draw(state, 10).state, 10).state
  assert.equal(state.unlocked.length, 10)
  assert.equal(game.recent(state).length, 6)
  assert.deepEqual(game.validate(state), state)
})

test('1000 consecutive draws and export/import replay retain all counters', () => {
  let state = game.fresh()
  for (let i = 0; i < 1000; i++) state = game.draw(state, 1).state
  const recovered = game.validate(JSON.parse(JSON.stringify(state)))
  const { count, draws, duplicates } = game.summary(recovered)
  assert.deepEqual(recovered, state)
  assert.equal(draws, 1000)
  assert.equal(count + duplicates, 1000)
  assert.ok(count <= 120)
})

test('malformed or conflicting saves fail validation without changing the original', () => {
  const good = game.draw(game.fresh(), 10, () => 0).state
  const snapshot = JSON.stringify(good)
  for (const corrupt of [
    (s) => (s.version = 9),
    (s) => (s.history[0].ids[0] = 'invalid'),
    (s) => (s.history[0].mode = 'explore'),
    (s) => (s.history[0].at = null),
    (s) => s.owned[players[0].id].count++,
    (s) => s.unlocked.push('complete'),
    (s) => (s.settings.quick = 'false'),
    (s) => s.history[0].ids.pop(),
  ]) {
    const changed = structuredClone(good)
    corrupt(changed)
    assert.throws(() => game.validate(changed))
  }
  assert.equal(JSON.stringify(good), snapshot)
})

test('archive search, aliases, accents, filters and sorting', () => {
  let state = game.draw(game.fresh(), 1, () => 0).state
  for (const q of ['梅西', 'Lionel Mess', '小跳蚤']) assert.equal(game.search(state, { q })[0].number, 1)
  assert.equal(game.search(state, { q: 'CR7' })[0].number, 2)
  assert.equal(game.search(state, { q: 'Pele' })[0].number, 3)
  assert.equal(
    game.search(state, {
      ownership: 'owned',
      country: 'ARG',
      position: 'FW',
      rarity: 'HOF',
      decade: 2010,
      status: 'active',
    }).length,
    1,
  )
  assert.equal(game.search(state, { ownership: 'missing' }).length, 119)
  assert.equal(game.search(state, { country: 'ARG', position: 'GK' }).length, 0)
  state = game.draw(state, 10, () => 10, Date.now() + 100).state
  assert.equal(game.search(state, { sort: 'first' })[0].number, 11)
  assert.equal(game.search(state, { sort: 'count' })[0].number, 11)
})
