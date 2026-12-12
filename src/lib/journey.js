// The Journey: one ordered trail of stops built from the curriculum + saved progress.
// Pure data, no styling: themes (src/theme/trail.js) decide how stops look.
import { curriculum, phases, skillsInPhase } from './curriculum'
import { currentPhase, phaseStats, prereqsMet, statusOf } from './progress'
import { allPrizes } from './serpent'

const beltAfter = (order) => curriculum.belts.find((b) => b.afterPhase === order)

// Stop states: done | current | open (ready to start) | locked
export function journey(state) {
  const cur = currentPhase(state)
  const stops = []
  let currentId = null
  for (const p of phases) {
    const st = phaseStats(state, p.id)
    const list = skillsInPhase(p.id).map((s) => {
      const status = statusOf(state, s.id)
      const done = status === 'mastered'
      const open = !done && (status !== 'not_started' || prereqsMet(state, s))
      return { type: 'skill', id: s.id, skill: s, phaseId: p.id, status, state: done ? 'done' : open ? 'open' : 'locked' }
    })
    // "You are here": the first in-progress skill of the current phase, else the first one ready to start.
    if (p.id === cur.id && !currentId) {
      const here = list.find((x) => x.status === 'learning' || x.status === 'practicing') || list.find((x) => x.state === 'open') || list.find((x) => x.state !== 'done')
      if (here) {
        here.state = 'current'
        currentId = here.id
      }
    }
    const belt = beltAfter(p.order)
    stops.push({ type: 'phase', id: p.id, phase: p, stats: st, state: st.complete ? 'done' : p.id === cur.id ? 'current' : p.order < cur.order ? 'done' : 'locked' })
    stops.push(...list)
    stops.push({ type: 'belt', id: `belt-${belt.id}`, belt, phaseId: p.id, state: st.complete ? 'done' : 'locked', remaining: st.total - st.mastered })
  }
  return { stops, currentId, phase: cur }
}

// Everything the Today card needs: where he is, what's next, how far.
export function journeySummary(state) {
  const { stops, currentId, phase } = journey(state)
  const phaseStops = stops.filter((s) => s.type === 'skill' && s.phaseId === phase.id)
  const belt = stops.find((s) => s.type === 'belt' && s.phaseId === phase.id)
  const here = stops.find((s) => s.id === currentId) || null
  const { current: monthLizard, season } = allPrizes(state.rewards, undefined, state.skills)
  return { phase, phaseStops, belt, here, monthLizard, season }
}
