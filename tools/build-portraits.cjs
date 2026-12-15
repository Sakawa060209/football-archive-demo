// Compose an original static, 96 × 128 pixel illustration for each senior team.
const fs = require('node:fs')
const { PNG } = require('pngjs')
const cards = require('../data/cards.json')
const teams = new Map(require('../data/clubs.json').map((t) => [t.id, t]))
const heads = new Map()
const digits = [
  '111101101101111',
  '010110010010111',
  '111001111100111',
  '111001111001111',
  '101101111001001',
  '111100111001111',
  '111100111101111',
  '111001001001001',
  '111101111101111',
  '111101111001111',
]
const poses = {
  // elbows, hands, knees, feet, ball
  dribble: [
    [21, 70],
    [14, 83],
    [70, 73],
    [77, 63],
    [27, 98],
    [16, 108],
    [55, 95],
    [52, 113],
    [76, 111],
  ],
  control: [
    [22, 68],
    [23, 82],
    [70, 68],
    [69, 82],
    [34, 98],
    [29, 113],
    [57, 93],
    [70, 97],
    [75, 111],
  ],
  sprint: [
    [19, 66],
    [11, 74],
    [70, 75],
    [82, 68],
    [28, 101],
    [14, 98],
    [57, 94],
    [60, 112],
    [80, 109],
  ],
  strike: [
    [21, 63],
    [10, 58],
    [73, 65],
    [84, 56],
    [36, 99],
    [32, 114],
    [61, 93],
    [78, 91],
    [81, 74],
  ],
  keeper: [
    [20, 63],
    [13, 52],
    [73, 64],
    [83, 54],
    [30, 97],
    [26, 114],
    [60, 97],
    [66, 114],
    [47, 107],
  ],
}
const ink = [18, 14, 30],
  white = [250, 250, 255],
  gold = [255, 192, 31]
