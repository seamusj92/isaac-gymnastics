// Points, Weekly Treats & Lizard Quest. Pure helpers over state.rewards (saved in
// localStorage and included in the backup file).
//
// How points work:
// - Chores: +choreDailyPts once per day (Isaac taps "I did my chores").
// - Practice: +sessionPts for the first completed timed session of a day, up to
//   sessionsPerWeek scored days each week (so a full routine doesn't triple-count).
// - Weekly bonus: +weeklyBonusPts once a week when both habits are hit
//   (chores on bonusChoreDays days AND all sessionsPerWeek practice days).
// - Parents can add bonus or adjustment points (+ or -).
//
// Points History (rewards.ledger) records every change, one entry each:
//   { id, delta, reason, note, timestamp, source: 'auto' | 'parent', kind, date, week, ref?, voidedAt?, voidedNote? }
// `delta` is + for points added and - for points taken off (0 for redemptions and check-ins).
// `reason` is the preset/automatic label, `note` an optional custom note from a parent.
// A parent never deletes history: "Undo" marks an entry voided, so it stops counting but stays visible.
// Weekly Treats are thresholds on THIS WEEK's points (one treat per week, it doesn't
// spend anything). Lizards and dinosaurs live on the Serpent Trail (lib/serpent.js): points
// earned each month and each season, so treats never slow them down.
import { todayKey } from './storage'
import { migrateLizards } from './serpent'

export const DEFAULT_TREATS = [
  { id: 'soft-serve', name: 'Soft serve', emoji: '🍦', price: '$0.50', cost: 90 },
  { id: 'frozen-drink', name: 'Frozen drink', emoji: '🥤', price: '$2.00', cost: 120 },
]

export const DEFAULT_REWARD_SETTINGS = {
  choreDailyPts: 10,
  sessionPts: 25,
  sessionsPerWeek: 3,
  weeklyBonusPts: 30,
  bonusChoreDays: 5,
  smallLizard: 500,
  bigLizard: 1500, // no longer used (dinosaurs are earned by a movement goal); kept for old saves
  bigPrizeName: 'Dinosaur prize',
  bigPrizePrice: '$20–$30',
}

export function createDefaultRewards() {
  return {
    settings: { ...DEFAULT_REWARD_SETTINGS },
    treats: DEFAULT_TREATS.map((t) => ({ ...t })),
    ledger: [], // Points History, see the top of this file

    confirmedWeeks: {}, // weekKey -> { at, total }
    seasonGoals: {}, // season id -> skill id (parent override of the movement goal)
    goalConfirmed: {}, // season id -> ISO when a parent confirmed the goal was met
    lizards: {}, // 'm:YYYY-MM' (monthly lizard) or 'd:<season>' (dinosaur) -> ISO date a parent marked it redeemed
  }
}

export function migrateRewards(raw) {
  const base = createDefaultRewards()
  if (!raw || typeof raw !== 'object') return base
  return {
    settings: { ...base.settings, ...(raw.settings || {}) },
    treats: Array.isArray(raw.treats) ? raw.treats.filter((t) => t && t.name) : base.treats,
    // Old lifetime Small/Big Lizard redemptions point at the first month and season now.
    ledger: Array.isArray(raw.ledger) ? raw.ledger.filter((e) => e && e.kind).map(migrateEntry) : [],
    confirmedWeeks: raw.confirmedWeeks && typeof raw.confirmedWeeks === 'object' ? raw.confirmedWeeks : {},
    seasonGoals: raw.seasonGoals && typeof raw.seasonGoals === 'object' ? raw.seasonGoals : {},
    goalConfirmed: raw.goalConfirmed && typeof raw.goalConfirmed === 'object' ? raw.goalConfirmed : {},
    lizards: migrateLizards(raw.lizards),
  }
}

// ---------- Dates: weeks run Monday to Sunday ----------
const parse = (key) => {
  const [y, m, d] = key.split('-').map(Number)
  return new Date(y, m - 1, d)
}
export function weekKey(date = todayKey()) {
  const d = parse(date)
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7))
  return todayKey(d)
}
export function previousWeekKey(wk = weekKey()) {
  const d = parse(wk)
  d.setDate(d.getDate() - 7)
  return todayKey(d)
}
export function weekDays(wk = weekKey()) {
  const start = parse(wk)
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(start)
    d.setDate(start.getDate() + i)
    return todayKey(d)
  })
}
export function weekLabel(wk = weekKey()) {
  const days = weekDays(wk)
  const f = (k) => parse(k).toLocaleDateString(undefined, { day: 'numeric', month: 'short' })
  return `${f(days[0])} – ${f(days[6])}`
}

// ---------- Totals ----------
export const EARNING = new Set(['chore', 'session', 'bonus', 'adjust'])
const AUTO = new Set(['chore', 'session', 'bonus'])

