// Turns curriculum blocks / skill prep into timed "segments" of steps for the player.
import { curriculum, getDrill, skillById } from './curriculum'

export const blocks = curriculum.blocks
export const blockById = Object.fromEntries(blocks.map((b) => [b.id, b]))
export const timing = curriculum.timing

const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n))

function workSecFor(drill) {
  if (drill.durationSec) return clamp(drill.durationSec, 20, 30)
  return 25
}

function stepsForDrills(drillIds, segmentId) {
  const steps = []
  for (const id of drillIds) {
    const d = getDrill(id)
    if (!d) continue
    const base = {
      drillId: d.id,
      name: d.name,
      description: d.description,
      cues: d.cues?.length ? d.cues : [d.cue],
      reps: d.durationSec ? null : d.reps || null,
      workSec: workSecFor(d),
      videoSrc: d.videoSrc || null, // optional looping demo, e.g. /videos/cat-cow.mp4
    }
    if (d.sides) {
      steps.push({ ...base, key: `${segmentId}-${id}-L`, side: 'Left side' })
      steps.push({ ...base, key: `${segmentId}-${id}-R`, side: 'Right side' })
    } else {
      steps.push({ ...base, key: `${segmentId}-${id}`, side: null })
    }
  }
  return steps
}

export function segmentDurationSec(steps) {
  let total = timing.prestartSec
  steps.forEach((s, i) => {
    total += s.workSec
    if (i < steps.length - 1) total += transitionSecBetween(s, steps[i + 1])
  })
  return total
}

export function transitionSecBetween(a, b) {
  return a && b && a.drillId === b.drillId ? timing.switchSidesSec : timing.transitionSec
}

export function blockSegment(blockId) {
  const b = blockById[blockId]
  const steps = stepsForDrills(b.drills, b.id)
  return {
    id: b.id,
    kind: 'block',
    title: b.title,
    short: b.short,
    icon: b.icon,
    color: b.color,
    safety: b.safety,
    steps,
    durationSec: segmentDurationSec(steps),
  }
}

export function routineSegments(blockIds = blocks.map((b) => b.id)) {
  return blockIds.map(blockSegment)
}

export function prepSegment(skillId) {
  const s = skillById[skillId]
  const steps = stepsForDrills(s.prep, `prep-${s.id}`)
  return {
    id: `prep-${s.id}`,
    kind: 'prep',
    skillId: s.id,
    title: `Body Prep: ${s.name}`,
    short: 'Body Prep',
    icon: 'Dumbbell',
    color: '#059669', // body-prep green; phase yellows are too light for white text
    safety: s.safetyNotes[0] || 'Soft mat, clear space, stop if anything hurts.',
    steps,
    durationSec: segmentDurationSec(steps),
  }
}

export function formatMinutes(sec) {
  const m = sec / 60
  return m < 1 ? `${Math.round(sec)}s` : `~${Math.round(m * 2) / 2} min`
}

export function formatClock(sec) {
  const s = Math.max(0, Math.ceil(sec))
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
}
