'use strict'

// All persistent identities come from the catalog, never from array positions.
function createArchive({ players, teams, cards: records, manifests, catalogVersion }) {
  const byId = new Map(players.map((p) => [p.id, p]))
  const teamById = new Map(teams.map((t) => [t.id, t]))
  const cards = records.map((c, i) => ({
    ...byId.get(c.playerId),
    ...c,
    serial: i + 1,
    team: teamById.get(c.teamId),
    portrait: { asset: 'teams/' + c.asset },
  }))
  const cardById = new Map(cards.map((c) => [c.id, c]))
  const albums = new Map(players.map((p) => [p.id, []])),
    squads = new Map(teams.map((t) => [t.id, []]))
  const pools = { club: [], national: [], equal: cards }
  for (const c of cards) {
    albums.get(c.playerId).push(c)
    squads.get(c.teamId).push(c)
    pools[c.type].push(c)
  }
  const versions = Object.keys(manifests)
  const sets = new Map(versions.map((v) => [v, new Set(manifests[v])]))
  const original = '0.1.0'
  const legacy = new Map(manifests[original].map((id) => [cardById.get(id).playerId, id]))
  const rarities = ['N', 'R', 'SR', 'SSR', 'HOF']
  const modes = ['world', 'explore', 'club', 'national', 'equal']
  const fresh = () => ({
    version: 2,
    catalogVersion,
    settings: { mode: 'world', sound: false, quick: false },
    history: [],
    ownedCards: {},
    unlockedAchievements: [],
  })

  function summary(state) {
    const collected = [],
      people = new Map(),
      clubs = new Set(),
      nations = new Set()
    let draws = 0,
      clubCards = 0
    for (const [id, r] of Object.entries(state.ownedCards)) {
      const c = cardById.get(id)
      collected.push(c)
      draws += r.count
      if (c.type === 'club') {
        clubs.add(c.teamId)
        clubCards++
      } else nations.add(c.teamId)
      const old = people.get(c.playerId)
      if (old) {
        old.count += r.count
        old.cards++
        old.first = Math.min(old.first, r.first)
      } else people.set(c.playerId, { first: r.first, count: r.count, cards: 1 })
    }
    const list = [...people.keys()].map((id) => byId.get(id))
    return {
      list,
      collected,
      people,
      draws,
      count: list.length,
      cardCount: collected.length,
      duplicates: draws - collected.length,
      clubs: clubs.size,
      nations: nations.size,
      clubCards,
      nationalCards: collected.length - clubCards,
      countries: new Set(list.map((p) => p.country)).size,
      positions: new Set(list.map((p) => p.position)).size,
      special: list.filter((p) => ['SSR', 'HOF'].includes(p.rarity)).length,
    }
  }
  // Evaluate old thresholds against the catalog that was in force when a batch was opened.
  function achievements(state, version = catalogVersion) {
    const a = summary(state),
      ids = sets.get(version)
    const current = version === catalogVersion
    const playerGoal = current
      ? players.length
      : new Set([...ids].map((id) => cardById.get(id).playerId)).size
    const complete = (groups) => {
      let n = 0
      for (const group of groups.values()) {
        const valid = current ? group : group.filter((c) => ids.has(c.id))
        if (valid.length && valid.every((c) => state.ownedCards[c.id])) n++
      }
      return n
    }
    const entries = [
      ['first', '初次相遇', '收集首位球员', a.count, 1],
      ['ten', '新手收藏家', '收集 10 名不同球员', a.count, 10],
      ['fifty', '收藏爱好者', '收集 50 名不同球员', a.count, 50],
      ['hundred', '世界探索者', '收集 100 名不同球员', a.count, 100],
      ['trip', '国家旅行者', '收集 10 个国家或地区的球员', a.countries, 10],
      ['world', '世界旅行者', '收集 20 个国家或地区的球员', a.countries, 20],
      ['team', '全能收藏', '集齐四种主要位置', a.positions, 4],
      ['legends', '传奇收藏', '收集 10 名 SSR 或 HOF 球员', a.special, 10],
      ['repeat', '重复收藏家', '累计抽到 20 张重复卡', a.duplicates, 20],
      ['complete', '完美图鉴', '收集所有球员', a.count, playerGoal],
    ]
    if (version !== original) {
      entries.push(
        ['career', '一路同行', '集齐一位球员的全部球队卡', complete(albums), 1],
        ['club', '俱乐部巡礼', '收集 10 家不同俱乐部的卡片', a.clubs, 10],
        ['national', '国家队之旅', '收集 10 支不同国家队的卡片', a.nations, 10],
        ['full', '全卡收藏家', '收集整个卡池的独立卡片', a.cardCount, ids.size],
      )
      if (state.unlockedAchievements.includes('legacy'))
        entries.push(['legacy', '初代收藏家', '在初代图鉴中收齐全部球员', legacy.size, legacy.size])
    }
    return entries.map(([id, name, description, value, target]) => ({
      id,
      name,
      description,
      value: Math.min(value, target),
      target,
      done: value >= target || state.unlockedAchievements.includes(id),
    }))
  }
  function unlock(state, version = catalogVersion) {
    const unlocked = new Set(state.unlockedAchievements)
    for (const a of achievements(state, version)) if (a.done) unlocked.add(a.id)
    if (version === original && unlocked.has('complete')) unlocked.add('legacy')
    state.unlockedAchievements = [...unlocked]
  }
  function randomIndex(n) {
    const value = new Uint32Array(1),
      limit = 2 ** 32 - (2 ** 32 % n)
    do {
      crypto.getRandomValues(value)
    } while (value[0] >= limit)
    return value[0] % n
  }
  function record(owned, batch, results = false) {
    return batch.ids.map((id) => {
      const old = owned[id],
        c = cardById.get(id)
      const newPlayer = results && !old && !albums.get(c.playerId).some((x) => owned[x.id])
      owned[id] = {
        count: (old?.count || 0) + 1,
        first: old?.first ?? batch.at,
        last: batch.at,
        mode: batch.mode,
        size: batch.size,
      }
      return { id, isNew: !old, newPlayer, status: old ? 'DUPLICATE' : newPlayer ? 'NEW PLAYER' : 'NEW CARD' }
    })
  }
  function draw(state, size, pick = randomIndex, time = Date.now()) {
    if (![1, 10].includes(size)) throw Error('只支持单抽或十连抽')
    const { mode } = state.settings
    const pool = mode === 'explore' ? cards.filter((c) => !state.ownedCards[c.id]) : pools[mode]
    const ids = []
    while (ids.length < size) {
      const choices = mode === 'world' ? albums.get(players[pick(players.length)].id) : pool
      if (!choices.length) break
      const i = pick(choices.length)
      ids.push(choices[i].id)
      if (mode === 'explore') {
        choices[i] = choices.at(-1)
        choices.pop()
      }
    }
    if (!ids.length) return { state, results: [], awards: [] }
    const batch = { at: time, mode, size, ids, catalogVersion }
    const next = { ...state, history: state.history.concat(batch), ownedCards: { ...state.ownedCards } }
    const results = record(next.ownedCards, batch, true)
    unlock(next)
    return {
      state: next,
      results,
      awards: next.unlockedAchievements.filter((id) => !state.unlockedAchievements.includes(id)),
    }
  }
  // Replay the immutable log before trusting counters or promoting an old save.
  function validate(input) {
    const ensure = (test) => {
      if (!test) throw Error('存档不完整，或记录与收藏数据不符')
    }
    const obj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v)
    ensure(obj(input))
    if (![1, 2].includes(input.version)) throw Error('不兼容的存档版本')
    const v1 = input.version === 1,
      version = v1 ? original : input.catalogVersion
    ensure(sets.has(version) && (v1 || version !== original))
    const { settings: s, history } = input,
      owned = v1 ? input.owned : input.ownedCards,
      unlocked = v1 ? input.unlocked : input.unlockedAchievements
    const validMode = (v, m) => (v === original ? ['world', 'explore'].includes(m) : modes.includes(m))
    ensure(
      obj(s) && validMode(version, s.mode) && typeof s.quick === 'boolean' && typeof s.sound === 'boolean',
    )
    ensure(Array.isArray(history) && obj(owned) && Array.isArray(unlocked))
    const next = fresh()
    next.settings = { mode: s.mode, quick: s.quick, sound: s.sound }
    let prior = null,
      remaining = 0
    for (const b of history) {
      ensure(
        obj(b) &&
          [1, 10].includes(b.size) &&
          Number.isSafeInteger(b.at) &&
          b.at > 0 &&
          b.at < 8640000000000000,
      )
      const v = v1 ? original : b.catalogVersion,
        allowed = sets.get(v)
      ensure(allowed && validMode(v, b.mode) && versions.indexOf(v) <= versions.indexOf(version))
      if (prior !== v) {
        if (prior) {
          ensure(versions.indexOf(prior) < versions.indexOf(v))
          unlock(next, prior)
        }
        prior = v
        remaining = [...allowed].filter((id) => !next.ownedCards[id]).length
      }
      const explore = b.mode === 'explore'
      ensure(
        Array.isArray(b.ids) &&
          b.ids.length > 0 &&
          b.ids.length === (explore ? Math.min(b.size, remaining) : b.size),
      )
      const ids = b.ids.map((id) => (v1 ? legacy.get(id) : id))
      ensure(
        ids.every(
          (id) =>
            allowed.has(id) && (!['club', 'national'].includes(b.mode) || cardById.get(id).type === b.mode),
        ),
      )
      if (explore) ensure(new Set(ids).size === ids.length && ids.every((id) => !next.ownedCards[id]))
      const batch = { at: b.at, mode: b.mode, size: b.size, ids, catalogVersion: v }
      next.history.push(batch)
      for (const r of record(next.ownedCards, batch)) if (r.isNew) remaining--
    }
    if (prior && prior !== version) unlock(next, prior)
    ensure(Object.keys(owned).length === Object.keys(next.ownedCards).length)
    for (const [id, r] of Object.entries(next.ownedCards)) {
      const old = owned[v1 ? cardById.get(id).playerId : id]
      ensure(obj(old) && Object.entries(r).every(([key, value]) => old[key] === value))
    }
    unlock(next, version)
    const expected = next.unlockedAchievements.filter((id) => !v1 || id !== 'legacy')
    ensure(expected.length === unlocked.length && expected.every((id) => unlocked.includes(id)))
    if (!v1) next.unlockedAchievements = [...unlocked]
    if (version !== catalogVersion) unlock(next)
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
    return [...ids].map((id) => cardById.get(id))
  }
  const normalize = (text) =>
    text
      .normalize('NFD')
      .toLowerCase()
      .replace(/[^a-z0-9\u3400-\u9fff]/g, '')
  const keywords = (p) => [...Object.values(p.name), ...p.aliases, p.abbr || ''].map(normalize)
  const playerTerms = new Map(players.map((p) => [p.id, keywords(p)]))
  const teamTerms = new Map(teams.map((t) => [t.id, keywords(t)]))
  const teamMatches = (id, q) => teamTerms.get(id).some((k) => k.includes(normalize(q)))
  function search(state, filters = {}, scope = 'players') {
    const { country, position, rarity, status, decade, ownership, sort, teamId, type } = filters
    const term = normalize(filters.q || ''),
      individual = scope === 'players',
      people = individual ? summary(state).people : null
    const entry = (p) => (individual ? people.get(p.id) : state.ownedCards[p.id])
    const list = (individual ? players : cards).filter((p) => {
      const periods = individual ? [[p.start, p.end]] : p.years
      return (
        (!country || p.country === country) &&
        (!position || p.position === position) &&
        (!rarity || p.rarity === rarity) &&
        (!status || p.status === status) &&
        (!ownership || !!entry(p) === (ownership === 'owned')) &&
        (!teamId || p.teamId === teamId) &&
        (!type || p.type === type) &&
        (!decade || periods.some(([a, b]) => a <= Number(decade) + 9 && (b ?? 2025) >= Number(decade))) &&
        (!term ||
          playerTerms.get(p.playerId || p.id).some((k) => k.includes(term)) ||
          (!individual && teamMatches(p.teamId, term)))
      )
    })
    const comparators = {
      name: (a, b) => a.name.zh.localeCompare(b.name.zh, 'zh-CN'),
      rarity: (a, b) => rarities.indexOf(b.rarity) - rarities.indexOf(a.rarity),
      first: (a, b) => (entry(b)?.first || 0) - (entry(a)?.first || 0),
      count: (a, b) => (entry(b)?.count || 0) - (entry(a)?.count || 0),
    }
    return list.sort(comparators[sort] || ((a, b) => a.number - b.number))
  }
  return {
    byId,
    cardById,
    teamById,
    cards,
    albums,
    squads,
    pools,
    teamMatches,
    fresh,
    summary,
    achievements,
    validate,
    draw,
    recent,
    search,
    rarities,
    modes,
  }
}
if (typeof module !== 'undefined') module.exports = createArchive
