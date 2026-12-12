// The Serpent Trail: Dec 2026 – Dec 2027, one segment per month.
// - Each month has its own coloured lizard: earn `settings.smallLizard` points IN THAT MONTH to reach it.
//   Each month also has a focus movement (`focus`), shown as a picture on the trail.
// - Each season (about 3 months) has a dinosaur, the bigger prize (`settings.bigPrizeName`,
//   `settings.bigPrizePrice`, default $20–$30). It is earned by MASTERING the season's movement
//   goal (a parent can change it: rewards.seasonGoals), or when a parent confirms the goal was
//   met in the Parent zone (rewards.goalConfirmed). No points needed.
// Points come from the same ledger as weekly treats. Treats never spend points. Pure data, no styling.
import { todayKey } from './storage'
import { EARNING, liveLedger } from './rewards'
import { skillById } from './curriculum'

export const SERPENT_MONTHS = [
  { key: '2026-12', lizard: 'Frost Gecko', color: '#38bdf8', focus: 'dish-hold' },
  { key: '2027-01', lizard: 'Midnight Skink', color: '#4f46e5', focus: 'arch-hold' },
  { key: '2027-02', lizard: 'Ruby Anole', color: '#e11d48', focus: 'tuck-hold' },
  { key: '2027-03', lizard: 'Sprout Iguana', color: '#22c55e', focus: 'star-shape' },
  { key: '2027-04', lizard: 'Rain Chameleon', color: '#14b8a6', focus: 'pike-sit' },
  { key: '2027-05', lizard: 'Blossom Gecko', color: '#ec4899', focus: 'motorcycle-landing' },
  { key: '2027-06', lizard: 'Sunbeam Dragon', color: '#f59e0b', focus: 'rock-and-roll' },
  { key: '2027-07', lizard: 'Lava Monitor', color: '#dc2626', focus: 'forward-roll-incline' },
  { key: '2027-08', lizard: 'Ocean Dragon', color: '#0284c7', focus: 'bear-walk' },
  { key: '2027-09', lizard: 'Golden Skink', color: '#ca8a04', focus: 'straight-jump' },
  { key: '2027-10', lizard: 'Pumpkin Gecko', color: '#ea580c', focus: 'tuck-star-jump' },
  { key: '2027-11', lizard: 'Forest Chameleon', color: '#15803d', focus: 'forward-roll' },
  { key: '2027-12', lizard: 'Silver Iguana', color: '#64748b', focus: 'bunny-hop' },
]

export const DINO_SEASONS = [
  { id: 'winter-26', goal: 'tuck-hold', name: 'Ice Brachiosaurus', emoji: '🦕', color: '#0ea5e9', months: ['2026-12', '2027-01', '2027-02'] },
  { id: 'spring-27', goal: 'motorcycle-landing', name: 'Swift Velociraptor', emoji: '🦖', color: '#65a30d', months: ['2027-03', '2027-04', '2027-05'] },
  { id: 'summer-27', goal: 'forward-roll-incline', name: 'Sunset Diplodocus', emoji: '🦕', color: '#d97706', months: ['2027-06', '2027-07', '2027-08'] },
  { id: 'autumn-27', goal: 'forward-roll', name: 'Ember Allosaurus', emoji: '🦖', color: '#c2410c', months: ['2027-09', '2027-10', '2027-11'] },
  { id: 'finale-27', goal: 'bunny-hop', name: 'Thunder T-Rex', emoji: '🦖', color: '#7c3aed', months: ['2027-12'], finale: true },
]

export const monthKeyOf = (date = todayKey()) => date.slice(0, 7)

export function monthLabel(key, style = 'long') {
  const [y, m] = key.split('-').map(Number)
  return new Date(y, m - 1, 1).toLocaleDateString(undefined, { month: style, year: 'numeric' })
}

// Index of the month we're in, clamped to the trail (before Dec 2026 → 0, after Dec 2027 → last).
export function currentMonthIndex(date = todayKey()) {
  const k = monthKeyOf(date)
  if (k < SERPENT_MONTHS[0].key) return 0
  const i = SERPENT_MONTHS.findIndex((m) => m.key === k)
  return i === -1 ? SERPENT_MONTHS.length - 1 : i
}

// How far through the current month we are (0–1), for the snake's head.
export function monthFraction(date = todayKey()) {
  const k = monthKeyOf(date)
  if (k < SERPENT_MONTHS[0].key) return 0
  if (k > SERPENT_MONTHS[SERPENT_MONTHS.length - 1].key) return 1
  const [y, m, d] = date.split('-').map(Number)
  return d / new Date(y, m, 0).getDate()
}

export const seasonOf = (monthKey) => DINO_SEASONS.find((s) => s.months.includes(monthKey))

export function monthPoints(r, key) {
  return Math.max(0, liveLedger(r).reduce((n, e) => n + (EARNING.has(e.kind) && e.date?.startsWith(key) ? e.delta : 0), 0))
}


// Every prize on the trail, with its state. `open` = its time has arrived (not fogged).
// `skills` is state.skills (for the season movement goals).
export function allPrizes(r, date = todayKey(), skills = {}) {
  const cur = currentMonthIndex(date)
  const curKey = SERPENT_MONTHS[cur].key
  const months = SERPENT_MONTHS.map((m, i) => {
    const pts = monthPoints(r, m.key)
    const id = `m:${m.key}`
    return { id, type: 'lizard', index: i, ...m, focusSkill: skillById[m.focus], name: m.lizard, emoji: '🦎', pts, goal: r.settings.smallLizard, reached: pts >= r.settings.smallLizard, redeemed: r.lizards[id] || null, open: i <= cur, isNow: i === cur, past: i < cur }
  })
  const seasons = DINO_SEASONS.map((s) => {
    const id = `d:${s.id}`
    const first = SERPENT_MONTHS.findIndex((m) => m.key === s.months[0])
    const goalSkill = skillById[r.seasonGoals?.[s.id]] || skillById[s.goal]
    const mastered = skills[goalSkill.id]?.status === 'mastered'
    const confirmed = r.goalConfirmed?.[s.id] || null
    return {
      ...s,
      id,
      seasonId: s.id,
      type: 'dino',
      goalSkill,
      mastered,
      confirmed,
      prizeName: r.settings.bigPrizeName,
      prizePrice: r.settings.bigPrizePrice,
      reached: mastered || !!confirmed,
      redeemed: r.lizards[id] || null,
      open: first <= cur,
      isNow: s.months.includes(curKey),
      past: s.months[s.months.length - 1] < curKey,
    }
  })
  return { months, seasons, current: months[cur], season: seasons.find((s) => s.isNow) }
}

// The two prizes in play right now: [this month's lizard, this season's dinosaur].
export function lizardStatus(r, date = todayKey(), skills = {}) {
  const { current, season } = allPrizes(r, date, skills)
  return [current, season]
}

export const prizeById = (r, id, skills = {}) => {
  const { months, seasons } = allPrizes(r, todayKey(), skills)
  return [...months, ...seasons].find((p) => p.id === id)
}

// Saves from before the Serpent Trail had one lifetime Small/Big Lizard. Carry a redemption
// over to the first month and first season so nothing a parent confirmed is lost.
export function migrateLizards(raw = {}) {
  const out = {}
  for (const [k, v] of Object.entries(raw || {})) {
    if (k === 'small') {
      if (v) out['m:2026-12'] = v
    } else if (k === 'big') {
      if (v) out['d:winter-26'] = v
    } else out[k] = v
  }
  return out
}
