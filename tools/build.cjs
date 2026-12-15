// Browser shards contain no fetch calls and can be opened over file://.
const fs = require('node:fs'),
  assert = require('node:assert/strict')
const players = require('../data/players.json'),
  teams = require('../data/clubs.json'),
  cards = require('../data/cards.json'),
  countries = require('../data/countries.json'),
  manifests = require('../data/manifests.json')
const portraits = require('../data/portraits.json')
const remaster = portraits.identities.flatMap((p) => p.versions.map((v) => v.cardId))
assert.equal(new Set(remaster).size, 24)
for (const t of teams) {
  if (!t.identifier) continue
  const { asset, source, license } = t.identifier
  assert(
    fs.existsSync('assets/crests/' + asset) &&
      source.startsWith('https://') &&
      license.startsWith('https://'),
    t.id,
  )
}
const catalogVersion = '0.2.0'
function keyed(rows) {
  const map = new Map(rows.map((x) => [x.id, x]))
  assert.equal(map.size, rows.length, 'duplicate ID')
  return map
}
const people = keyed(players),
  clubs = keyed(teams),
  all = keyed(cards),
  pairs = new Set()
const index = [],
  shards = {},
  miniCards = []
const uniqueRolls = new Set()
for (const [version, ids] of Object.entries(manifests)) {
  assert.equal(new Set(ids).size, ids.length)
  assert(
    ids.every((id) => all.has(id)),
    version,
  )
  if (version === '0.1.0') {
    for (const id of ids) {
      const c = all.get(id)
      assert(c.type === 'national' && !uniqueRolls.has(c.playerId))
      uniqueRolls.add(c.playerId)
    }
  }
}
assert.deepEqual(
  new Set(manifests[catalogVersion]),
  new Set(all.keys()),
  'create a new catalog manifest before expanding',
)
for (const { honours, sources, birthDate, heightCm, foot, ...player } of players) {
  const chunk = Math.floor((player.number - 1) / 12)
  assert(player.cardIds.length > 0 && new Set(player.cardIds).size === player.cardIds.length)
  assert(player.cardIds.every((id) => all.get(id)?.playerId === player.id))
  index.push({ ...player, chunk })
  shards[chunk] ??= {}
  shards[chunk][player.id] = { honours, sources, birthDate, heightCm, foot, details: {} }
}
for (const {
  art,
  periods,
  number,
  numberSource,
  scope,
  appearances,
  goals,
  competitions,
  honours,
  ...c
} of cards) {
  const p = people.get(c.playerId),
    t = clubs.get(c.teamId)
  assert(p?.cardIds.includes(c.id) && t && t.type === c.type, c.id)
  const pair = p.id + '/' + t.id
  assert(!pairs.has(pair), pair)
  pairs.add(pair)
  assert(periods.length && periods.every((r) => r.start > 1800 && (!r.end || r.end >= r.start)), c.id)
  for (const [key, sum] of Object.entries({ appearances, goals })) {
    assert.equal(
      sum,
      periods.every((r) => Number.isInteger(r[key]) && r[key] >= 0)
        ? periods.reduce((n, r) => n + r[key], 0)
        : null,
      c.id,
    )
  }
  assert(scope === (c.type === 'club' ? 'domestic_league' : 'senior_international'))
  assert(
    !c.crest ||
      t.crests.some(
        (x) => x.asset === c.crest && x.from <= art.reference && (!x.to || x.to >= art.reference),
      ),
    c.id,
  )
  assert(fs.existsSync('assets/players/teams/' + c.asset), c.id)
  if (c.crest) assert(fs.existsSync('assets/crests/' + c.crest))
  if (numberSource) assert(number && /^https:\/\//.test(numberSource), c.id)
  assert.equal(remaster.includes(c.id), art.edition === '0.2.1', c.id)
  miniCards.push({
    ...c,
    pose: art.edition ? art.pose : undefined,
    printedNumber: !art.edition && number !== art.printedNumber ? art.printedNumber : undefined,
    shirt: number,
    years: periods.map((r) => [r.start, r.end]),
  })
  shards[Math.floor((p.number - 1) / 12)][p.id].details[c.id] = {
    numberSource,
    periods,
    scope,
    appearances,
    goals,
    competitions,
    honours,
    reference: art.reference,
  }
}
assert(remaster.every((id) => all.has(id)))
const data = { remaster, catalogVersion, countries, players: index, teams, cards: miniCards, manifests }
fs.mkdirSync('data/profiles', { recursive: true })
fs.writeFileSync('data/index.js', 'window.WFA=' + JSON.stringify(data) + ';\n')
for (const [chunk, profiles] of Object.entries(shards)) {
  fs.writeFileSync(
    'data/profiles/' + chunk + '.js',
    'Object.assign(window.profiles,' + JSON.stringify(profiles) + ');\n',
  )
}
console.log(index.length + ' players, ' + teams.length + ' teams, ' + miniCards.length + ' cards')
