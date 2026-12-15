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

function archive() {
  const { count } = game.summary(state)
  return (
    title(
      'PLAYER INDEX',
      '球员图鉴',
      '<div class="archive-progress"><strong>' +
        count +
        ' <small>/ ' +
        total +
        '</small></strong>' +
        bar(count, total) +
        '</div>',
    ) +
    '<section class="panel filters" aria-label="图鉴筛选">' +
    '<div class="search-row"><label for="search">搜索球员</label><div class="search-box"><input id="search" type="search" data-filter="q" value="' +
    esc(filters.q) +
    '" placeholder="输入中文、英文或别名">' +
    btn('clear', '清空筛选', 'soft') +
    '</div></div><div class="filter-row">' +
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
      '卡片编号',
    ) +
    '</div></section><div id="archive-results">' +
    archiveResults() +
    '</div>'
  )
}
function archiveResults() {
  const list = game.search(state, filters)
  const pages = Math.max(1, Math.ceil(list.length / PAGE_SIZE))
  archivePage = Math.min(archivePage, pages)
  const items = list.slice((archivePage - 1) * PAGE_SIZE, archivePage * PAGE_SIZE)
  return (
    '<p class="result-label" role="status">共 ' +
    list.length +
    ' 位球员</p>' +
    (items.length
      ? '<div class="grid">' + items.map((p) => tile(p)).join('') + '</div>'
      : '<div class="panel empty">没有找到符合条件的球员。</div>') +
    (pages > 1
      ? '<div class="pagination">' +
        '<button class="soft" data-act="archive-page:-1" ' +
        (archivePage === 1 ? 'disabled' : '') +
        '>上一页</button>' +
        '<span>' +
        archivePage +
        ' / ' +
        pages +
        '</span>' +
        '<button class="soft" data-act="archive-page:1" ' +
        (archivePage === pages ? 'disabled' : '') +
        '>下一页</button></div>'
      : '')
  )
}

