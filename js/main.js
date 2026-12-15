'use strict'

const SAVE_KEY = 'world-football-archive:v2'
const OLD_KEY = 'world-football-archive:v1'
const repo = 'https://github.com/Sakawa060209/football-archive-demo'
let state = game.fresh(),
  storedValue = null,
  loadWarning = '',
  segments = []
const segmentSize = 256
function readSave(raw) {
  const save = JSON.parse(raw),
    keys = save.segments || []
  if (!Array.isArray(keys) || keys.length > 10000 || new Set(keys).size !== keys.length)
    throw Error('存档分段异常')
  if (!Array.isArray(save.history)) throw Error('存档历史缺失')
  const history = []
  for (const key of keys) {
    if (typeof key !== 'string' || !key.startsWith(SAVE_KEY + ':history:')) throw Error('记录编号异常')
    const batch = JSON.parse(localStorage.getItem(key))
    if (!Array.isArray(batch) || batch.length !== segmentSize) throw Error('缺少历史记录')
    history.push(...batch)
  }
  const result = game.validate({ ...save, history: history.concat(save.history) })
  segments = keys
  return result
}
function commit(next, restore = false, initial = false) {
  const created = []
  try {
    if ((!restore && loadWarning) || (!restore && localStorage.getItem(SAVE_KEY) !== storedValue)) {
      notice(loadWarning || '其他窗口已更改存档，请刷新页面后再试。')
      return false
    }
    // Sealed pages are immutable. The save header points to them only after all writes succeed.
    const keys = restore ? [] : [...segments]
    let index = keys.length * segmentSize
    while (next.history.length - index >= segmentSize) {
      const key = SAVE_KEY + ':history:' + crypto.randomUUID()
      localStorage.setItem(key, JSON.stringify(next.history.slice(index, index + segmentSize)))
      created.push(key)
      keys.push(key)
      index += segmentSize
    }
    const raw = JSON.stringify(
      keys.length ? { ...next, history: next.history.slice(index), segments: keys } : next,
    )
    localStorage.setItem(SAVE_KEY, raw)
    const old = segments
    segments = keys
    storedValue = raw
    state = next
    loadWarning = ''
    if (restore)
      for (const key of old) {
        try {
          localStorage.removeItem(key)
        } catch {}
      }
    return true
  } catch {
    for (const key of created) {
      try {
        localStorage.removeItem(key)
      } catch {}
    }
    if (initial) throw Error('迁移未能写入')
    notice('保存失败。请检查浏览器是否允许本地存储，以及剩余空间。')
    return false
  }
}
let upgraded = false
try {
  const saved = localStorage.getItem(SAVE_KEY)
  if (saved !== null) {
    state = readSave(saved)
    storedValue = saved
  } else {
    const legacy = localStorage.getItem(OLD_KEY)
    if (legacy !== null) upgraded = commit(game.validate(JSON.parse(legacy)), true, true)
  }
} catch {
  loadWarning = '读取或迁移存档失败，原记录已保留。请在设置中导入有效备份。'
}
let returnPack = null,
  noticeTimer
function notice(message) {
  const area = $('#notice')
  clearTimeout(noticeTimer)
  area.textContent = message
  noticeTimer = setTimeout(() => (area.textContent = ''), 4500)
}

let page = 'home',
  route = 0,
  pendingSave,
  opening,
  openingTimer,
  resultData
window.profiles = {}
const profileLoads = new Map()
function loadProfile(p) {
  if (!profileLoads.has(p.chunk)) {
    const onLoad = new Promise((resolve, reject) => {
      const script = document.createElement('script')
      script.src = 'data/profiles/' + p.chunk + '.js?v=021'
      script.onload = resolve
      script.onerror = () => {
        script.remove()
        reject(Error('档案加载失败'))
      }
      document.body.append(script)
    }).catch((error) => {
      profileLoads.delete(p.chunk)
      throw error
    })
    profileLoads.set(p.chunk, onLoad)
  }
  return profileLoads.get(p.chunk).then(() => window.profiles[p.id])
}

