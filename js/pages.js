'use strict'

const filters = {
  q: '',
  ownership: '',
  country: '',
  position: '',
  rarity: '',
  decade: '',
  status: '',
  sort: '',
}
const countryOptions = Object.entries(countries)
  .sort(([, a], [, b]) => a.name.localeCompare(b.name, 'zh-CN'))
  .map(([id, c]) => [id, c.name])
const decades = Array.from({ length: 10 }, (_, i) => [1930 + i * 10, 1930 + i * 10 + ' 年代'])
const PAGE_SIZE = 24
let archivePage = 1
let profileTab = 'bio'
let profileOrigin = 'archive'

function title(en, zh, extra = '') {
  return (
    '<div class="page-heading"><div class="eyebrow">' + en + '</div><h1>' + zh + '</h1>' + extra + '</div>'
  )
}

function selectFilter(field, label, options, defaultLabel = '全部') {
  const choices = [['', defaultLabel], ...options]
  return (
    '<label>' +
    label +
    '<select id="' +
    field +
    '" data-filter="' +
    field +
    '">' +
    choices
      .map(
        ([value, name]) =>
          '<option value="' +
          value +
          '" ' +
          (String(filters[field]) === String(value) ? 'selected' : '') +
          '>' +
          name +
          '</option>',
      )
      .join('') +
    '</select></label>'
  )
}

const galleries = { archive: '球员图鉴', clubs: '俱乐部图鉴', national: '国家队图鉴', cards: '全部卡片' }
let galleryKey = ''
function galleryContext() {
  const id = path()[1]
  const team = game.teamById.get(id)
  const type = page === 'clubs' ? 'club' : page === 'national' ? 'national' : null
  return { team: type && type === team?.type ? team : null, type }
}
function archive() {
  const key = location.hash
  if (galleryKey !== key) {
    Object.keys(filters).forEach((k) => (filters[k] = ''))
    archivePage = 1
    galleryKey = key
  }
  const { team, type } = galleryContext(),
    isList = type && !team,
    people = page === 'archive'
  const rows = team ? game.squads.get(team.id) : type ? game.pools[type] : game.cards
  const count = people ? game.summary(state).count : rows.filter((c) => state.ownedCards[c.id]).length,
    max = people ? total : rows.length
  const nav = Object.entries(galleries)
    .map(([id, label]) => `<a href="#${id}" class="${page === id ? 'active' : ''}">${label}</a>`)
    .join('')
  return (
    title(
      'COLLECTION INDEX',
      team ? esc(teamName(team)) : galleries[page],
      `<div class="archive-progress"><strong>${count} <small>/ ${max} ${people ? '人' : '张'}</small></strong>${bar(count, max)}</div>`,
    ) +
    `<nav class="gallery">${nav}</nav>${team ? '<a class="link back-team" href="#' + page + '">← 返回' + galleries[page] + '</a>' : ''}
 <section class="panel filters" aria-label="图鉴筛选"><div class="search-row"><label for="search">${isList ? '搜索球队' : '搜索球员'}</label><div class="search-box"><input id="search" type="search" data-filter="q" value="${esc(filters.q)}" placeholder="${isList ? '队名、英文或简称' : people ? '中文、英文或别名' : '球员、球队或简称'}">${btn('clear', '清空筛选', 'soft')}</div></div>` +
    (isList
      ? ''
      : '<div class="filter-row">' +
        selectFilter('ownership', '收藏状态', [
          ['owned', '已收录'],
          ['missing', '未收录'],
        ]) +
        selectFilter('country', '国家 / 地区', countryOptions) +
        selectFilter('position', '位置', Object.entries(positions)) +
        selectFilter(
          'rarity',
          '稀有度',
          game.rarities.map((id) => [id, id + ' · ' + rarityName[id]]),
        ) +
        selectFilter('decade', '活跃年代', decades) +
        selectFilter('status', '职业状态', [
          ['active', '现役'],
          ['retired', '退役'],
        ]) +
        selectFilter(
          'sort',
          '排序',
          [
            ['name', '姓名'],
            ['rarity', '稀有度'],
            ['first', '首次收藏'],
            ['count', '抽取次数'],
          ],
          '编号',
        ) +
        '</div>') +
    '</section><div id="archive-results">' +
    archiveResults() +
    '</div>'
  )
}
function teamTile(t) {
  const list = game.squads.get(t.id),
    n = list.filter((c) => state.ownedCards[c.id]).length
  return `<a class="panel team-tile" style="--shirt:${t.kit.colors[0]};--trim:${t.kit.colors[1]}" href="#${page}/${t.id}">${crest(t, t.identifier?.asset || t.crests.at(-1)?.asset)}
 <div><b>${esc(t.name.zh)}</b><small>${esc(t.name.en)} · ${n} / ${list.length}</small>${bar(n, list.length)}</div>${icon('next')}</a>`
}
function archiveResults() {
  const { team, type } = galleryContext(),
    isList = type && !team,
    people = page === 'archive'
  const list = isList
    ? teams
        .filter((t) => t.type === type && game.teamMatches(t.id, filters.q))
        .sort((a, b) => game.squads.get(b.id).length - game.squads.get(a.id).length)
    : game.search(state, { ...filters, teamId: team?.id }, people ? 'players' : 'cards')
  const pages = Math.max(1, Math.ceil(list.length / PAGE_SIZE))
  archivePage = Math.min(archivePage, pages)
  const items = list.slice((archivePage - 1) * PAGE_SIZE, archivePage * PAGE_SIZE)
  return (
    `<p class="result-label" role="status">共 ${list.length} ${isList ? '支球队' : people ? '位球员' : '张卡片'}</p>` +
    (items.length
      ? `<div class="${isList ? 'team-grid' : 'grid'}">${items.map((p) => (isList ? teamTile(p) : tile(p))).join('')}</div>`
      : '<div class="panel empty">没有找到符合条件的记录。</div>') +
    (pages > 1
      ? `<div class="pagination"><button class="soft" data-act="archive-page:-1" ${archivePage === 1 ? 'disabled' : ''}>上一页</button><span>${archivePage} / ${pages}</span><button class="soft" data-act="archive-page:1" ${archivePage === pages ? 'disabled' : ''}>下一页</button></div>`
      : '')
  )
}
const footName = { left: '左脚', right: '右脚', both: '双脚' }
const countryName = (p) => countries[p.country].name
const trophyFor = (name) =>
  name === '世界杯'
    ? 'world'
    : /金球|足球先生/.test(name)
      ? 'ball'
      : /欧冠|欧洲冠军杯/.test(name)
        ? 'cup'
        : 'trophy'
