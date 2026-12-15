// Static sprites only. The edition manifest is the complete allowlist for writes.
const fs = require('node:fs')
const assert = require('node:assert/strict')
const { PNG } = require('pngjs')
const { poses, identities, swatches } = require('../data/portraits.json')
const cards = require('../data/cards.json')
const teams = require('../data/clubs.json')
const read = (path) => PNG.sync.read(fs.readFileSync('assets/' + path + '.png'))
const rgb = (hex) =>
  hex
    .slice(1)
    .match(/../g)
    .map((n) => parseInt(n, 16))
const ink = rgb('#151121')
const pixel = (img, x, y) => img.data.subarray((y * img.width + x) * 4, (y * img.width + x + 1) * 4)
function paint(img, x, y, color) {
  if (x < 0 || y < 0 || x >= img.width || y >= img.height) return
  const dst = pixel(img, x, y)
  dst.set(color)
  dst[3] = 255
}
function mix(a, b, n) {
  return a.map((v, i) => Math.round(v * (1 - n) + b[i] * n))
}
function tone(colors, v) {
  const step = Math.max(0, Math.min(colors.length - 1, v * (colors.length - 1)))
  const i = Math.floor(step)
  return mix(colors[i], colors[Math.ceil(step)], Math.round((step - i) * 2) / 2)
}
// Each pose was drawn with the same key colours. Only change the pigment,
// preserving the folds, foreshortening, gloves, boot studs and ball of the source.
function textile(color, value) {
  const light = mix(color, [255, 255, 255], 0.55)
  return tone([ink, mix(ink, color, 0.52), color, light], value)
}
function jersey(t, c, v, pose, kit) {
  const [shirt, trim] = kit
  const [cx, cy] = pose.collar,
    [sx, sy] = pose.sleeve
  const pattern = v.keeperKit ? 'trim' : t.kit.pattern
  const accent = pattern === 'stripes' ? (t.type === 'club' ? rgb('#ffbf30') : ink) : trim
  return (x, y, l) => {
    const u = x - cx - Math.round((y - cy) * pose.lean)
    const band = Math.abs(x - sx) < 7 && Math.abs(y - sy - Math.round((x - sx) * 0.23)) < 2
    const collar = Math.abs(u) < 6 && Math.abs(y - cy + Math.floor(Math.abs(u) / 2)) < 2
    const cuff = Math.abs(x - sx) < 7 && Math.abs(y - sy - 4) < 1.5
    let cloth = shirt
    if (pattern === 'stripes' && Math.floor((u + 3) / 6) % 2 !== 0) cloth = trim
    if (['checks', 'checkers'].includes(pattern) && (Math.floor(u / 5) + Math.floor(y / 5)) % 2 !== 0)
      cloth = trim
    if (pattern === 'centre' && Math.abs(u) <= 3) cloth = Math.abs(u) === 3 ? [242, 241, 247] : trim
    if (cuff || collar) cloth = accent
    if (c.art.captain && band) cloth = [255, 193, 28]
    return textile(cloth, l)
  }
}
const digits = ['75557', '26227', '71747', '71717', '55711', '74717', '74757', '71111', '75757', '75717']
function insignia(img, pose, team, card, v) {
  const [cx, cy] = pose.number
  const colors = v.keeperKit || card.art.colors || team.kit.colors
  const dark = rgb(colors[0]).reduce((a, b) => a + b) < 455
  const color = v.keeperKit
    ? [255, 255, 242]
    : dark
      ? team.id === 'club_barcelona'
        ? [255, 225, 69]
        : [255, 255, 242]
      : ink
  const chars = String(card.number)
  for (let i = 0; i < chars.length; i++) {
    const bits = digits[Number(chars[i])]
    for (let j = 0; j < 5; j++)
      for (let k = 0; k < 3; k++)
        if (Number(bits[j]) & (4 >> k)) {
          const x = cx + i * 4 + k - (2 * chars.length - 1),
            y = cy - 2 + j
          paint(img, x, y, color)
        }
  }
  const badge = card.crest || team.identifier?.asset
  if (!badge) return
  const emblem = read('crests/' + badge.slice(0, -4))
  const [bx, by] = pose.badge
  for (let y = 0; y < 5; y++)
    for (let x = 0; x < 5; x++) {
      const p = pixel(
        emblem,
        Math.floor(((x + 0.5) * emblem.width) / 5),
        Math.floor(((y + 0.5) * emblem.height) / 5),
      )
      if (p[3] > 105) paint(img, bx + x - 2, by + y - 2, p)
    }
}
// The mask is painted in pose coordinates. Each nonzero channel identifies
// a material and its intensity encodes the fold or highlight at that pixel.
function body(v, pose, skin, t, c) {
  const src = read('players/templates/' + v.bodyTemplate)
  const mask = read('players/masks/' + v.bodyTemplate)
  assert(src.width === 96 && src.height === 128 && mask.width === 96 && mask.height === 128)
  const dest = new PNG({ width: 96, height: 128 })
  const kit = (v.keeperKit || c.art.colors || t.kit.colors).map(rgb)
  const shirt = jersey(t, c, v, pose, kit)
  for (let y = 0; y < 128; y++)
    for (let x = 0; x < 96; x++) {
      const p = pixel(src, x, y)
      if (!p[3]) continue
      const row = y + pose.dy
      if (row < (v.headAnchor || pose.headAnchor).y - 12) continue
      const [red, green, blue] = pixel(mask, x, y)
      const light = (Math.max(red, green, blue) - 1) / 254
      let color = p
      if (red) color = tone(skin, light)
      else if (green && blue) color = textile(kit[3], light)
      else if (green) color = shirt(x, row, light)
      else if (blue) color = textile(kit[2], light)
      paint(dest, x, row, color)
    }
  insignia(dest, pose, t, c, v)
  return dest
}
// Identity PNGs use a fixed palette. Both styles share a single set of eyes
// and facial features. No sampling of a player's complexion from a portrait.
function identity(img, person, v, pose, skin) {
  const { width, height } = person
  const { x: cx, y: chin } = v.headAnchor || pose.headAnchor
  const colors = new Map()
  const hair = [ink, rgb(person.hair.shadow), rgb(person.hair.base), rgb(person.hair.highlight)]
  for (const [name, target] of Object.entries({ skin, hair, dye: v.dye?.map(rgb) })) {
    if (!target) continue
    for (let i = 0; i <= 6; i++) {
      colors.set(tone(swatches[name], i / 6).join(','), tone(target, i / 6))
    }
  }
  const base = read('players/identities/' + person.playerId)
  const style = v.overlay && read('players/identities/' + v.overlay)
  for (const layer of [base, style].filter(Boolean)) {
    assert.equal(layer.width, width)
    assert.equal(layer.height, height)
    for (let y = 0; y < height; y++)
      for (let x = 0; x < width; x++) {
        const p = pixel(layer, x, y)
        if (!p[3]) continue
        if (layer === style) assert.equal(pixel(base, x, y)[3], 0, 'overlay intersects shared features')
        const key = p.subarray(0, 3).join(',')
        assert(colors.has(key) || key === '255,246,234', person.playerId + ' unknown palette entry ' + key)
        paint(img, cx - Math.floor(width / 2) + x, chin - height + 1 + y, colors.get(key) || p)
      }
  }
}
const output = new Map()
assert.equal(identities.length, 12)
for (const person of identities) {
  assert.equal(person.versions.length, 2)
  const { deep, shadow, base, highlight } = person.skin
  const skin = [deep, shadow, base, highlight].map(rgb)
  for (const v of person.versions) {
    const c = cards.find((c) => c.id === v.cardId)
    assert(
      c &&
        c.playerId === person.playerId &&
        c.asset === c.id + '.png' &&
        c.art.edition === '0.2.1' &&
        c.number,
    )
    assert.equal(c.art.pose, v.bodyTemplate)
    assert.equal(c.art.head, v.head)
    const t = teams.find((t) => t.id === c.teamId)
    const pose = poses[v.bodyTemplate]
    const img = body(v, pose, skin, t, c)
    identity(img, person, v, pose, skin)
    output.set(c.asset, PNG.sync.write(img))
  }
}
assert.equal(output.size, 24)
for (const [asset, bytes] of output) fs.writeFileSync('assets/players/teams/' + asset, bytes)
console.log(output.size + ' portraits built')