const footer =
  '<footer class="wrap foot"><span>足球图鉴 V0.2.1</span><a href="https://football-logos.cc/" target="_blank" rel="noopener">队徽 · football-logos.cc</a><a href="' +
  repo +
  '" target="_blank" rel="noopener">GitHub ↗</a></footer>'
const views = {
  home,
  studio,
  draw: () => home(true),
  archive,
  clubs: archive,
  national: archive,
  cards: archive,
  stats,
  awards,
  settings,
}
function display(html, edge = false) {
  app.innerHTML = (edge ? html : '<div class="wrap body-page">' + html + '</div>') + footer
}
function renderHome(drawPage) {
  const html = home(drawPage)
  const end = html.indexOf('</section>') + '</section>'.length
  display(html.slice(0, end) + '<div class="wrap home-above">' + html.slice(end) + '</div>', true)
}
function path() {
  const [name, id] = location.hash.slice(1).split('/')
  return [name || 'home', id]
}
async function render({ scroll = false } = {}) {
  const currentRoute = ++route
  const [name, id] = path()
  page = name === 'profile' || Object.hasOwn(views, name) ? name : 'home'
  navbar()
  if (scroll) window.scrollTo(0, 0)
  if (page === 'home' || page === 'draw') {
    renderHome(page === 'draw')
    return
  }
  if (page !== 'profile') {
    display(views[page]())
    return
  }
  const selected = game.cardById.get(id)
  const p = game.byId.get(selected?.playerId || id)
  if (!p) {
    display('<section class="panel empty">档案编号不存在。 <a href="#archive">返回图鉴</a></section>')
    return
  }
  try {
    if (!window.profiles[p.id]) display('<div class="panel empty" role="status">正在读取球员档案…</div>')
    const d = await loadProfile(p)
    if (currentRoute !== route) return
    if (!d) throw Error('档案缺失')
    display(profile(p, d, selected || playerCard(id)))
  } catch {
    if (currentRoute === route)
      display(
        '<div class="panel empty">档案加载失败。 ' +
          btn('retry', '重试', 'soft') +
          ' <a href="#archive">返回图鉴</a></div>',
      )
  }
}
function go(section) {
  if (location.hash === '#' + section) render()
  else location.hash = section
}

function launchDialog(html, label) {
  dialog.setAttribute('aria-label', label)
  dialog.innerHTML = html
  if (!dialog.open) dialog.showModal()
}
function closeDialog() {
  clearTimeout(openingTimer)
  opening = undefined
  pendingSave = undefined
  resultData = undefined
  if (dialog.open) dialog.close()
  dialog.replaceChildren()
}
function topDialog(title, button = btn('dismiss', icon('close'), 'square', '关闭')) {
  return '<div class="dialog-top"><h2>' + title + '</h2>' + button + '</div>'
}