const panelTitle = (name) => '<h3>' + icon('star') + name + '</h3>'
const panel = (name, inner) =>
  '<section class="panel dossier-block">' + panelTitle(name) + inner + '</section>'
const facts = (rows) =>
  '<dl class="facts">' +
  rows.map(([key, value]) => '<div><dt>' + key + '</dt><dd>' + value + '</dd></div>').join('') +
  '</dl>'
const profileTabs = { bio: '球员档案', team: '球队卡', career: '生涯', honours: '荣誉', card: '收藏' }
function medals(honours, all = false) {
  if (!honours.length) return '<p class="muted">暂无记录。</p>'
  return (
    '<div class="medals">' +
    honours
      .map(
        ({ title, years }) =>
          '<div>' +
          art(trophyFor(title)) +
          '<b>' +
          title +
          '</b><strong>×' +
          years.length +
          '</strong>' +
          (all ? '<small>' + years.join('、') + '</small>' : '') +
          '</div>',
      )
      .join('') +
    '</div>'
  )
}
function timeline(rows) {
  return (
    '<ol class="timeline">' +
    rows
      .map(
        (r) =>
          `<li><time>${yearText([r.start, r.end])}</time><div><b>${esc(r.name)}${r.loan ? ' · 租借' : ''}</b><small>${r.appearances == null ? '出场与进球待核' : r.appearances + ' 场 · ' + r.goals + ' 球'}${r.cutoff ? ' · 统计至 ' + r.cutoff : ''}</small></div></li>`,
      )
      .join('') +
    '</ol>'
  )
}
function collectionFacts(c) {
  const info = state.ownedCards[c.id]
  return facts([
    ['收藏状态', info ? '<span class="emerald">已收录</span>' : '未收录'],
    ['累计获得', (info?.count || 0) + ' 次'],
    ['首次获得', info ? datetime(info.first) : '—'],
    ['最近获得', info ? datetime(info.last) : '—'],
    ['最近抽取', info ? modeName[info.mode] + ' · ' + (info.size === 1 ? '单抽' : '十连抽') : '—'],
  ])
}
function profile(p, d, c) {
  p = { ...p, ...d }
  const current = d.details[c.id],
    t = c.team,
    national = c.type === 'national',
    album = game.albums.get(p.id)
  const holds = album.filter((x) => state.ownedCards[x.id]).length
  const selection = `<section class="panel dossier-block album"><h3>${icon('star')}生涯卡册 <small>${holds} / ${album.length}</small></h3>
 <div class="album-list">${album.map((x) => `<button data-act="choose:${x.id}" aria-pressed="${x.id === c.id}">${sprite(x)}<span>${esc(teamName(x.team))}<small>${state.ownedCards[x.id] ? '已收录 ×' + state.ownedCards[x.id].count : '未收录'}</small></span></button>`).join('')}</div></section>`
  const teamRoute = '#' + (national ? 'national' : 'clubs') + '/' + t.id
  const cutoff = current.periods.find((r) => r.cutoff)?.cutoff
  const scope = national ? '成年国家队（含正式友谊赛）' : '一线队国内联赛（含地区联赛）'
  const teamBlock = panel(
    '本卡数据 · ' + esc(teamName(t)),
    `<div class="team-data">${crest(t, c.crest)}<div><strong>${current.appearances ?? '待核'}</strong> 出场</div><div><strong>${current.goals ?? '待核'}</strong> 进球</div><a href="${teamRoute}" class="link">球队图鉴 →</a></div>
 <p>${stint(c)}　${scope}${cutoff ? ' · 统计至 ' + cutoff : ''}</p>`,
  )
  const bio =
    `<section class="panel dossier-block"><div class="identity">${sprite(c, false)}<div><h1>${esc(p.name.zh)}</h1><p>${esc(p.name.en)}</p></div></div>` +
    facts([
      ['国籍', flag(p.country) + ' ' + countryName(p)],
      ['身高', p.heightCm ? p.heightCm + ' cm' : '暂无记录'],
      ['出生', p.birthDate || '暂无记录'],
      ['职业状态', p.status === 'active' ? '现役' : '退役'],
      ['惯用脚', footName[p.foot] || '暂无记录'],
      ['位置', positions[p.position] + (p.roles ? ' · ' + p.roles.join(' / ') : '')],
    ]) +
    '</section>' +
    teamBlock +
    panel('生涯主要荣誉', medals(p.honours.slice(0, 4)))
  const careerRows = (type) =>
    album
      .filter((x) => x.type === type)
      .flatMap((x) =>
        d.details[x.id].periods.map((r) => ({
          ...r,
          name: x.team.name.zh + (r.name !== x.team.name.en ? ' · ' + r.name : ''),
        })),
      )
      .sort((a, b) => a.start - b.start)
  const career =
    panel('一线队生涯 · 国内联赛', timeline(careerRows('club'))) +
    panel('成年国家队经历', timeline(careerRows('national')))
  const sourceLink = (url, label) =>
    url ? `<a target="_blank" rel="noopener" href="${esc(url)}">${label} ↗</a>` : ''
  const logo = t.crests.find((x) => x.asset === c.crest) || t.identifier
  const teamDetail =
    teamBlock +
    panel(
      '效力明细',
      timeline(current.periods) + current.periods.map((r) => sourceLink(r.source, '联赛数据来源')).join(''),
    ) +
    (national
      ? panel(
          '主要赛事与国家队荣誉',
          current.competitions.map((v) => '<p>' + esc(v) + '</p>').join('') +
            (current.honours.length ? medals(current.honours, true) : '<p>暂无已收录的冠军或个人荣誉。</p>'),
        )
      : '') +
    panel(
      '卡面资料',
      facts([
        ['球队', esc(t.name.en)],
        [
          '代表号码',
          c.shirt
            ? '#' +
              c.shirt +
              ' ' +
              (current.numberSource ? sourceLink(current.numberSource, '号码来源') : '· 示意')
            : '待核',
        ],
        [
          '球衣',
          c.pose === 'keeper'
            ? '门将代表款'
            : { representative: '代表款像素绘制', colors: '队色示意', neutral: '中性示意' }[t.kit.kind],
        ],
        [
          '队徽',
          logo
            ? sourceLink(logo.source, c.crest ? '对应年代队徽' : '球队标识 · 未按年代匹配') +
              (logo.license.startsWith('https://') ? ' ' + sourceLink(logo.license, '使用说明') : '')
            : '文字标识 ' + sourceLink(t.official || t.source, '查看球队'),
        ],
      ]) + '<p>卡面为代表形象，统计覆盖本队各段经历。</p>',
    )
  const collection =
    panel('本卡收藏记录', collectionFacts(c)) +
    panel(
      '生涯卡片 · ' + holds + ' / ' + album.length,
      '<div class="album-grid">' + album.map((x) => tile(x)).join('') + '</div>',
    )
  const content = {
    bio,
    team: teamDetail,
    career,
    honours: panel('生涯荣誉', medals(p.honours, true)),
    card: collection,
  }
  const sources =
    p.sources
      .filter((url) => url !== current.numberSource)
      .map((url) =>
        sourceLink(
          url,
          url.includes('rueckennummern') ? '号码资料' : new URL(url).hostname.replace('www.', ''),
        ),
      )
      .join('') +
    sourceLink(t.source, '球队资料') +
    sourceLink(t.official, '球队官网')
  return `<div class="dossier-top">${btn('profile-back', icon('back') + ' 返回' + (returnPack ? '抽取结果' : profileOrigin === 'studio' ? '样卡' : tabs[profileOrigin] || '图鉴'), 'link')}</div>
 <div class="dossier"><aside>${flipCard(c)}
 <p class="flip-hint">${state.ownedCards[c.id] ? '已收录 ×' + state.ownedCards[c.id].count : '未收录 · 卡面预览'}　点击翻面</p>
 ${panel(
   '卡片资料',
   facts([
     ['稀有度', p.rarity + ' · ' + rarityName[p.rarity]],
     ['卡号', 'No. ' + String(c.serial).padStart(4, '0')],
     [typeLabel[c.type], esc(t.name.zh)],
     ['号码', c.shirt ? '#' + c.shirt : '待核'],
     ['效力年份', stint(c)],
   ]),
 )}</aside>
 <div><div class="profile-tabs" role="tablist" aria-label="档案栏目">${Object.entries(profileTabs)
   .map(
     ([key, label]) =>
       `<button id="tab-${key}" class="${key === profileTab ? 'active' : ''}" data-act="tab:${key}" role="tab" aria-selected="${key === profileTab}" tabindex="${key === profileTab ? '0' : '-1'}" aria-controls="profile-content">${label}</button>`,
   )
   .join('')}</div>
 <div id="profile-content" role="tabpanel" aria-labelledby="tab-${profileTab}" tabindex="0">${selection}${content[profileTab]}</div>
 <div class="sources"><small>* 表示截至 2025 年底仍在队。联赛统计截止时间见各段明细。</small>${sources}</div></div></div>`
}
function drawHistory() {
  if (!state.history.length)
    return (
      heading('draw', '抽取记录') + '<div class="panel empty">完成一次抽取后，卡包记录会出现在这里。</div>'
    )
  return (
    heading('draw', '最近抽取') +
    '<ol class="panel recent-batches">' +
    state.history
      .slice(-6)
      .reverse()
      .map(
        (b) =>
          '<li><small>' +
          datetime(b.at) +
          '</small><b>' +
          modeName[b.mode] +
          ' · ' +
          b.ids.length +
          ' 张</b><div>' +
          b.ids
            .map((id) => {
              const p = game.cardById.get(id)
              return btn('profile:' + id, esc(cardLabel(p)), 'tag')
            })
            .join('') +
          '</div></li>',
      )
      .join('') +
    '</ol>'
  )
}
function breakdown(list, key, entries) {
  const counts = {}
  list.forEach((p) => (counts[p[key]] = (counts[p[key]] || 0) + 1))
  return (
    '<div class="bars">' +
    entries
      .map(
        ([id, name, max]) =>
          '<div><span>' +
          (key === 'country' ? flag(id) + ' ' : '') +
          name +
          '</span>' +
          bar(counts[id] || 0, max) +
          '<b>' +
          (counts[id] || 0) +
          ' / ' +
          max +
          '</b></div>',
      )
      .join('') +
    '</div>'
  )
}
function groups(key, entries) {
  return entries.map(([id, name]) => [id, name, players.filter((p) => p[key] === id).length])
}
function stats() {
  const info = game.summary(state),
    recent = game.recent(state, 1)[0]
  const first = info.collected.reduce(
    (best, p) => (!best || state.ownedCards[p.id].first < state.ownedCards[best.id].first ? p : best),
    null,
  )
  const highlight = (p, which) =>
    p
      ? btn('profile:' + p.id, esc(cardLabel(p)), 'link') +
        ' <small>' +
        datetime(state.ownedCards[p.id][which]) +
        '</small>'
      : '暂无记录'
  return (
    title('COLLECTION STATS', '收藏统计') +
    dashboard() +
    '<div class="stats-grid">' +
    panel(
      '收藏记录',
      facts([
        ['累计抽卡', info.draws + ' 次'],
        ['俱乐部卡', info.clubCards + ' / ' + game.pools.club.length],
        ['国家队卡', info.nationalCards + ' / ' + game.pools.national.length],
        ['球员国籍覆盖率', pct(info.countries, allCountries)],
        ['最近获得', highlight(recent, 'last')],
        ['最早收藏', highlight(first, 'first')],
      ]),
    ) +
    panel(
      '稀有度分布',
      breakdown(
        info.list,
        'rarity',
        groups(
          'rarity',
          game.rarities.map((r) => [r, r + ' · ' + rarityName[r]]),
        ),
      ),
    ) +
    panel('主要位置', breakdown(info.list, 'position', groups('position', Object.entries(positions)))) +
    '</div>' +
    heading('globe', '球员国籍分布') +
    '<div class="regions">' +
    [...new Set(Object.values(countries).map((c) => c.region))]
      .map((region) =>
        panel(
          region,
          breakdown(
            info.list,
            'country',
            groups(
              'country',
              countryOptions.filter(([code]) => countries[code].region === region),
            ),
          ),
        ),
      )
      .join('') +
    '</div>'
  )
}
function awards() {
  const list = game.achievements(state)
  return (
    title(
      'ACHIEVEMENTS',
      '收藏成就',
      '<p>已解锁 ' + list.filter((a) => a.done).length + ' / ' + list.length + '</p>',
    ) +
    '<div class="awards-grid">' +
    list
      .map(
        (a) =>
          '<article class="panel award ' +
          (a.done ? 'unlocked' : '') +
          '">' +
          art('trophy') +
          '<div><h2>' +
          a.name +
          '</h2><p>' +
          a.description +
          '</p>' +
          bar(a.value, a.target) +
          '<small>' +
          (a.done ? '已解锁' : a.value + ' / ' + a.target) +
          '</small></div></article>',
      )
      .join('') +
    '</div>'
  )
}
function settings() {
  const sound = state.settings.sound,
    quick = state.settings.quick
  const toggle = (key, value) =>
    '<button class="soft" data-act="setting:' +
    key +
    '" aria-pressed="' +
    value +
    '" aria-label="' +
    (key === 'quick' ? '快速抽卡' : '游戏音效') +
    '">' +
    (value ? '已开启' : '已关闭') +
    '</button>'
  return (
    title('SETTINGS', '设置') +
    panel(
      '游玩偏好',
      '<div class="setting"><div><b>游戏音效</b><p>开包、翻牌时播放短效音。</p></div>' +
        toggle('sound', sound) +
        '</div>' +
        '<div class="setting"><div><b>快速抽卡</b><p>跳过开包，直接显示结果。</p></div>' +
        toggle('quick', quick) +
        '</div>',
    ) +
    panel(
      '收藏存档',
      '<p>V2 收藏保存在当前浏览器。V1 旧收藏按原国家队球衣迁移到对应国家队卡，旧存档仍保留。更换设备或浏览器前，可先导出 JSON 备份。</p>' +
        '<div class="setting-actions">' +
        btn('export', '导出存档', 'soft') +
        btn('import', '导入存档', 'soft') +
        '<input id="save-file" type="file" accept=".json,application/json" hidden></div>',
    ) +
    '<p class="footnote">Demo V0.2.1 · 世界足球像素收藏图鉴</p>'
  )
}
