// Local-first persistence. One versioned JSON blob in localStorage.
import { createDefaultRewards, migrateRewards } from './rewards'
export const STORAGE_KEY = 'isaac-gymnastics:v1'
export const SCHEMA_VERSION = 1

export const STATUSES = ['not_started', 'learning', 'practicing', 'mastered']

export function createDefaultState() {
  return {
    schemaVersion: SCHEMA_VERSION,
    profile: {
      name: 'Isaac',
      age: 8,
      startDate: todayKey(),
    },
    // skillId -> { status, practiceCount, lastPracticed, masteredAt, parentCheckedAt }
    skills: {},
    // { id, date (YYYY-MM-DD), at (ISO), type: 'skill'|'block'|'prep'|'trampoline'|'custom', title?, blockIds, skillIds, durationSec }
    sessions: [],
    // { id, name, drillIds: [], createdAt, updatedAt } built on the Practice tab
    customRoutines: [],
    // Points, Weekly Treats & Lizard Quest (see lib/rewards.js)
    rewards: createDefaultRewards(),
    settings: {
      parentPin: null, // 4-digit Parent PIN (a kid-proof lock, not a password)
      audioMode: 'voice', // 'voice' | 'beeps' | 'off'
      shuffleBlocks: false, // mix up the moves inside each block (blocks stay in order)
      installPillDismissed: false, // the small 'Install the app' pill on Today
      trailTheme: 'classic', // Journey look (src/theme/trail.js)
      previewFutureMonths: false, // Parent zone: show fogged Serpent Trail months early
    },
  }
}

export function todayKey(d = new Date()) {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

function migrate(raw) {
  if (!raw || typeof raw !== 'object') return createDefaultState()
  const base = createDefaultState()
  return {
    ...base,
    ...raw,
    schemaVersion: SCHEMA_VERSION,
    profile: { ...base.profile, ...(raw.profile || {}) },
    skills: raw.skills && typeof raw.skills === 'object' ? raw.skills : {},
    sessions: Array.isArray(raw.sessions) ? raw.sessions : [],
    rewards: migrateRewards(raw.rewards),
    customRoutines: Array.isArray(raw.customRoutines) ? raw.customRoutines.filter((r) => r && Array.isArray(r.drillIds)) : [],
    settings: { ...base.settings, ...(raw.settings || {}) },
  }
}

export function loadState() {
  try {
    const text = localStorage.getItem(STORAGE_KEY)
    return text ? migrate(JSON.parse(text)) : createDefaultState()
  } catch {
    return createDefaultState()
  }
}

export function saveState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch {
    // Storage full or blocked (private mode). Progress lives in memory until export.
  }
}

export function exportState(state) {
  const payload = { app: 'isaac-gymnastics', exportedAt: new Date().toISOString(), data: state }
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `isaac-gymnastics-backup-${todayKey()}.json`
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export async function parseImportFile(file) {
  const text = await file.text()
  const parsed = JSON.parse(text)
  const data = parsed && parsed.app === 'isaac-gymnastics' ? parsed.data : parsed
  if (!data || typeof data !== 'object' || !data.profile || !data.skills) {
    throw new Error("This file doesn't look like an Isaac's Gymnastics backup.")
  }
  return migrate(data)
}