let audio
function sound(kind) {
  if (!state.settings.sound) return
  const tones = {
    open: [220, 330, 440],
    reveal: [392, 523.25, 659.25],
    new: [523.25, 659.25, 783.99, 1046.5],
    flip: [392, 490],
    enable: [392, 523.25],
  }
  try {
    audio ??= new AudioContext()
    if (audio.state === 'suspended') audio.resume().catch(() => {})
    tones[kind].forEach((freq, i) => {
      const osc = audio.createOscillator(),
        gain = audio.createGain()
      const at = audio.currentTime + i * 0.063
      osc.type = 'triangle'
      osc.frequency.value = freq
      gain.gain.setValueAtTime(0.001, at)
      gain.gain.exponentialRampToValueAtTime(0.1, at + 0.022)
      gain.gain.exponentialRampToValueAtTime(0.001, at + 0.12)
      osc.connect(gain).connect(audio.destination)
      osc.start(at)
      osc.stop(at + 0.13)
    })
  } catch {
    /* Audio is optional. */
  }
}
function startDraw(size) {
  if (opening) return
  if (dialog.open) dialog.scrollTop = 0
  const output = game.draw(state, size)
  if (!output.results.length) {
    notice('图鉴已集齐')
    return
  }
  if (!commit(output.state)) return
  opening = { ...output, size, mode: state.settings.mode }
  dialog.className = 'opening-dialog'
  if (state.settings.quick || matchMedia('(prefers-reduced-motion: reduce)').matches) {
    revealDraw()
    return
  }
  sound('open')
  launchDialog(
    '<div class="stage"><div class="stage-glow"></div><div class="pack">' +
      art(size === 1 ? 'single' : 'multi') +
      art('spark') +
      '</div><div class="pack-back">' +
      art('emblem') +
      '</div><div class="eyebrow">正在开启卡包</div>' +
      btn('reveal', '跳过动画', 'soft skip') +
      '</div>',
    '正在开启卡包',
  )
  openingTimer = setTimeout(revealDraw, 2250)
}
function revealDraw(revisit = false) {
  if (!opening) return
  clearTimeout(openingTimer)
  resultData = opening
  opening = undefined
  const { results, awards, mode, size } = resultData
  const newCount = results.filter((r) => r.isNew).length
  const awardNames = game
    .achievements(state)
    .filter((a) => awards.includes(a.id))
    .map((a) => a.name)
  const another = mode !== 'explore' || game.summary(state).cardCount < cardTotal
  render()
  dialog.className = 'results-dialog ' + (results.length === 1 ? 'single-result' : '')
  launchDialog(
    topDialog('开包结果') +
      '<div class="result-summary">' +
      modeName[mode] +
      '<span class="badge new">新球员 ' +
      results.filter((r) => r.newPlayer).length +
      '</span><span class="badge new">新卡 ' +
      newCount +
      '</span><span class="badge dupe">重复 ' +
      (results.length - newCount) +
      '</span></div>' +
      '<div class="pull-grid">' +
      results
        .map((result, i) => {
          const p = game.cardById.get(result.id)
          return (
            '<article class="pull" style="--delay:' +
            i +
            '"><span class="badge ' +
            (result.isNew ? 'new' : 'dupe') +
            '">' +
            result.status +
            '</span>' +
            flipCard(p) +
            btn('profile:' + p.id, '查看档案', 'soft') +
            '</article>'
          )
        })
        .join('') +
      '</div>' +
      (awardNames.length
        ? '<p class="award-toast">' + art('trophy') + ' 解锁成就 · ' + awardNames.join('、') + '</p>'
        : '') +
      '<div class="dialog-actions">' +
      btn('go:archive', '返回图鉴', 'soft') +
      (another
        ? btn('draw:' + size, size === 1 ? '再抽一次' : '再抽十连', 'gold soft')
        : '<span class="emerald">图鉴已集齐</span>') +
      '</div>',
    '开包结果',
  )
  dialog.querySelector('.dialog-top button').focus({ preventScroll: true })
  if (revisit !== true) sound(newCount ? 'new' : 'reveal')
}

