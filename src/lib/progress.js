import { curriculum, phases, skills, skillsInPhase } from './curriculum'
import { todayKey } from './storage'

export const STATUS_META = {
  not_started: { label: 'Not started', short: 'New', className: 'bg-slate-100 text-slate-600 ring-slate-200' },
  learning: { label: 'Learning', short: 'Learning', className: 'bg-sky-100 text-sky-700 ring-sky-200' },
  practicing: { label: 'Practicing', short: 'Practicing', className: 'bg-violet-100 text-violet-700 ring-violet-200' },
  mastered: { label: 'Mastered', short: 'Mastered', className: 'bg-amber-100 text-amber-800 ring-amber-300' },
}

export function skillProgress(state, skillId) {
  return state.skills[skillId] || { status: 'not_started', practiceCount: 0 }
}

export function statusOf(state, skillId) {
  return skillProgress(state, skillId).status
}

export function prereqsMet(state, skill) {
  return skill.prerequisites.every((id) => statusOf(state, id) === 'mastered')
}

export function phaseStats(state, phaseId) {
  const list = skillsInPhase(phaseId)
  const mastered = list.filter((s) => statusOf(state, s.id) === 'mastered').length
  return { total: list.length, mastered, complete: mastered === list.length }
}

// Current phase = first phase that isn't fully mastered.
export function currentPhase(state) {
  return phases.find((p) => !phaseStats(state, p.id).complete) || phases[phases.length - 1]
}

// Belt = earned by completing phases in order.
export function currentBelt(state) {
  let completed = 0
  for (const p of phases) {
    if (phaseStats(state, p.id).complete) completed = p.order
    else break
  }
  const belts = [...curriculum.belts].sort((a, b) => a.afterPhase - b.afterPhase)
  return belts.filter((b) => b.afterPhase <= completed).pop()
}

export function overallStats(state) {
  const counts = { not_started: 0, learning: 0, practicing: 0, mastered: 0 }
  for (const s of skills) counts[statusOf(state, s.id)]++
  const totalPractices = Object.values(state.skills).reduce((n, p) => n + (p.practiceCount || 0), 0)
  return { counts, total: skills.length, totalPractices, sessions: state.sessions.length }
}

// Consecutive days (ending today or yesterday) with at least one session.
export function streak(state) {
  const days = new Set(state.sessions.map((s) => s.date))
  const d = new Date()
  if (!days.has(todayKey(d))) d.setDate(d.getDate() - 1)
  let n = 0
  while (days.has(todayKey(d))) {
    n++
    d.setDate(d.getDate() - 1)
  }
  return n
}

export function practicedToday(state) {
  const t = todayKey()
  return state.sessions.some((s) => s.date === t)
}

export function blocksDoneToday(state) {
  const t = todayKey()
  return new Set(state.sessions.filter((s) => s.date === t).flatMap((s) => s.blockIds || []))
}

// Suggested focus skills: in-progress first, then next unlocked ones in the current phase.
export function focusSkills(state, count = curriculum.sessionTemplate.focusSkillCount) {
  const active = skills.filter((s) => ['learning', 'practicing'].includes(statusOf(state, s.id)))
  const phase = currentPhase(state)
  const next = skills.filter(
    (s) => s.phaseId === phase.id && statusOf(state, s.id) === 'not_started' && prereqsMet(state, s),
  )
  return [...active, ...next].slice(0, count)
}
