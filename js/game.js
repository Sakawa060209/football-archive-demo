'use strict'

// Pure collection logic. IDs, never artwork paths or array offsets, are persisted.
function createArchive(players) {
  const byId = new Map(players.map((p) => [p.id, p]))
  const rarities = ['N', 'R', 'SR', 'SSR', 'HOF']
  const modes = ['world', 'explore']
  const fresh = () => ({
    version: 1,
    settings: { mode: 'world', sound: false, quick: false },
    history: [],
    owned: {},
    unlocked: [],
  })
  const summary = (state) => {
    const list = Object.keys(state.owned).map((id) => byId.get(id))
    const draws = Object.values(state.owned).reduce((n, item) => n + item.count, 0)
    return {
      list,
      draws,
      count: list.length,
      duplicates: draws - list.length,
      countries: new Set(list.map((p) => p.country)).size,
      positions: new Set(list.map((p) => p.position)).size,
      special: list.filter((p) => ['SSR', 'HOF'].includes(p.rarity)).length,
    }
  }
  const achievements = (state) => {
    const a = summary(state)
    return [
      ['first', '初次相遇', '收集首位球员', a.count, 1],
      ['ten', '新手收藏家', '收集 10 名不同球员', a.count, 10],
      ['fifty', '收藏爱好者', '收集 50 名不同球员', a.count, 50],
      ['hundred', '世界探索者', '收集 100 名不同球员', a.count, 100],
      ['trip', '国家旅行者', '收集 10 个国家或地区', a.countries, 10],
      ['world', '世界旅行者', '收集 20 个国家或地区', a.countries, 20],
      ['team', '全能收藏', '集齐四种主要位置', a.positions, 4],
      ['legends', '传奇收藏', '收集 10 名 SSR 或 HOF 球员', a.special, 10],
      ['repeat', '重复收藏家', '累计抽到 20 张重复卡', a.duplicates, 20],
      ['complete', '完美图鉴', '收集全部 ' + players.length + ' 名球员', a.count, players.length],
    ].map(([id, name, description, value, target]) => ({
      id,
      name,
      description,
      value: Math.min(target, value),
      target,
      done: value >= target,
    }))
  }
  const unlock = (state) =>
    achievements(state)
      .filter((x) => x.done)
      .map((x) => x.id)

  // Rejection sampling avoids modulo bias. No rarity/ownership weighting in world mode.
  function randomIndex(n) {
    const value = new Uint32Array(1),
      limit = 2 ** 32 - (2 ** 32 % n)
    do {
      crypto.getRandomValues(value)
    } while (value[0] >= limit)
    return value[0] % n
  }
  function record(owned, batch) {
    return batch.ids.map((id) => {
      const old = owned[id]
      owned[id] = {
        count: (old?.count || 0) + 1,
        first: old?.first ?? batch.at,
        last: batch.at,
        mode: batch.mode,
        size: batch.size,
      }
      return { id, isNew: !old }
    })
  }
  function draw(state, size, pick = randomIndex, time = Date.now()) {
    if (![1, 10].includes(size)) throw Error('只支持单抽或十连抽')
    const { mode } = state.settings,
      explore = mode === 'explore'
    const pool = explore ? players.filter((p) => !state.owned[p.id]) : players
    const ids = []
    while (ids.length < size && pool.length) {
      const i = pick(pool.length)
      ids.push(pool[i].id)
      if (explore) {
        pool[i] = pool.at(-1)
        pool.pop()
      }
    }
    if (!ids.length) return { state, results: [], awards: [] }
    const batch = { at: time, mode, size, ids }
    const next = { ...state, history: [...state.history, batch], owned: { ...state.owned } }
    const results = record(next.owned, batch)
    next.unlocked = unlock(next)
    return { state: next, results, awards: next.unlocked.filter((id) => !state.unlocked.includes(id)) }
  }

  // Rebuild counters from the event log. Never assign user-supplied keys into state.
  function validate(input) {
    const ensure = (test) => {
      if (!test) throw Error('存档不完整，或记录与收藏数据不符')
    }
    const obj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v)
    ensure(obj(input))
    if (input.version !== 1) throw Error('不兼容的存档版本')
    const { settings: s, history, owned, unlocked } = input
    ensure(obj(s) && modes.includes(s.mode) && typeof s.quick === 'boolean' && typeof s.sound === 'boolean')
    ensure(Array.isArray(history) && obj(owned) && Array.isArray(unlocked))
    const next = fresh()
    next.settings = { mode: s.mode, quick: s.quick, sound: s.sound }
    let total = 0
    for (const b of history) {
      ensure(
        obj(b) &&
          modes.includes(b.mode) &&
          [1, 10].includes(b.size) &&
          Number.isSafeInteger(b.at) &&
          b.at > 0 &&
          b.at < 8640000000000000,
      )
      ensure(Array.isArray(b.ids) && b.ids.length > 0 && b.ids.every((id) => byId.has(id)))
      const explore = b.mode === 'explore'
      ensure(b.ids.length === (explore ? Math.min(b.size, players.length - total) : b.size))
      if (explore) ensure(new Set(b.ids).size === b.ids.length && b.ids.every((id) => !next.owned[id]))
      const batch = { mode: b.mode, size: b.size, at: b.at, ids: [...b.ids] }
      next.history.push(batch)
      for (const result of record(next.owned, batch)) if (result.isNew) total++
    }
    ensure(Object.keys(owned).length === total)
    for (const [id, value] of Object.entries(next.owned)) {
      ensure(obj(owned[id]) && Object.entries(value).every(([k, v]) => owned[id][k] === v))
    }
    next.unlocked = unlock(next)
    ensure(next.unlocked.length === unlocked.length && next.unlocked.every((id) => unlocked.includes(id)))
    return next
  }
  function recent(state, n = 6) {
    const ids = new Set()
    for (let i = state.history.length - 1; i >= 0 && ids.size < n; i--) {
      for (const id of [...state.history[i].ids].reverse()) {
        ids.add(id)
        if (ids.size === n) break
      }
    }
    return [...ids].map((id) => byId.get(id))
  }
  const normalize = (text) =>
    text
      .normalize('NFD')
      .toLowerCase()
      .replace(/[^a-z0-9\u3400-\u9fff]/g, '')
  const keywords = new Map(
    players.map((p) => [p.id, [...Object.values(p.name), ...p.aliases].map(normalize)]),
  )
  function search(state, filters = {}) {
    const { country, position, rarity, status, decade, ownership, sort } = filters
    const term = normalize(filters.q || '')
    const collection = state.owned
    const list = players.filter((p) => {
      const owned = !!collection[p.id]
      return (
        (!country || p.country === country) &&
        (!position || p.position === position) &&
        (!rarity || p.rarity === rarity) &&
        (!status || p.status === status) &&
        (!ownership || owned === (ownership === 'owned')) &&
        (!decade || (p.start <= Number(decade) + 9 && (p.end ?? 2025) >= Number(decade))) &&
        (!term || keywords.get(p.id).some((k) => k.includes(term)))
      )
    })
    const comparators = {
      name: (a, b) => a.name.zh.localeCompare(b.name.zh, 'zh-CN'),
      rarity: (a, b) => rarities.indexOf(b.rarity) - rarities.indexOf(a.rarity),
      first: (a, b) => (collection[b.id]?.first || 0) - (collection[a.id]?.first || 0),
      count: (a, b) => (collection[b.id]?.count || 0) - (collection[a.id]?.count || 0),
    }
    return list.sort(comparators[sort] || ((a, b) => a.number - b.number))
  }
  return { byId, fresh, summary, achievements, validate, draw, recent, search, rarities }
}
if (typeof module !== 'undefined') module.exports = createArchive
