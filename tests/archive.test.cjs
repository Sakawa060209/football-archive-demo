const { test } = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs'),
  path = require('node:path'),
  vm = require('node:vm')
const root = path.resolve(__dirname, '..')
const context = { window: { profiles: {} } }
function read(file) {
  vm.runInNewContext(fs.readFileSync(path.join(root, file), 'utf8'), context)
}
read('data/index.js')
const catalog = structuredClone(context.window.WFA)
const { players, cards, teams, countries, manifests } = catalog
const make = require('../js/game.js')
const game = make(catalog)
const original = require('../data/players.json'),
  records = require('../data/cards.json')
const album = (i) => game.albums.get(players[i - 1].id)

test('Remaster is limited to 12 paired identities and six complete body poses', () => {
  const { identities, poses } = require('../data/portraits.json')
  assert.deepEqual(
    identities.map((p) => Number(p.playerId.slice(-6))),
    [1, 2, 3, 4, 5, 8, 11, 13, 15, 12, 17, 32],
  )
  const samples = identities.flatMap((p) => p.versions.map((v) => v.cardId))
  assert.deepEqual(catalog.remaster, samples)
  assert.equal(new Set(samples).size, 24)
  assert.deepEqual(new Set(cards.filter((c) => c.pose).map((c) => c.id)), new Set(samples))
  assert.deepEqual(
    new Set(cards.filter((c) => c.pose).map((c) => c.pose)),
    new Set(['stand', 'dribble', 'sprint', 'strike', 'keeper', 'stride']),
  )
  for (const person of identities) {
    assert.equal(person.versions.length, 2)
    assert.ok(person.height >= 42 && person.height <= 46 && person.width >= 44 && person.width <= 48)
    for (const v of person.versions) {
      const c = game.cardById.get(v.cardId)
      assert.equal(c.playerId, person.playerId)
      assert.equal(c.pose, v.bodyTemplate)
      assert.equal(c.position === 'GK', !!v.keeperKit)
      assert.ok(poses[c.pose].headAnchor.y >= person.height)
      for (const asset of ['templates/' + c.pose + '.png', c.portrait.asset]) {
        const bytes = fs.readFileSync(path.join(root, 'assets/players', asset))
        assert.deepEqual([bytes.readUInt32BE(16), bytes.readUInt32BE(20), bytes[25]], [96, 128, 6])
      }
    }
  }
})
test('Identifiers never replace dated crest metadata and every new record has evidence', () => {
  const marked = (c) => c.crest || game.teamById.get(c.teamId).identifier
  for (const t of teams) {
    if (t.identifier) {
      assert.equal(t.identifier.asset, t.id + '.png')
      assert.ok(fs.existsSync(path.join(root, 'assets/crests', t.identifier.asset)))
      assert.ok(t.identifier.source.startsWith('https://') && t.identifier.author && t.identifier.license)
    }
    if (
      t.type === 'national' ||
      ['club_barcelona', 'club_real_madrid', 'club_manchester_united'].includes(t.id)
    )
      assert.ok(game.squads.get(t.id).every(marked), t.id)
  }
  assert.ok(records.filter(marked).length >= 717)
  assert.ok(records.filter((c) => c.numberSource).length >= 713)
  for (const c of records.filter((c) => c.numberSource))
    assert.ok(c.number >= 1 && c.number <= 99 && new URL(c.numberSource).protocol === 'https:', c.id)
  for (const [suffix, num] of [
    ['000007_club_levante', 9],
    ['000007_club_feyenoord', 10],
    ['000024_club_chelsea', 31],
    ['000119_national_new_zealand', 7],
    ['000049_national_kuwait', 10],
  ]) {
    assert.equal(game.cardById.get('card_' + suffix).shirt, num)
  }
  const stats = records.filter((c) => c.periods.some((r) => r.source))
  assert.ok(stats.length >= 7)
  for (const c of stats)
    assert.ok(
      c.periods.every(
        (r) => r.cutoff && r.source.startsWith('https://') && r.appearances > 0 && Number.isInteger(r.goals),
      ),
    )
  assert.ok(records.filter((c) => c.appearances === null).length <= 6)
})

