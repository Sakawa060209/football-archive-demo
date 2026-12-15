// Small script shards work over file://, where fetch(JSON) is commonly blocked.
const fs = require('node:fs')
const players = require('../data/players.json')
const countries = require('../data/countries.json')
const index = [],
  shards = {}
for (const {
  clubs,
  nationalTeam,
  honours,
  sources,
  birthDate,
  heightCm,
  foot,
  roles,
  ...player
} of players) {
  const chunk = Math.floor((player.number - 1) / 12)
  index.push({ ...player, chunk })
  shards[chunk] ??= {}
  shards[chunk][player.id] = { clubs, nationalTeam, honours, sources, birthDate, heightCm, foot, roles }
}
fs.mkdirSync('data/profiles', { recursive: true })
fs.writeFileSync('data/index.js', 'window.WFA=' + JSON.stringify({ countries, players: index }) + ';\n')
for (const [chunk, profiles] of Object.entries(shards)) {
  fs.writeFileSync(
    'data/profiles/' + chunk + '.js',
    'Object.assign(window.profiles,' + JSON.stringify(profiles) + ');\n',
  )
}