const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16))
const tint = (color, k) => color.map((v) => Math.min(255, Math.floor(v * k)))
function face(id) {
  if (heads.has(id)) return heads.get(id)
  const head = PNG.sync.read(fs.readFileSync('assets/players/heads/' + id + '.png'))
  const shades = []
  for (let i = 0; i < head.data.length; i += 4) {
    const [r, g, b, a] = head.data.subarray(i, i + 4)
    if (a > 180 && r > 85 && r > g * 1.12 && g > b && r - b > 42) shades.push([r, g, b])
  }
  shades.sort((a, b) => a[0] - b[0])
  const skin = shades[Math.floor(shades.length * 0.68)] || [233, 165, 116]
  heads.set(id, { head, skin })
  return { head, skin }
}
function render(c) {
  const img = new PNG({ width: 96, height: 128 }),
    { art } = c,
    keeper = art.pose === 'keeper'
  const { head, skin } = face(art.head)
  const { colors, pattern } = teams.get(c.teamId).kit
  const goalie =
    art.head === 37 || art.head === 38
      ? ['#29283a', '#dfdeda', '#242632', '#262435']
      : ['#27c890', '#fff6a9', '#283750', '#11aa7a']
  const [shirt, trim, shorts, socks] = (keeper ? goalie : art.colors || colors).map(rgb)
  const [el, hl, er, hr, kl, fl, kr, fr, ball] = poses[art.pose]
  function dot(x, y, col) {
    if (x < 0 || x >= 96 || y < 0 || y >= 128) return
    const k = (x + y * 96) * 4
    for (let i = 0; i < 3; i++) img.data[k + i] = col[i]
    img.data[k + 3] = 255
  }
  function block(x, y, w, h, col) {
    for (let v = y; v < y + h; v++) for (let u = x; u < x + w; u++) dot(u, v, col)
  }
  function disc([x, y], r, col) {
    for (let j = -r; j <= r; j++)
      for (let i = -r; i <= r; i++) if (i * i + j * j <= r * r + 0.5) dot(x + i, y + j, col)
  }
  function line(a, b, r, col) {
    const steps = Math.max(Math.abs(a[0] - b[0]), Math.abs(a[1] - b[1]), 1)
    for (let i = 0; i <= steps; i++)
      disc(
        a.map((v, j) => v + Math.round(((b[j] - v) * i) / steps)),
        r,
        col,
      )
  }
  function limb(a, b, r, col) {
    line(a, b, r + 2, ink)
    line(a, b, r, tint(col, 0.56))
    line([a[0], a[1] - 1], [b[0], b[1] - 1], r - 1, col)
    line([a[0] + 2, a[1] - 2], [b[0] + 2, b[1] - 2], 1, tint(col, 1.14))
  }
  function leg(x, knee, foot) {
    limb([x, 83], knee, 6, skin)
    const top = knee.map((v, i) => Math.round((v * 2 + foot[i]) / 3))
    limb(top, foot, 5, socks)
    block(top[0] - 4, top[1], 9, 2, trim)
    const [x1, y1] = foot
    line([x1 - 3, y1 + 2], [x1 + 9, y1 + 4], 5, ink)
    line([x1 - 3, y1 + 1], [x1 + 8, y1 + 3], 3, [49, 51, 76])
    block(x1 - 2, y1 - 1, 7, 2, [129, 128, 160])
    block(x1 + 2, y1 + 1, 6, 1, white)
    block(x1 + 9, y1 + 8, 3, 2, ink)
    block(x1 - 2, y1 + 7, 3, 2, ink)
  }
  leg(36, kl, fl)
  leg(53, kr, fr)
  for (const x of [36, 53]) {
    limb([x, 78], [x + (x === 36 ? -2 : 2), 86], 8, shorts)
    block(x + (x === 36 ? -6 : 6), 78, 2, 10, trim)
  }
  for (const [x, e, h] of [
    [32, el, hl],
    [59, er, hr],
  ]) {
    limb(e, h, 5, keeper ? shirt : skin)
    limb([x, 55], e, 7, keeper || pattern !== 'sleeves' ? shirt : trim)
    block(e[0] - 5, e[1] - 2, 11, 3, art.captain && x === 59 ? gold : trim)
    disc(h, 8, ink)
    disc(h, 6, keeper ? white : tint(skin, 0.68))
    disc([h[0] + 1, h[1] - 1], 5, keeper ? gold : skin)
    block(h[0] - 2, h[1] - 5, 5, 2, keeper ? white : tint(skin, 1.15))
    block(h[0] + 1, h[1] + 1, 4, 2, keeper ? ink : tint(skin, 0.8))
  }
  const paint = (x, y) => {
    if (keeper) return shirt
    const alt = {
      stripes: Math.floor((x + 3) / 7) % 2,
      halves: x > 46,
      hoops: Math.floor(y / 5) % 2,
      sash: Math.abs(x + y - 110) < 5,
      checks: (Math.floor(x / 6) + Math.floor(y / 6)) % 2,
      band: y > 58 && y < 69,
      centre: x >= 42 && x <= 50,
      panel: x >= 36 && x <= 56,
      diagonal: x + y > 111,
    }
    return alt[pattern] ? trim : shirt
  }
  for (let y = 49; y <= 81; y++) {
    const radius = y < 58 ? 18 : 16
    for (let x = 45 - radius; x <= 45 + radius; x++) {
      const border = Math.abs(x - 45) >= radius - 1 || y > 79
      const shade = y > 76 ? 0.63 : x < 34 ? 0.68 : x < 39 ? 0.88 : x > 56 ? 0.82 : y < 59 ? 0.72 : 1
      dot(x, y, border ? ink : tint(paint(x, y), shade))
    }
  }
  line([38, 53], [46, 59], 1, trim)
  line([46, 59], [55, 53], 1, trim)
  block(53, 60, 5, 2, trim)
  block(54, 62, 3, 2, gold)
  if (c.number) {
    const number = String(c.number),
      dark = shirt.reduce((a, b) => a + b) < 470
    const fill = dark || c.teamId === 'club_barcelona' ? (c.teamId === 'club_barcelona' ? gold : white) : ink
    const outline = fill === ink ? white : ink
    for (const pass of [1, 0])
      for (let n = 0; n < number.length; n++) {
        const bits = digits[number[n]]
        for (let q = 0; q < bits.length; q++)
          if (bits[q] === '1')
            block(
              46 - number.length * 4 + n * 8 + (q % 3) * 2 - pass,
              65 + Math.floor(q / 3) * 2 - pass,
              2 + pass * 2,
              2 + pass * 2,
              pass ? outline : fill,
            )
      }
  }
  disc(ball, 13, ink)
  disc(ball, 11, [137, 148, 182])
  disc([ball[0] - 1, ball[1] - 2], 9, white)
  for (const [x, y] of [
    [-1, 0],
    [0, -9],
    [8, -3],
    [-9, -3],
    [-6, 7],
    [5, 7],
  ]) {
    const pt = [ball[0] + x, ball[1] + y]
    line(ball, pt, 0, [113, 121, 157])
    disc(pt, 3, [38, 37, 66])
  }
  const left = 49 - Math.floor(head.width / 2),
    top = 56 - head.height
  for (let y = 0; y < head.height; y++)
    for (let x = 0; x < head.width; x++) {
      const i = (x + y * head.width) * 4
      if (head.data[i + 3] >= 125) dot(left + x, top + y, head.data.subarray(i, i + 3))
    }
  return PNG.sync.write(img)
}
fs.mkdirSync('assets/players/teams', { recursive: true })
for (const c of cards) fs.writeFileSync('assets/players/teams/' + c.asset, render(c))
console.log('Built ' + cards.length + ' team portraits')