test('Every catalog ID, pair, asset, source and shard resolves', () => {
  for (const n of new Set(players.map((p) => p.chunk))) read('data/profiles/' + n + '.js')
  assert.equal(game.byId.size, players.length)
  assert.equal(game.teamById.size, teams.length)
  assert.equal(game.cardById.size, cards.length)
  assert.equal(new Set(cards.map((c) => c.teamId + ':' + c.playerId)).size, cards.length)
  assert.deepEqual(teams, require('../data/clubs.json'))
  assert.deepEqual(manifests, require('../data/manifests.json'))
  for (const p of players) {
    const { details, ...d } = structuredClone(context.window.profiles[p.id])
    const { chunk, ...entry } = p
    assert.deepEqual(
      { ...entry, ...d },
      original.find((x) => x.id === p.id),
    )
    assert.ok(d.sources.length && d.sources.every((s) => new URL(s).protocol === 'https:'))
    assert.ok(Number.isFinite(Date.parse(d.birthDate)))
    assert.ok(game.rarities.includes(p.rarity))
    assert.ok(fs.existsSync(path.join(root, 'assets/flags', countries[p.country].flag + '.svg')))
    assert.deepEqual(
      game.albums.get(p.id).map((c) => c.id),
      p.cardIds,
    )
    for (const id of p.cardIds) {
      const c = game.cardById.get(id),
        r = records.find((r) => r.id === id),
        v = details[id]
      assert.equal(c.type, c.team.type)
      assert.deepEqual(v.periods, r.periods)
      assert.deepEqual(
        c.years,
        r.periods.map((x) => [x.start, x.end]),
      )
      assert.equal(c.shirt, r.number)
      assert.equal(c.asset, r.asset)
      assert.ok(fs.existsSync(path.join(root, 'assets/players', c.portrait.asset)))
      if (c.crest) {
        const mark = c.team.crests.find((x) => x.asset === c.crest)
        assert.ok(
          mark.source && mark.license && mark.from <= v.reference && (!mark.to || mark.to >= v.reference),
        )
        assert.ok(fs.existsSync(path.join(root, 'assets/crests', c.crest)))
      }
      for (const key of ['appearances', 'goals']) {
        assert.equal(
          v[key],
          v.periods.some((r) => r[key] === null) ? null : v.periods.reduce((sum, r) => sum + r[key], 0),
        )
      }
      assert.ok(
        v.periods.every(
          (r) => !/( U-?\d+| Olympic| II$| B$| C$|Schoolboys| Youth|indoor|Castile|Catalonia)/i.test(r.name),
        ),
      )
    }
  }
})
test('One senior card per team, including return spells and multiple national sides', () => {
  assert.deepEqual(
    album(1).map((c) => c.team.name.en),
    ['Barcelona', 'Paris Saint-Germain', 'Inter Miami', 'Argentina'],
  )
  assert.equal(album(2).length, 6)
  const united = records.find((x) => x.id === album(2)[1].id)
  assert.deepEqual([united.periods.length, united.appearances, united.goals], [2, 236, 103])
  assert.equal(united.scope, 'domestic_league')
  assert.equal(album(9)[0].shirt, 7)
  assert.equal(album(9)[2].shirt, 23)
  assert.notDeepEqual(album(9)[0].team.kit, album(9)[2].team.kit)
  assert.deepEqual(
    album(120)
      .slice(-2)
      .map((c) => c.teamId),
    ['national_hungary', 'national_spain'],
  )
  assert.notEqual(album(19).at(-1).teamId, album(32).at(-1).teamId)
  assert.notEqual(album(19)[0].crest, album(32)[1].crest)
})
test('World draws first sample players uniformly, then all cards for the selected player', () => {
  for (const [i, p] of players.entries()) {
    for (const [j, id] of p.cardIds.entries()) {
      const choices = [i, j],
        sizes = []
      const output = game.draw(game.fresh(), 1, (n) => {
        sizes.push(n)
        return choices.shift()
      })
      assert.deepEqual(sizes, [players.length, p.cardIds.length])
      assert.equal(output.results[0].id, id)
    }
  }
  assert.throws(() => game.draw(game.fresh(), 100))
})
test('New player, new card and duplicate are distinct even within one pack', () => {
  const choices = [0, 0, 0, 1]
  const out = game.draw(game.fresh(), 10, () => choices.shift() || 0, 1000)
  assert.deepEqual(
    out.results.slice(0, 3).map((r) => r.status),
    ['NEW PLAYER', 'NEW CARD', 'DUPLICATE'],
  )
  assert.equal(game.summary(out.state).count, 1)
  assert.equal(game.summary(out.state).cardCount, 2)
  const s = game.draw(out.state, 1, () => 0, 2000).state
  assert.deepEqual(s.ownedCards[album(1)[0].id], {
    count: 10,
    first: 1000,
    last: 2000,
    mode: 'world',
    size: 1,
  })
  assert.equal(game.summary(s).duplicates, 9)
  assert.deepEqual(game.validate(s), s)
})
test('Special pools and team progress respect individual ownership', () => {
  for (const mode of ['club', 'national', 'equal']) {
    const s = game.fresh()
    s.settings.mode = mode
    const { state, results } = game.draw(s, 10, () => 0)
    assert.ok(results.every((r) => game.pools[mode].some((c) => c.id === r.id)))
    if (mode === 'national') {
      assert.equal(game.summary(state).clubs, 0)
      assert.equal(game.search(state, { teamId: 'club_barcelona', ownership: 'owned' }, 'cards').length, 0)
    }
    assert.deepEqual(game.validate(state), state)
  }
})
test('Exploration ends with a three-card pack and survives expansion by 100 cards', () => {
  let s = game.fresh()
  s.settings.mode = 'explore'
  while (game.summary(s).cardCount < cards.length - 3) {
    const left = cards.length - game.summary(s).cardCount
    const out = game.draw(s, left >= 13 ? 10 : 1)
    assert.ok(out.results.every((r) => r.isNew))
    s = out.state
  }
  const out = game.draw(s, 10)
  assert.equal(out.results.length, 3)
  assert.equal(game.draw(out.state, 1).results.length, 0)
  assert.ok(out.state.unlockedAchievements.includes('full'))
  const extra = cards.slice(0, 100).map((x, i) => ({ ...x, id: 'expansion_' + i }))
  const more = make({
    ...catalog,
    cards: [...cards, ...extra],
    catalogVersion: '0.3.0',
    manifests: { ...manifests, '0.3.0': [...cards, ...extra].map((x) => x.id) },
  })
  const replay = more.validate(out.state)
  assert.ok(replay.unlockedAchievements.includes('full'))
  assert.equal(more.summary(replay).cardCount, cards.length)
  const pack = more.draw(replay, 10)
  assert.ok(pack.results.every((r) => r.id.startsWith('expansion_')))
  assert.deepEqual(more.validate(pack.state), pack.state)
})
test('V1 full collection, final partial pack, duplicates, achievements and settings migrate once', () => {
  const ids = manifests['0.1.0'].map((id) => game.cardById.get(id).playerId)
  const old = {
    version: 1,
    history: [],
    settings: { mode: 'explore', quick: true, sound: true },
    owned: {},
    unlocked: ['first', 'ten', 'fifty', 'hundred', 'trip', 'world', 'team', 'legends', 'repeat', 'complete'],
  }
  function add(mode, size, ids) {
    const at = 100 + old.history.length
    old.history.push({ at, mode, size, ids })
    for (const id of ids) {
      const v = old.owned[id]
      old.owned[id] = { first: v?.first || at, count: (v?.count || 0) + 1, last: at, mode, size }
    }
  }
  add('world', 1, [ids[0]])
  for (let i = 1; i < ids.length; i += 10) add('explore', 10, ids.slice(i, i + 10))
  for (let i = 0; i < 2; i++) add('world', 10, Array(10).fill(ids[0]))
  const s = game.validate(old)
  assert.deepEqual(s.settings, old.settings)
  assert.equal(s.history.length, old.history.length)
  assert.deepEqual(s.ownedCards[album(1).at(-1).id], old.owned[ids[0]])
  assert.equal(game.summary(s).clubs, 0)
  assert.equal(game.summary(s).draws, ids.length + 20)
  assert.ok(s.ownedCards[album(120).at(-2).id])
  assert.ok(s.unlockedAchievements.includes('legacy'))
  assert.ok(old.unlocked.every((id) => s.unlockedAchievements.includes(id)))
  assert.deepEqual(game.validate(s), s)
  const next = game.draw(s, 10).state
  assert.deepEqual(game.validate(next), next)
  old.owned[ids[0]].count++
  assert.throws(() => game.validate(old))
})
test('10,000 consecutive single draws keep accurate totals and replay', () => {
  let s = game.fresh()
  let seed = 127
  for (let i = 0; i < 10000; i++)
    s = game.draw(s, 1, (n) => {
      seed = (seed * 16807) % 2147483647
      return seed % n
    }).state
  const restored = game.validate(JSON.parse(JSON.stringify(s)))
  assert.deepEqual(restored, s)
  const a = game.summary(restored)
  assert.equal(a.draws, 10000)
  assert.equal(a.cardCount + a.duplicates, a.draws)
  assert.equal(game.recent(restored).length, 6)
})
test('Malformed or conflicting saves are rejected', () => {
  const good = game.draw(game.fresh(), 10, () => 0).state
  for (const corrupt of [
    (s) => (s.version = 9),
    (s) => (s.catalogVersion = 'future'),
    (s) => (s.history[0].catalogVersion = 'unknown'),
    (s) => (s.history[0].ids[0] = 'invalid'),
    (s) => (s.history[0].mode = 'explore'),
    (s) => (s.history[0].mode = 'national'),
    (s) => (s.history[0].at = null),
    (s) => s.ownedCards[cards[0].id].count++,
    (s) => s.unlockedAchievements.push('complete'),
    (s) => (s.settings.quick = 'false'),
    (s) => s.history[0].ids.pop(),
  ]) {
    const changed = structuredClone(good)
    corrupt(changed)
    assert.throws(() => game.validate(changed))
  }
})
test('Search supports aliases, accents, filters, teams and sort', () => {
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
  assert.equal(game.search(state, { ownership: 'missing' }).length, players.length - 1)
  assert.equal(game.search(state, { q: '巴萨' }, 'cards').length, game.squads.get('club_barcelona').length)
  state = game.draw(state, 10, (n) => (n === players.length ? 10 : 0), Date.now() + 100).state
  assert.equal(game.search(state, { sort: 'count' })[0].number, 11)
  assert.equal(game.search(state, { sort: 'first' })[0].number, 11)
})
