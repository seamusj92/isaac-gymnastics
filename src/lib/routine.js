// Turns curriculum blocks, skill prep, trampoline workouts and custom routines into timed
// "segments" of steps for the player.
import { curriculum, getDrill, skillById } from './curriculum'

export const blocks = curriculum.blocks
export const blockById = Object.fromEntries(blocks.map((b) => [b.id, b]))
export const timing = curriculum.timing
export const trampoline = curriculum.trampoline
export const trampolineById = Object.fromEntries(trampoline.workouts.map((w) => [w.id, w]))

const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n))

export function shuffle(list) {
  const a = [...list]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

function workSecFor(drill, sec) {
  if (sec) return sec
  // Trampoline moves keep their own short timings (a motorcycle stop is 5s).
  if (drill.type === 'trampoline') return drill.durationSec || 15
  if (drill.durationSec) return clamp(drill.durationSec, 20, 30)
  return 25
}

// Entries are drill ids or { id, sec } (a per-routine time for that move).
function stepsForDrills(entries, segmentId) {
  const steps = []
  entries.forEach((entry, i) => {
    const { id, sec } = typeof entry === 'string' ? { id: entry } : entry
    const d = getDrill(id)
    if (!d) return
    const base = {
      drillId: d.id,
      name: d.name,
      description: d.description,
      cues: d.cues?.length ? d.cues : [d.cue],
      reps: d.durationSec || sec ? null : d.reps || null,
      workSec: workSecFor(d, sec),
      callout: d.callout || null, // spoken as the move starts
      instant: !!d.instant, // no transition before it: straight in (e.g. "Freeze!")
      videoSrc: d.videoSrc || null, // optional looping demo, e.g. /videos/cat-cow.mp4
    }
    if (d.sides) {
      steps.push({ ...base, key: `${segmentId}-${i}-${id}-L`, side: 'Left side' })
      steps.push({ ...base, key: `${segmentId}-${i}-${id}-R`, side: 'Right side' })
    } else {
      steps.push({ ...base, key: `${segmentId}-${i}-${id}`, side: null })
    }
  })
  return steps
}

export function transitionSecBetween(a, b, base = timing.transitionSec) {
  if (!a || !b) return base
  if (b.instant) return 0
  return a.drillId === b.drillId ? timing.switchSidesSec : base
}

export function segmentDurationSec(steps, transitionSec = timing.transitionSec) {
  let total = timing.prestartSec
  steps.forEach((s, i) => {
    total += s.workSec
    if (i < steps.length - 1) total += transitionSecBetween(s, steps[i + 1], transitionSec)
  })
  return total
}

function makeSegment(fields, steps, transitionSec = timing.transitionSec) {
  return { ...fields, steps, transitionSec, durationSec: segmentDurationSec(steps, transitionSec) }
}

// Block-safe shuffle: only the moves INSIDE a block change order. The blocks themselves
// always run 1 → 2 → 3, and a block's pinned first move (e.g. the jog) stays first.
function blockDrills(b, mix) {
  if (!mix) return b.drills
  if (b.pinFirst) return [b.drills[0], ...shuffle(b.drills.slice(1))]
  return shuffle(b.drills)
}

export function blockSegment(blockId, { shuffle: mix = false } = {}) {
  const b = blockById[blockId]
  return makeSegment(
    { id: b.id, kind: 'block', title: b.title, short: b.short, icon: b.icon, color: b.color, safety: b.safety, shuffled: mix },
    stepsForDrills(blockDrills(b, mix), b.id),
  )
}

export function routineSegments(blockIds = blocks.map((b) => b.id), opts) {
  const order = blocks.map((b) => b.id)
  return [...blockIds].sort((a, b) => order.indexOf(a) - order.indexOf(b)).map((id) => blockSegment(id, opts))
}

export function prepSegment(skillId) {
  const s = skillById[skillId]
  return makeSegment(
    {
      id: `prep-${s.id}`,
      kind: 'prep',
      skillId: s.id,
      title: `Body Prep: ${s.name}`,
      short: 'Body Prep',
      icon: 'Dumbbell',
      color: '#059669', // body-prep green; phase yellows are too light for white text
      safety: s.safetyNotes[0] || 'Soft mat, clear space, stop if anything hurts.',
    },
    stepsForDrills(s.prep, `prep-${s.id}`),
  )
}

// ---------- Trampoline (upright only: no flips or inversions) ----------
const trampSafety = trampoline.safety.join(' • ')

export function trampolineSegment(workoutId) {
  const w = trampolineById[workoutId]
  return makeSegment(
    { id: w.id, kind: 'trampoline', title: w.title, short: w.short, icon: w.icon, color: w.color, safety: trampSafety },
    stepsForDrills(w.drills, w.id),
    trampoline.transitionSec,
  )
}

const STOP = 'tramp-motorcycle-stop'
const WARM = 'tramp-straight-bounce'

// A fresh ~3 minute upright combo: warm-up bounces, then 1–2 random moves at a time,
// each run ended with a motorcycle stop. No move repeats until the pool is used up.
export function shuffledTrampolineEntries(targetSec = 180) {
  const entries = [
    { id: WARM, sec: 20 },
    { id: STOP, sec: 5 },
  ]
  const t = trampoline.transitionSec
  let total = timing.prestartSec + 20 + 5
  let bag = []
  const draw = (prev) => {
    if (!bag.length) bag = shuffle(trampoline.shufflePool.filter((id) => id !== WARM))
    let i = bag.findIndex((id) => id !== prev)
    if (i < 0) i = 0
    return bag.splice(i, 1)[0]
  }
  let prev = WARM
  for (;;) {
    const run = Math.random() < 0.5 ? 1 : 2
    const chunk = []
    for (let k = 0; k < run; k++) {
      prev = draw(prev)
      chunk.push({ id: prev, sec: 15 })
    }
    const chunkSec = chunk.length * (15 + t) + 5
    if (total + chunkSec > targetSec + 10) {
      if (entries.length > 2) break
    }
    entries.push(...chunk, { id: STOP, sec: 5 })
    total += chunkSec
    if (total >= targetSec - 15) break
  }
  return entries
}

export function shuffleTrampolineSegment() {
  return makeSegment(
    {
      id: `tramp-shuffle-${Date.now()}`,
      kind: 'trampoline',
      title: 'Shuffle Trampoline Challenge',
      short: 'Shuffle',
      icon: 'Shuffle',
      color: '#db2777',
      safety: trampSafety,
    },
    stepsForDrills(shuffledTrampolineEntries(), 'tramp-shuffle'),
    trampoline.transitionSec,
  )
}

// ---------- Custom routines (built on the Practice tab) ----------
// Floor drills only: trampoline moves stay inside the checked trampoline workouts.
export const floorDrills = Object.entries(curriculum.drills)
  .filter(([, d]) => d.type !== 'trampoline')
  .map(([id, d]) => ({ id, ...d }))

// Warm-ups first, prep/strength in the middle, cool-downs last.
export const DRILL_GROUPS = [
  { type: 'warmup', label: 'Warm-up' },
  { type: 'mobility', label: 'Mobility & prep' },
  { type: 'activation', label: 'Strength & shapes' },
  { type: 'cooldown', label: 'Cool-down' },
]
// 0 = warm-up, 1 = everything in the middle, 2 = cool-down.
const stageOf = (id) => ({ warmup: 0, cooldown: 2 })[getDrill(id)?.type] ?? 1

// One-tap Randomize: shuffle the lineup, but keep warm-ups at the start and cool-downs at the end.
// Tries a few times so a tap always gives a visibly different order when one is possible.
export function randomizeLineup(drillIds) {
  let next = drillIds
  for (let tries = 0; tries < 12; tries++) {
    next = [0, 1, 2].flatMap((stage) => shuffle(drillIds.filter((id) => stageOf(id) === stage)))
    if (next.join() !== drillIds.join()) break
  }
  return next
}

// A fresh lineup from scratch: 2 warm-ups, 2 mobility, 2 strength/shape, 2 cool-downs.
export function randomLineup(perGroup = 2) {
  return DRILL_GROUPS.flatMap((g) => shuffle(floorDrills.filter((d) => d.type === g.type).map((d) => d.id)).slice(0, perGroup))
}

export function customSegment(routine) {
  return makeSegment(
    {
      id: routine.id,
      kind: 'custom',
      routineId: routine.id,
      title: routine.name || 'My routine',
      short: routine.name || 'My routine',
      icon: 'Star',
      color: '#7c3aed',
      safety: 'Soft mat, clear space, a grown-up nearby. Stop if anything hurts.',
    },
    stepsForDrills(routine.drillIds, routine.id),
  )
}

// ---------- Muscle & Stretch Map ----------
export const muscleZones = curriculum.muscleZones.zones
export const zoneById = Object.fromEntries(muscleZones.map((z) => [z.id, z]))

export function stretchSegment(zoneId) {
  const z = zoneById[zoneId]
  return makeSegment(
    { id: `stretch-${z.id}`, kind: 'stretch', zoneId: z.id, title: `Stretch: ${z.name}`, short: 'Stretch', icon: 'Wind', color: z.color, safety: z.safety },
    stepsForDrills(z.stretches, `stretch-${z.id}`),
  )
}

export function formatMinutes(sec) {
  const m = sec / 60
  return m < 1 ? `${Math.round(sec)}s` : `~${Math.round(m * 2) / 2} min`
}

export function formatClock(sec) {
  const s = Math.max(0, Math.ceil(sec))
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
}
