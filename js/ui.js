'use strict'
const { players, countries, teams } = window.WFA
const game = createArchive(window.WFA),
  cardTotal = game.cards.length,
  total = players.length,
  allCountries = Object.keys(countries).length
const $ = (selector) => document.querySelector(selector)
const app = $('#app'),
  dialog = $('#dialog')
const positions = { GK: '门将', DF: '后卫', MF: '中场', FW: '前锋' }
const rarityName = { N: '普通', R: '稀有', SR: '史诗', SSR: '传奇', HOF: '殿堂' }
const modeName = {
  world: '世界随机',
  explore: '新卡探索',
  club: '俱乐部卡',
  national: '国家队卡',
  equal: '全卡等概率',
}
const tabs = { home: '首页', draw: '抽卡', archive: '图鉴', stats: '统计', awards: '成就' }
const paths = {
  home: 'M1 7h2V5h2V3h2V1h2v2h2v2h2v2h2v2h-2v6H9v-5H7v5H3V9H1z',
  draw: 'M5 1h9v2H5zM2 4h10v11H2zm2 2v7h6V6zm9-2h2v8h-2zM6 8h2v3H6z',
  archive: 'M1 2h5v1h4V2h5v12h-5v1H6v-1H1zm2 2v8h4V5H6V4zm6 1v7h4V4h-3v1z',
  stats: 'M1 8h3v7H1zM6 2h4v13H6zM12 5h3v10h-3z',
  awards: 'M3 1h10v2h3v5h-2v2h-3v1H9v2h3v2H4v-2h3v-2H5v-1H2V8H0V3h3zm-1 4v2h1v1h1V5zm10 0v3h1V7h1V5z',
  settings:
    'M6 0h4v2h2V1h2v2h1v2h-1v1h2v4h-2v2h1v1h-2v2h-2v-1h-1v2H6v-2H4v1H2v-2H1v-2h1v-1H0V6h2V4H1V3h2V1h2v1h1zM6 5v1H5v4h1v1h4v-1h1V6h-1V5z',
  sound: 'M1 6h3V4h2V2h2v12H6v-2H4v-2H1zm9-1h2v6h-2zm2-3h2v2h-2zm2 2h2v8h-2zm-2 8h2v2h-2z',
  mute: 'M1 6h3V4h2V2h2v12H6v-2H4v-2H1zm9-1h2v2h-2zm4 0h2v2h-2zm-2 2h2v2h-2zm-2 2h2v2h-2zm4 0h2v2h-2z',
  next: 'M5 2h2v2h2v2h2v4H9v2H7v2H5v-3h2V9h2V7H7V5H5z',
  back: 'M7 2h2v3H7v2h8v2H7v2h2v3H7v-2H5v-2H3V9H1V7h2V6h2V4h2z',
  star: 'M7 0h2v3h1v2h5v2h-2v2h-2v2h1v4h-2v-1H9v-1H7v1H6v1H4v-4h1V9H3V7H1V5h5V3h1z',
  globe:
    'M5 1h6v1h2v2h2v8h-2v2h-2v1H5v-1H3v-2H1V4h2V2h2zm0 2v1H4v2H3v2h2v2h2v3h3v-2h2V9H9V7H7V5h2V3zm6 1v2h2V4z',
  compass:
    'M5 1h6v1h2v2h2v8h-2v2h-2v1H5v-1H3v-2H1V4h2V2h2zm0 2v2H3v6h2v2h6v-2h2V5h-2V3zm4 3h2V5h1v2h-1v2H9v1H7v1H5v1H4v-2h1V8h2V7h2z',
  tick: 'M1 7h2v2h2v2h1V9h2V7h2V5h2V3h3v3h-2v2h-2v2H9v2H7v2H4v-2H2v-2H1z',
  close: 'M2 2h3v2h2v2h2V4h2V2h3v3h-2v2h-2v2h2v2h2v3h-3v-2H9v-2H7v2H5v2H2v-3h2V9h2V7H4V5H2z',
}
const icon = (name) =>
  `<svg class="ico" viewBox="0 0 16 16" aria-hidden="true"><path fill="currentColor" fill-rule="evenodd" d="${paths[name]}"/></svg>`
const art = (name) => `<img class="art" src="assets/icons/${name}.png" alt="">`
const esc = (v) =>
  String(v).replace(
    /[&<>"']/g,
    (s) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[s],
  )
const num = (p) => String(p.number).padStart(4, '0')
const pct = (n, d) => Number(((n / d) * 100).toFixed(1)) + '%'
const flag = (code) =>
  `<img class="flag" src="assets/flags/${countries[code].flag}.svg" alt="${countries[code].name}">`
const sprite = (p, lazy = true) =>
  `<img class="sprite" ${lazy ? 'loading="lazy"' : ''} src="assets/players/${p.portrait.asset}?v=021" alt="" data-player-art ${p.printedNumber !== undefined ? 'data-shirt-card="' + p.id + '"' : ''}>`
const datetime = (t) =>
  new Date(t).toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  })
const btn = (action, label, klass = 'soft', title = '') =>
  `<button type="button" class="${klass}" data-act="${action}" ${title ? 'aria-label="' + title + '" title="' + title + '"' : ''}>${label}</button>`