function explainRules() {
  dialog.className = ''
  launchDialog(
    topDialog('抽取规则') +
      '<div class="dialog-body"><h3>世界随机</h3><p>每抽从全部 ' +
      total +
      ' 位球员中独立抽取。每位球员的概率都是 1/' +
      total +
      '（约 ' +
      (100 / total).toFixed(4) +
      '%），再等概率选择该球员的一张球队卡。已有卡片可以重复出现。</p>' +
      '<h3>新卡探索</h3><p>未收录卡片等概率出现，十连中不会重复。剩余不足 10 张时抽取全部余卡。</p>' +
      '<h3>更多卡池</h3><p>俱乐部卡、国家队卡和全卡等概率按卡片抽取，允许重复。</p><p>NEW PLAYER 是首次收到这名球员，NEW CARD 是同一球员的新球队卡，DUPLICATE 是重复卡。</p></div>',
    '抽取规则',
  )
}
function exportSave() {
  const url = URL.createObjectURL(new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' }))
  const a = document.createElement('a')
  a.href = url
  a.download = 'football-archive-save-' + new Date().toISOString().slice(0, 10) + '.json'
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
  notice('已导出存档')
}
async function importSave(file) {
  if (!file) return
  try {
    if (file.size > 20 * 1024 * 1024) throw Error('文件超过 20 MB')
    pendingSave = game.validate(JSON.parse(await file.text()))
    const preview = game.summary(pendingSave)
    dialog.className = ''
    launchDialog(
      topDialog('导入存档') +
        '<div class="dialog-body"><p>备份包含 ' +
        preview.count +
        ' 名球员和 ' +
        preview.cardCount +
        ' 张独立卡，累计 ' +
        preview.draws +
        ' 次抽取。确认后将替换当前浏览器中的收藏。</p></div>' +
        '<div class="dialog-actions">' +
        btn('dismiss', '取消', 'soft') +
        btn('confirm-import', '确认导入', 'gold soft') +
        '</div>',
      '确认导入存档',
    )
  } catch (error) {
    notice('导入失败。' + (error instanceof SyntaxError ? '请选择有效的 JSON 备份。' : error.message))
  }
}
function changeSetting(key, value) {
  const next = { ...state, settings: { ...state.settings, [key]: value } }
  if (commit(next)) render()
}
function filter(e) {
  const field = e.target.dataset.filter
  if (!field || !(field in filters)) return
  filters[field] = e.target.value
  archivePage = 1
  $('#archive-results').innerHTML = archiveResults()
}
document.addEventListener('input', (e) => {
  if (e.target.id === 'search') filter(e)
})
document.addEventListener('change', (e) => {
  if (e.target.id === 'pool') changeSetting('mode', e.target.value)
  else if (e.target.id === 'save-file') {
    importSave(e.target.files[0])
    e.target.value = ''
  } else if (e.target.id !== 'search') filter(e)
})
// Some V0.2 PNGs predate the shirt research. Patch just their number area
// in memory at native resolution, leaving all original PNGs untouched.
function updatePrintedNumber(img, c) {
  const canvas = document.createElement('canvas')
  canvas.width = 96
  canvas.height = 128
  canvas.className = 'sprite'
  canvas.setAttribute('aria-hidden', 'true')
  canvas.dataset.shirt = String(c.shirt)
  const ctx = canvas.getContext('2d')
  ctx.drawImage(img, 0, 0)
  if (c.printedNumber != null) {
    ctx.fillStyle = c.team.kit.colors[0]
    ctx.fillRect(37, 64, 16, 12)
  }
  const digits = ['75557', '26227', '71747', '71717', '55711', '74717', '74757', '71111', '75757', '75717']
  const label = String(c.shirt)
  const light = c.team.kit.colors[0].toLowerCase() === '#ffffff'
  for (const padding of [1, 0]) {
    ctx.fillStyle = Boolean(padding) !== light ? '#151124' : '#fffdea'
    for (let i = 0; i < label.length; i++) {
      const glyph = digits[label[i]]
      for (let r = 0; r < 5; r++)
        for (let x = 0; x < 3; x++)
          if (glyph[r] & (4 >> x)) {
            ctx.fillRect(
              46 - 4 * label.length + 8 * i + x * 2 - padding,
              65 + r * 2 - padding,
              2 + 2 * padding,
              2 + 2 * padding,
            )
          }
    }
  }
  img.replaceWith(canvas)
}
document.addEventListener(
  'load',
  ({ target }) => {
    const id = target.dataset?.shirtCard
    if (id && target.isConnected) updatePrintedNumber(target, game.cardById.get(id))
  },
  true,
)
document.addEventListener(
  'error',
  (e) => {
    if (e.target.hasAttribute?.('data-crest')) {
      e.target.remove()
      return
    }
    if (!e.target.hasAttribute?.('data-player-art')) return
    e.target.removeAttribute('data-player-art')
    e.target.src = 'assets/icons/cards.png'
  },
  true,
)
document.addEventListener('click', async (e) => {
  const button = e.target.closest('[data-act]')
  if (!button || button.disabled) return
  const [action, value] = button.dataset.act.split(':')
  switch (action) {
    case 'go':
      closeDialog()
      go(value)
      break
    case 'draw':
      startDraw(Number(value))
      break
    case 'reveal':
      revealDraw()
      break
    case 'rules':
      explainRules()
      break
    case 'dismiss':
      closeDialog()
      break
    case 'mode':
      changeSetting('mode', value)
      break
    case 'sound':
      changeSetting('sound', !state.settings.sound)
      sound('enable')
      break
    case 'setting':
      changeSetting(value, !state.settings[value])
      if (value === 'sound') sound('enable')
      break
    case 'flip': {
      const flipped = button.classList.toggle('flipped')
      button.setAttribute('aria-pressed', String(flipped))
      sound('flip')
      break
    }
    case 'choose':
      history.replaceState(null, '', '#profile/' + value)
      await render()
      if (innerWidth <= 700) document.querySelector('.dossier').scrollIntoView()
      break
    case 'profile':
      if (page === 'profile') {
        profileTab = 'team'
        history.replaceState(null, '', '#profile/' + value)
        await render({ scroll: true })
        break
      }
      returnPack = dialog.open && resultData ? resultData : null
      profileOrigin = location.hash.slice(1) || 'home'
      profileTab = 'bio'
      closeDialog()
      go('profile/' + value)
      break
    case 'profile-back':
      go(profileOrigin)
      break
    case 'retry':
      render()
      break
    case 'tab':
      profileTab = value
      await render()
      $('#tab-' + value)?.focus()
      break
    case 'clear':
      Object.keys(filters).forEach((key) => (filters[key] = ''))
      archivePage = 1
      render()
      $('#search')?.focus()
      break
    case 'archive-page':
      archivePage += Number(value)
      $('#archive-results').innerHTML = archiveResults()
      $('.filters').scrollIntoView({ block: 'start' })
      break
    case 'export':
      exportSave()
      break
    case 'import':
      $('#save-file').click()
      break
    case 'confirm-import':
      if (pendingSave && commit(pendingSave, true)) {
        closeDialog()
        render()
        notice('收藏已恢复')
      }
      break
  }
})
document.addEventListener('keydown', (e) => {
  if (!e.target.matches('[role="tab"]')) return
  const order = Object.keys(profileTabs)
  const at = order.indexOf(profileTab)
  const next = {
    ArrowRight: (at + 1) % order.length,
    ArrowLeft: (at - 1 + order.length) % order.length,
    Home: 0,
    End: order.length - 1,
  }
  if (!Object.hasOwn(next, e.key)) return
  e.preventDefault()
  $('#tab-' + order[next[e.key]]).click()
})
dialog.addEventListener('cancel', (e) => {
  e.preventDefault()
  if (opening) revealDraw()
  else closeDialog()
})
window.addEventListener('hashchange', () => {
  const restore = page === 'profile' && returnPack && (location.hash.slice(1) || 'home') === profileOrigin
  closeDialog()
  render({ scroll: true })
  if (restore) {
    opening = returnPack
    revealDraw(true)
  }
  if (page !== 'profile') returnPack = null
})
window.addEventListener('storage', (e) => {
  if (e.key !== SAVE_KEY || !e.newValue) return
  try {
    state = readSave(e.newValue)
    storedValue = e.newValue
    returnPack = null
    closeDialog()
    render()
  } catch {
    /* Leave the current collection intact. */
  }
})
render()
if (loadWarning) notice(loadWarning)
if (upgraded) notice('已将旧收藏迁移为国家队卡，保留原 V1 存档。')
