import data from '../data/curriculum.json'

export const curriculum = data

export const phases = [...data.phases].sort((a, b) => a.order - b.order)

export const skills = [...data.skills].sort((a, b) => {
  const pa = data.phases.find((p) => p.id === a.phaseId).order
  const pb = data.phases.find((p) => p.id === b.phaseId).order
  return pa - pb || a.order - b.order
})

export const skillById = Object.fromEntries(data.skills.map((s) => [s.id, s]))
export const phaseById = Object.fromEntries(data.phases.map((p) => [p.id, p]))

export function skillsInPhase(phaseId) {
  return skills.filter((s) => s.phaseId === phaseId)
}

export function getDrill(id) {
  const d = data.drills[id]
  return d ? { id, ...d } : null
}

export function drillDose(drill) {
  if (drill.durationSec) return `${drill.durationSec}s`
  if (drill.reps) return `${drill.reps} reps`
  return ''
}