// Saves from before the Points History used { pts, at, label }. Old lifetime Small/Big
// Lizard redemptions point at the first Serpent Trail month and season now.
function migrateEntry(e) {
  const { pts, at, label, ...rest } = e
  const out = {
    ...rest,
    delta: Number(e.delta ?? pts ?? 0) || 0,
    timestamp: e.timestamp ?? at ?? new Date().toISOString(),
    reason: e.reason ?? label ?? '',
    note: e.note ?? null,
    source: e.source ?? (AUTO.has(e.kind) ? 'auto' : 'parent'),
  }
  if (out.ref === 'small') out.ref = 'm:2026-12'
  if (out.ref === 'big') out.ref = 'd:winter-26'
  return out
}

// Entries that still count (a parent can void one with Undo).
export const liveLedger = (r) => r.ledger.filter((e) => !e.voidedAt)

export function lifetimePoints(r) {
  return Math.max(0, liveLedger(r).reduce((n, e) => n + (EARNING.has(e.kind) ? e.delta : 0), 0))
}

export function weekSummary(r, wk = weekKey()) {
  const es = liveLedger(r).filter((e) => e.week === wk)
  const sum = (kind) => es.filter((e) => e.kind === kind).reduce((n, e) => n + e.delta, 0)
  const choreDays = new Set(es.filter((e) => e.kind === 'chore').map((e) => e.date))
  const sessionDays = new Set(es.filter((e) => e.kind === 'session').map((e) => e.date))
  const total = Math.max(0, sum('chore') + sum('session') + sum('bonus') + sum('adjust'))
  const s = r.settings
  return {
    week: wk,
    total,
    chorePts: sum('chore'),
    sessionPts: sum('session'),
    bonusPts: sum('bonus'),
    adjustPts: sum('adjust'),
    choreDays,
    sessionDays,
    sessionsScored: sessionDays.size,
    bonusEarned: es.some((e) => e.kind === 'bonus'),
    treatRedeemed: es.find((e) => e.kind === 'treat') || null,
    confirmed: r.confirmedWeeks[wk] || null,
    // The most a week can earn with the current settings (for the progress bar scale).
    maxPts: 7 * s.choreDailyPts + s.sessionsPerWeek * s.sessionPts + s.weeklyBonusPts,
  }
}

export const choreDoneToday = (r, date = todayKey()) => liveLedger(r).some((e) => e.kind === 'chore' && e.date === date)

// ---------- Changes (each returns a new rewards object) ----------
function newId() {
  return Math.random().toString(36).slice(2, 9) + Date.now().toString(36)
}

export function addEntry(r, { kind, delta = 0, reason, note = null, source, date = todayKey(), ref }) {
  const entry = {
    id: newId(),
    delta,
    reason,
    note: note || null,
    timestamp: new Date().toISOString(),
    source: source || (AUTO.has(kind) ? 'auto' : 'parent'),
    kind,
    date,
    week: weekKey(date),
    ...(ref ? { ref } : {}),
  }
  return { ...r, ledger: [...r.ledger, entry] }
}

// Undo: the entry stays in the history (struck through) but stops counting.
export function voidEntry(r, id, note = null) {
  return { ...r, ledger: r.ledger.map((e) => (e.id === id && !e.voidedAt ? { ...e, voidedAt: new Date().toISOString(), voidedNote: note } : e)) }
}

// Points History, newest first. filter: all | added | removed | auto | parent
export function pointsHistory(r, filter = 'all') {
  const list = [...r.ledger].reverse()
  if (filter === 'added') return list.filter((e) => e.delta > 0 && !e.voidedAt)
  if (filter === 'removed') return list.filter((e) => e.delta < 0 || (e.voidedAt && e.delta > 0))
  if (filter === 'auto' || filter === 'parent') return list.filter((e) => e.source === filter)
  return list
}

// Adds the weekly bonus once both habits are done this week.
function withBonus(r, date = todayKey()) {
  const s = r.settings
  if (!s.weeklyBonusPts) return r
  const w = weekSummary(r, weekKey(date))
  if (w.bonusEarned) return r
  if (w.choreDays.size >= s.bonusChoreDays && w.sessionsScored >= s.sessionsPerWeek) {
    return addEntry(r, { kind: 'bonus', delta: s.weeklyBonusPts, reason: 'Weekly consistency bonus', date })
  }
  return r
}

export function earnChore(r, date = todayKey()) {
  if (choreDoneToday(r, date)) return r
  return withBonus(addEntry(r, { kind: 'chore', delta: r.settings.choreDailyPts, reason: 'Daily chores', date }), date)
}

// Called whenever a timed session is completed. Scores the first one each day, up to the weekly cap.
export function earnSession(r, title, date = todayKey()) {
  const w = weekSummary(r, weekKey(date))
  if (w.sessionDays.has(date) || w.sessionsScored >= r.settings.sessionsPerWeek) return r
  return withBonus(addEntry(r, { kind: 'session', delta: r.settings.sessionPts, reason: title ? `Practice: ${title}` : 'Practice session', date }), date)
}


export const KIND_META = {
  chore: { label: 'Chores', color: '#0ea5e9' },
  session: { label: 'Practice', color: '#10b981' },
  bonus: { label: 'Bonus', color: '#f59e0b' },
  adjust: { label: 'Bonus / adjustment', color: '#6366f1' },
  treat: { label: 'Treat', color: '#ec4899' },
  lizard: { label: 'Lizard', color: '#16a34a' },
  confirm: { label: 'Checked', color: '#64748b' },
}