const clubNames = {
  Barcelona: '巴塞罗那',
  'Barcelona B': '巴塞罗那 B 队',
  'Barcelona C': '巴塞罗那 C 队',
  'Paris Saint-Germain': '巴黎圣日耳曼',
  'Inter Miami': '迈阿密国际',
  'Sporting CP': '葡萄牙体育',
  'Manchester United': '曼联',
  'Real Madrid': '皇家马德里',
  Juventus: '尤文图斯',
  'Al-Nassr': '利雅得胜利',
  Santos: '桑托斯',
  'New York Cosmos': '纽约宇宙',
  'Boca Juniors': '博卡青年',
  Napoli: '那不勒斯',
  Sevilla: '塞维利亚',
  'AC Milan': 'AC 米兰',
  'Inter Milan': '国际米兰',
  Chelsea: '切尔西',
  Liverpool: '利物浦',
  'Manchester City': '曼城',
  'Bayern Munich': '拜仁慕尼黑',
  'Borussia Dortmund': '多特蒙德',
  'Tottenham Hotspur': '托特纳姆热刺',
  Arsenal: '阿森纳',
  Ajax: '阿贾克斯',
  Flamengo: '弗拉门戈',
  Lyon: '里昂',
  Roma: '罗马',
  'AS Monaco': '摩纳哥',
  Monaco: '摩纳哥',
  'Shanghai Port': '上海海港',
  Espanyol: '西班牙人',
  'Brighton & Hove Albion': '布莱顿',
  'LA Galaxy': '洛杉矶银河',
  'Los Angeles FC': '洛杉矶 FC',
  'Real Sociedad': '皇家社会',
  'São Paulo': '圣保罗',
  Argentina: '阿根廷',
  Brazil: '巴西',
  France: '法国',
  Portugal: '葡萄牙',
  England: '英格兰',
  'Soviet Union': '苏联',
  'West Germany': '西德',
  Germany: '德国',
  Italy: '意大利',
  Spain: '西班牙',
  'South Korea': '韩国',
  Japan: '日本',
  China: '中国',
  Netherlands: '荷兰',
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
const yearsLabel = (years) => (years.endsWith('–') ? years + '2025*' : years)
const teamLabel = (name) => clubNames[name] || name
const profileTabs = { bio: '球员档案', career: '生涯', honours: '荣誉', card: '卡片与收藏' }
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
  if (!rows.length) return '<p class="muted">暂无记录。</p>'
  return (
    '<ol class="timeline">' +
    rows
      .map(
        (item) =>
          '<li><time>' +
          yearsLabel(item.years) +
          '</time><div><b>' +
          esc(teamLabel(item.team)) +
          '</b>' +
          (item.apps !== undefined ? '<small>' + item.apps + ' 场 · ' + item.goals + ' 球</small>' : '') +
          (clubNames[item.team] && clubNames[item.team] !== item.team
            ? '<small>' + esc(item.team) + '</small>'
            : '') +
          '</div></li>',
      )
      .join('') +
    '</ol>'
  )
}
function collectionFacts(p) {
  const info = state.owned[p.id]
  return facts([
    ['收藏状态', info ? '<span class="emerald">已收录</span>' : '未收录'],
    ['累计获得', info ? info.count + ' 次' : '0 次'],
    ['首次获得', info ? datetime(info.first) : '—'],
    ['最近获得', info ? datetime(info.last) : '—'],
    ['最近抽取', info ? modeName[info.mode] + ' · ' + (info.size === 1 ? '单抽' : '十连抽') : '—'],
  ])
}
function profile(p, d) {
  p = { ...p, ...d }
  const country = countryName(p),
    chronology = p.clubs.filter((c) => !c.team.startsWith('→')).slice(-3)
  const sourceNames = {
    'en.wikipedia.org': '球员条目',
    'www.transfermarkt.co.uk': 'Transfermarkt',
    'www.fcbarcelona.com': '巴塞罗那官方档案',
    'www.sofascore.com': 'Sofascore',
  }
  const sources = p.sources
    .map(
      (url) =>
        '<a target="_blank" rel="noopener" href="' +
        esc(url) +
        '">' +
        (sourceNames[new URL(url).hostname] || '资料来源') +
        ' ↗</a>',
    )
    .join('')
  const playerLabel =
    '<div class="identity">' +
    (state.owned[p.id] || preview(p) ? sprite(p, false) : art('cards')) +
    '<div><h1>' +
    p.name.zh +
    '</h1><p>' +
    p.name.en +
    '</p></div></div>'
  const bio =
    '<section class="panel dossier-block">' +
    playerLabel +
    facts([
      ['国籍', flag(p.country) + ' ' + country],
      ['身高', p.heightCm ? p.heightCm + ' cm' : '暂无记录'],
      ['出生', p.birthDate || '暂无记录'],
      ['职业状态', p.status === 'active' ? '现役' : '退役'],
      ['惯用脚', footName[p.foot] || '暂无记录'],
      ['位置', positions[p.position] + (p.roles ? ' · ' + p.roles.join(' / ') : '')],
    ]) +
    '</section>' +
    panel('收藏记录', collectionFacts(p)) +
    panel(
      '生涯俱乐部（节选）',
      '<div class="clubs">' +
        chronology
          .map(
            (c) =>
              '<div><span class="club-badge">' +
              icon('star') +
              '</span><b>' +
              esc(teamLabel(c.team)) +
              '</b><small>' +
              yearsLabel(c.years) +
              '</small></div>',
          )
          .join('') +
        '</div>',
    ) +
    panel('主要荣誉', medals(p.honours.slice(0, 4)))
  const career =
    panel('俱乐部生涯', timeline(p.clubs)) +
    panel('国家队经历', timeline(p.nationalTeam)) +
    '<p class="footnote">* 履历快照截至 2025 年底。俱乐部出场及进球采用国内联赛口径，国家队按各级球队分别列出。</p>'
  const collection =
    panel('收藏记录', collectionFacts(p)) +
    panel(
      '卡片版本',
      facts([
        ['系列', '世界足球 · 第一季'],
        ['稀有度', p.rarity + ' · ' + rarityName[p.rarity]],
        ['卡片编号', 'No. ' + num(p)],
        ['人物立绘', p.portrait.custom ? '定制像素插画' : '模块化通用形象'],
      ]) + '<p class="footnote">稀有度用于收藏分级。世界随机模式中，每位球员的抽取概率相同。</p>',
    )
  const content = { bio, career, honours: panel('主要荣誉', medals(p.honours, true)), card: collection }
  return (
    '<div class="dossier-top">' +
    btn(
      'profile-back',
      icon('back') + ' 返回' + (returnPack ? '抽取结果' : tabs[profileOrigin] || '图鉴'),
      'link',
    ) +
    '</div>' +
    '<div class="dossier"><aside>' +
    flipCard(p, true) +
    '<p class="flip-hint">点击卡片翻面' +
    (p.portrait.custom ? '' : ' · 模块化通用形象') +
    '</p>' +
    panel(
      '卡片资料',
      facts([
        ['稀有度', p.rarity + ' · ' + rarityName[p.rarity]],
        ['系列', '世界足球 · 第一季'],
        ['卡号', 'No. ' + num(p)],
      ]),
    ) +
    '</aside><div><div class="profile-tabs" role="tablist" aria-label="档案栏目">' +
    Object.entries(profileTabs)
      .map(
        ([key, label]) =>
          '<button id="tab-' +
          key +
          '" class="' +
          (key === profileTab ? 'active' : '') +
          '" data-act="tab:' +
          key +
          '" role="tab" aria-selected="' +
          (key === profileTab) +
          '" tabindex="' +
          (key === profileTab ? '0' : '-1') +
          '" aria-controls="profile-content">' +
          label +
          '</button>',
      )
      .join('') +
    '</div><div id="profile-content" role="tabpanel" aria-labelledby="tab-' +
    profileTab +
    '" tabindex="0">' +
    content[profileTab] +
    '</div>' +
    '<div class="sources"><small>* 资料快照 · 2025 年底</small>' +
    sources +
    '</div></div></div>'
  )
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
              const p = game.byId.get(id)
              return btn('profile:' + id, p.name.short, 'tag')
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
  const first = info.list.reduce(
    (best, p) => (!best || state.owned[p.id].first < state.owned[best.id].first ? p : best),
    null,
  )
  const highlight = (p, which) =>
    p
      ? btn('profile:' + p.id, p.name.zh, 'link') +
        ' <small>' +
        datetime(state.owned[p.id][which]) +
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
        ['国家覆盖率', pct(info.countries, allCountries)],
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
    heading('globe', '国家收藏图鉴') +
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
      '<p>收藏保存在当前浏览器。更换设备或浏览器前，可先导出 JSON 备份。</p>' +
        '<div class="setting-actions">' +
        btn('export', '导出存档', 'soft') +
        btn('import', '导入存档', 'soft') +
        '<input id="save-file" type="file" accept=".json,application/json" hidden></div>',
    ) +
    '<p class="footnote">Demo V0.1 · 世界足球像素收藏图鉴</p>'
  )
}