const bar = (n, d) => `<div class="meter"><i style="width:${pct(n, d)}"></i></div>`
const heading = (ico, text, aside = '') =>
  `<div class="section-title"><h2>${icon(ico)}${text}</h2>${aside}</div>`
function navbar() {
  $('#header').innerHTML = `<div class="wrap navbar">
  <a href="#home" class="brand">${art('emblem')}<span>世界足球图鉴<small>FOOTBALL ARCHIVE</small></span></a>
  <nav>${Object.entries(tabs)
    .map(
      ([id, title]) =>
        `<a href="#${id}" ${page === id || (['profile', 'clubs', 'national', 'cards', 'studio'].includes(page) && id === 'archive') ? 'aria-current="page"' : ''}>${icon(id)}${title}</a>`,
    )
    .join('')}</nav>
  <div class="tools">${btn('sound', icon(state.settings.sound ? 'sound' : 'mute'), 'square', state.settings.sound ? '关闭音效' : '打开音效')}
  <a class="square ${page === 'settings' ? 'selected' : ''}" aria-label="设置" title="设置" href="#settings">${icon('settings')}</a></div></div>`
}
const typeLabel = { club: '俱乐部', national: '国家队' }
const yearText = ([a, b]) =>
  a === b ? String(a) : b == null ? (a === 2025 ? '2025*' : a + '–2025*') : a + '–' + b
