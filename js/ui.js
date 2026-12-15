'use strict'
const { players, countries } = window.WFA
const game = createArchive(players),
  total = players.length,
  allCountries = Object.keys(countries).length
const $ = (selector) => document.querySelector(selector)
const app = $('#app'),
  dialog = $('#dialog')
const positions = { GK: '门将', DF: '后卫', MF: '中场', FW: '前锋' }
const rarityName = { N: '普通', R: '稀有', SR: '史诗', SSR: '传奇', HOF: '殿堂' }
const modeName = { world: '世界随机', explore: '新球员探索' }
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
  `<img class="sprite" ${lazy ? 'loading="lazy"' : ''} src="assets/players/${p.portrait.asset}" alt="" data-player-art>`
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
        `<a href="#${id}" ${page === id || (page === 'profile' && id === 'archive') ? 'aria-current="page"' : ''}>${icon(id)}${title}</a>`,
    )
    .join('')}</nav>
  <div class="tools">${btn('sound', icon(state.settings.sound ? 'sound' : 'mute'), 'square', state.settings.sound ? '关闭音效' : '打开音效')}
  <a class="square ${page === 'settings' ? 'selected' : ''}" aria-label="设置" title="设置" href="#settings">${icon('settings')}</a></div></div>`
}
function card(p, locked = false, eager = false) {
  return `<span class="card r${p.rarity} ${locked ? 'locked' : ''}">
    <span class="frame"></span>
    <span class="grade">${p.rarity}</span>
    <span class="position">${p.roles?.[0] || p.position}</span>
    <span class="nation">${flag(p.country)}</span>
    <span class="figure">${sprite(p, !eager)}</span>
    <span class="cardName" style="font-size:${Math.min(10.8, 58 / p.name.short.length)}cqw">${p.name.short}</span>
    <span class="cardNo">No.${num(p)}</span>
    ${locked ? '<span class="unknown">?</span>' : ''}
  </span>`
}
function flipCard(p, detail = false) {
  const info = state.owned[p.id]
  return `<button class="flip" data-act="flip" aria-label="翻转${p.name.short}的球员卡" aria-pressed="false">
 ${card(p, !info && !preview(p), true)}
 <span class="reverse"><b>NO. ${num(p)}</b>${art('emblem')}<strong>${p.name.zh}</strong>
 <small>${p.name.en}</small>
 <span>${flag(p.country)} ${countries[p.country].name} · ${positions[p.position]}</span>
 <span>${p.rarity} · ${rarityName[p.rarity]} · ${info ? '已收录 ×' + info.count : '未收录'}</span>
 ${detail && p.heightCm ? '<span>' + p.heightCm + ' cm</span>' : ''}</span></button>`
}
function tile(p, show = false) {
  const entry = state.owned[p.id],
    locked = !entry && !show
  return `<button class="tile" data-act="profile:${p.id}" aria-label="${p.name.zh} · ${entry ? '已收录' : '未收录'}">${card(p, locked)}
 <span class="caption">${flag(p.country)} ${countries[p.country].name} · ${positions[p.position]} ${entry?.count > 1 ? '<b>×' + entry.count + '</b>' : ''}</span></button>`
}
function controls() {
  const explore = state.settings.mode === 'explore',
    left = total - game.summary(state).count
  return `<div class="controls">
 <div class="mode-line"><div class="switch">
 ${btn('mode:world', icon('globe') + '世界随机', explore ? '' : 'active')}
 ${btn('mode:explore', icon('compass') + '新球员探索', explore ? 'active' : '')}
 </div>${btn('rules', '?', 'help', '查看抽取规则')}</div>
 ${
   explore && !left
     ? '<div class="completed">图鉴已集齐！切换到世界随机可继续抽取。</div>'
     : `<div class="actions">
 ${btn('draw:1', art('single') + '单次抽取', 'action blue')}
 ${btn('draw:10', art('multi') + (explore && left < 10 ? '抽取剩余 ' + left + ' 张' : '十连抽取'), 'action gold')}
 </div>`
 }
 </div>`
}
function dashboard() {
  const a = game.summary(state)
  const items = [
    ['cards', '已收集球员', a.count, total],
    ['book', '图鉴完成率', pct(a.count, total)],
    ['globe', '已收集国家', a.countries, allCountries],
    ['duplicate', '重复抽取', a.duplicates],
  ]
  return `<section class="panel dashboard">${items.map(([ic, title, value, max], i) => `<div>${art(ic)}<div><small>${title}</small><strong>${value}${max ? ` <em>/ ${max}</em>` : ''}</strong>${i === 1 ? bar(a.count, total) : ''}</div></div>`).join('')}</section>`
}
const featured = [2, 1, 11],
  highlights = [10, 3, 9, 5, 13, 8]
const preview = (p) => featured.includes(p.number) || highlights.includes(p.number)
const findNo = (n) => players.find((p) => p.number === n)
function home(drawPage = false) {
  const recent = game.recent(state),
    last = recent[0]
  const extras = featured.map(findNo).filter((p) => !recent.includes(p))
  const sides = [...recent.slice(1), ...extras]
  const showcase = last ? [sides[0], last, sides[1]] : featured.map(findNo)
  return `<section class="hero ${drawPage ? 'draw-room' : ''}">
 <div class="copy">
 <div class="eyebrow">${icon('star')} WORLD FOOTBALL ARCHIVE ${icon('star')}</div>
 <h1>${drawPage ? '球星<span>抽取</span>' : '世界足球<span>像素图鉴</span>'}</h1>
 <p>${drawPage ? (state.settings.mode === 'world' ? '每位球员等概率出现，可重复收藏。' : '仅抽取未收录球员，还剩 ' + (total - game.summary(state).count) + ' 位。') : '跨越六大洲，收集 ' + total + ' 位现役与传奇球星。'}</p>
 ${controls()}
 </div>
 <div class="display">${showcase.map((p, i) => `<button class="cover c${i}" data-act="profile:${p.id}" aria-label="查看${p.name.short}档案">${card(p, false, true)}</button>`).join('')}
 <i class="glint g1"></i><i class="glint g2"></i><i class="glint g3"></i><i class="glint g4"></i>
 ${last ? `<div class="latest">最近获得 · ${last.name.short}　${datetime(state.owned[last.id].last)}</div>` : ''}</div></section>
 ${drawPage ? drawHistory() : dashboard() + heading(last ? 'draw' : 'star', last ? '最近收藏' : '精选球星', btn('go:archive', '查看图鉴 ' + icon('next'), 'link')) + `<div class="grid">${(last ? recent : highlights.map(findNo)).map((p) => tile(p, true)).join('')}</div>`}
 `
}
