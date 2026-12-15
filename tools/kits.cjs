// Compile national kit palettes into transparent sprite tiles. Run with pngjs installed.
const { PNG } = require('pngjs'),
  fs = require('node:fs')
const roster = require('../data/players.json')
const kits = {
  ESP: 'rb',
  ITA: 'bw',
  GER: 'wk',
  ENG: 'wb',
  BEL: 'rk',
  NED: 'ow',
  POL: 'wr',
  WAL: 'rw',
  UKR: 'yb',
  POR: 'rg',
  FRA: 'bw',
  BRA: 'yb',
  ARG: 'ak',
  URU: 'ak',
  COL: 'yb',
  CHI: 'rb',
  KOR: 'rk',
  JPN: 'bw',
  CHN: 'ry',
  IRN: 'wr',
  KSA: 'gw',
  IND: 'ab',
  THA: 'br',
  CIV: 'ow',
  CMR: 'gr',
  SEN: 'wg',
  NGA: 'gw',
  GHA: 'wk',
  MAR: 'rg',
  ALG: 'wg',
  USA: 'wb',
  CAN: 'rw',
  MEX: 'gw',
  TRI: 'rk',
  AUS: 'yg',
  NZL: 'ww',
  HUN: 'rw',
}
const color = {
  k: [38, 48, 75],
  a: [115, 199, 253],
  w: [253, 253, 255],
  y: [255, 221, 29],
  r: [240, 26, 49],
  g: [11, 189, 102],
  b: [39, 93, 231],
  o: [255, 106, 4],
  p: [186, 93, 255],
}
const types = [
  1, 12, 7, 4, 3, 9, 1, 12, 9, 8, 4, 7, 4, 1, 8, 4, 9, 2, 9, 1, 3, 12, 1, 7, 3, 9, 10, 7, 6, 2, 12, 6, 11, 8,
  9, 3, 7, 4, 8, 4, 1, 7, 12, 1, 5, 9, 4, 11, 1, 5, 7, 9, 1, 5, 9, 11, 3, 7, 1, 7, 3, 5, 6, 10, 2, 5, 6, 9,
  11, 2, 10, 5, 7, 3, 12, 9, 8, 12, 1, 6, 2, 3, 7, 12, 1, 12, 5, 7, 12, 3, 8, 9, 1, 12, 10, 4,
]
if (types.length !== roster.length - 24) throw Error('Missing sprite selection')
for (const [i, p] of roster.slice(24).entries()) {
  const base = types[i],
    keeper = p.position === 'GK'
  const kit = keeper ? ['gk', 'yk', 'pk', 'ak', 'ok'][p.number % 5] : kits[p.country]
  const image = PNG.sync.read(fs.readFileSync('assets/players/base/' + base + '.png'))
  const { data, width } = image
  for (let j = 0; j < data.length; j += 4) {
    const [r, g, b, a] = data.subarray(j, j + 4)
    if (!a) continue
    const x = ((j / 4) % width) / width,
      y = Math.floor(j / 4 / width) / width
    const shirt = r > 45 && r > g * 2.5 && r > b * 1.9,
      shorts = b > 42 && b > r * 2 && b > g * 1.45
    if (!shirt && !shorts) continue
    let swatch = shirt ? kit[0] : kit[1]
    if (shirt && !keeper && p.country === 'ARG' && y < 0.68 && Math.floor(x * 15) % 2) swatch = 'w'
    if (shirt && y > 0.72 && p.number % 3 === 0) swatch = 'w'
    const intensity = shirt ? r / 216 : b / 150
    const brightness = (0.92 + (p.number % 7) * 0.023) * intensity
    color[swatch].forEach((c, k) => (data[j + k] = Math.min(255, Math.round(c * brightness))))
  }
  fs.writeFileSync('assets/players/' + p.portrait.asset, PNG.sync.write(image))
}