const stint = (c) => c.years.map(yearText).join(' / ')
const teamName = (t) => t.name.zh + (t.type === 'national' ? '国家队' : '')
function crest(t, asset) {
  const description = asset ? '队徽' : t.identifier ? '球队标识 · 未按年代匹配' : '文字标识'
  asset ??= t.identifier?.asset
  return `<span class="crest" title="${esc(t.name.zh)} · ${description}"><span>${esc(t.abbr)}</span>${asset ? '<img data-crest src="assets/crests/' + asset + '" alt="' + esc(t.name.zh) + '队徽">' : ''}</span>`
}
const cardLabel = (c) => c.name.short + ' · ' + teamName(c.team)
function card(c, locked = false, eager = false) {
  const t = c.team,
    label = t.name.zh.length > 10 ? t.abbr : t.name.zh
  const ranges =
    c.years.length === 1
      ? yearText(c.years[0])
      : yearText([c.years[0][0], c.years.at(-1)[1]]) + ' · ' + c.years.length + '段'
  const flagCode =
    c.type === 'club'
      ? c.country
      : t.id === 'national_spain'
        ? 'ESP'
        : t.id === 'national_kuwait'
          ? null
          : c.country
  const colors = t.kit.colors
  return `<span class="card r${c.rarity} ${c.type} ${c.pose || ''} ${locked ? 'locked' : ''}" style="--shirt:${colors[0]};--trim:${colors[1]}">
 <span class="frame"></span><span class="kit-glow"></span>
 <span class="grade">${c.rarity}</span><span class="position">${c.roles?.[0] || c.position}</span>
 <span class="nation">${flagCode ? flag(flagCode) : ''}</span>
 ${crest(t, c.crest)}
 <span class="figure">${sprite(c, !eager)}</span>
 <span class="cardName" style="font-size:${Math.min(9.2, 60 / c.name.short.length)}cqw">${esc(c.name.short)}</span>
 <span class="cardNo" title="${esc(teamName(t))} · ${stint(c)}" style="font-size:${Math.min(5.8, 57 / (label.length + 0.52 * ranges.length + 0.6))}cqw">${esc(label)} <small>${ranges}</small></span>
 ${locked ? '<span class="unknown">?</span>' : ''}</span>`
}
function flipCard(c) {
  const info = state.ownedCards[c.id]
  return `<button class="flip" data-act="flip" aria-label="翻转${esc(cardLabel(c))}球星卡" aria-pressed="false">
 ${card(c, false, true)}
 <span class="reverse"><b>NO. ${String(c.serial).padStart(4, '0')}</b>${crest(c.team, c.crest)}<strong>${esc(c.name.zh)}</strong>
 <small>${esc(c.name.en)}</small><span>${esc(teamName(c.team))} ${c.shirt ? '#' + c.shirt : ''}</span>
 <span>${stint(c)}</span><span>${c.rarity} · ${info ? '已收录 ×' + info.count : '未收录'}</span></span></button>`
}
function playerCard(id) {
  const list = game.albums.get(id)
  return list.find((c) => state.ownedCards[c.id]) || list[0]
}
function tile(p, show = false) {
  const player = !p.playerId,
    c = player ? playerCard(p.id) : p
  const entry = state.ownedCards[c.id],
    album = game.albums.get(c.playerId)
  const label = player ? countries[p.country].name + ' · ' + positions[p.position] : teamName(c.team)
  const score = player
    ? album.filter((x) => state.ownedCards[x.id]).length + ' / ' + album.length
    : entry
      ? '×' + entry.count
      : '未收录'
  return `<button class="tile" data-act="profile:${p.id}" aria-label="${esc(p.name.zh + ' · ' + label + ' · ' + score)}">${card(c, !entry && !show)}
 <span class="caption">${player ? flag(p.country) : ''}<span>${esc(label)}</span><b>${score}</b></span></button>`
}
function controls() {
  const mode = state.settings.mode,
    explore = mode === 'explore',
    left = cardTotal - game.summary(state).cardCount
  return `<div class="controls"><div class="mode-line"><div class="switch">
 ${['world', 'explore'].map((m) => btn('mode:' + m, icon(m === 'world' ? 'globe' : 'compass') + modeName[m], mode === m ? 'active' : '')).join('')}
 <select aria-label="更多卡池" id="pool" class="${['club', 'national', 'equal'].includes(mode) ? 'active' : ''}">
 <option value="" disabled ${['world', 'explore'].includes(mode) ? 'selected' : ''}>更多卡池</option>
 ${['club', 'national', 'equal'].map((m) => '<option value="' + m + '" ' + (mode === m ? 'selected' : '') + '>' + modeName[m] + '</option>').join('')}</select>
 </div>${btn('rules', '?', 'help', '查看抽取规则')}</div>
 ${
   explore && !left
     ? '<div class="completed">全卡已集齐！切换卡池可继续抽取。</div>'
     : `<div class="actions">
 ${btn('draw:1', art('single') + '单次抽取', 'action blue')}
 ${btn('draw:10', art('multi') + (explore && left < 10 ? '抽取剩余 ' + left + ' 张' : '十连抽取'), 'action gold')}</div>`
 }
 </div>`
}
function dashboard() {
  const a = game.summary(state)
  const items = [
    ['cards', '已收集球员', a.count, total],
    ['book', '独立卡片 · ' + pct(a.cardCount, cardTotal), a.cardCount, cardTotal],
    ['globe', '俱乐部 / 国家队', a.clubs + ' / ' + a.nations],
    ['duplicate', '重复抽取', a.duplicates],
  ]
  return `<section class="panel dashboard">${items.map(([ic, title, value, max], i) => `<div>${art(ic)}<div><small>${title}</small><strong>${value}${max ? ` <em>/ ${max}</em>` : ''}</strong>${i === 1 ? bar(a.cardCount, cardTotal) : ''}</div></div>`).join('')}</section>`
}
const pickFeatured = (n, j) => game.albums.get(players.find((p) => p.number === n).id).at(j)
const featured = [pickFeatured(2, 1), pickFeatured(1, 0), pickFeatured(11, -1)]
const highlights = [
  [12, 4],
  [3, -1],
  [17, -1],
  [5, 3],
  [13, 2],
  [8, 2],
].map(([n, j]) => pickFeatured(n, j))
function studio() {
  const samples = window.WFA.remaster.map((id) => game.cardById.get(id))
  return (
    title(
      'PLAYER ART · V0.2.1',
      '球员重制样卡',
      '<p>12 位球员，每人两支球队。点击卡片查看档案，预览不计入收藏。</p>',
    ) +
    '<div class="grid studio">' +
    samples.map((c) => tile(c, true)).join('') +
    '</div>'
  )
}
function home(drawPage = false) {
  const recent = game.recent(state),
    last = recent[0]
  const sides = [...recent.slice(1), ...featured.filter((c) => !recent.includes(c))]
  const showcase = last ? [sides[0], last, sides[1]] : featured
  const note = {
    world: '每位球员等概率出现，再从他的球队卡中随机抽取。',
    explore: '只抽未收录卡片，还剩 ' + (cardTotal - game.summary(state).cardCount) + ' 张。',
    equal: '每张独立卡片等概率出现，可重复收藏。',
    club: '从 ' + game.pools.club.length + ' 张俱乐部卡中等概率抽取。',
    national: '从 ' + game.pools.national.length + ' 张国家队卡中等概率抽取。',
  }
  return `<section class="hero ${drawPage ? 'draw-room' : ''}"><div class="copy">
 <div class="eyebrow">${icon('star')} WORLD FOOTBALL ARCHIVE ${icon('star')}</div>
 <h1>${drawPage ? '球星<span>抽取</span>' : '世界足球<span>像素图鉴</span>'}</h1>
 <p>${drawPage ? note[state.settings.mode] : '收集 ' + total + ' 位球星的 ' + cardTotal + ' 张俱乐部与国家队卡。'}</p>${controls()}</div>
 <div class="display">${showcase.map((p, i) => `<button class="cover c${i}" data-act="profile:${p.id}" aria-label="查看${esc(cardLabel(p))}档案">${card(p, false, true)}</button>`).join('')}
 <i class="glint g1"></i><i class="glint g2"></i><i class="glint g3"></i><i class="glint g4"></i>
 ${last ? `<div class="latest">最近获得 · ${esc(cardLabel(last))}</div>` : ''}</div></section>
 ${drawPage ? drawHistory() : dashboard() + heading(last ? 'draw' : 'star', last ? '最近收藏' : '精选球星', btn('go:studio', '24 张重制样卡 ' + icon('next'), 'link')) + `<div class="grid">${(last ? recent : highlights).map((p) => tile(p, true)).join('')}</div>`}`
}
