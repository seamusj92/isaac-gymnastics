import { useEffect, useRef } from 'react'
import { Check, Lock, Sparkles, Star, Timer } from 'lucide-react'
import { useProgress } from '../state/progress-context'
import { journey } from '../lib/journey'
import SerpentMini from '../components/SerpentMini'
import { STATUS_META } from '../lib/progress'
import { useTrailTheme } from '../theme/trail'

const ROW = 118 // px per stop on the trail
const XS = [50, 76, 50, 24] // winding pattern, % across
const TOP = 56 // room above the first stop for the "You are here" flag

// The Journey: a winding trail through every phase, skill and belt camp, with the
// Lizard Quest checkpoints on top. Tap any stop to open that skill.
export default function JourneyScreen({ onOpenSkill, onOpenSerpent }) {
  const { state } = useProgress()
  const theme = useTrailTheme()
  const { stops, currentId } = journey(state)
  const hereRef = useRef(null)

  useEffect(() => {
    hereRef.current?.scrollIntoView({ block: 'center', behavior: 'smooth' })
  }, [])

  // Split into phases: [phase header, ...skills, belt]
  const sections = []
  for (const s of stops) {
    if (s.type === 'phase') sections.push({ phase: s, stops: [] })
    else sections[sections.length - 1].stops.push(s)
  }

  return (
    // Phone/portrait: one column. Wide screens: the guide stays pinned on the left, the trail scrolls on the right.
    <div className="mx-auto grid max-w-2xl grid-cols-1 gap-5 lg:max-w-5xl lg:grid-cols-[20rem_minmax(0,1fr)] lg:items-start lg:gap-8">
      <div className="space-y-4 lg:sticky lg:top-6">
        <header className="px-1">
          <div className="eyebrow">Ages 8–10 · 4 phases · about 6 months each</div>
          <h2 className="mt-1 text-2xl font-black tracking-tight text-slate-900">Isaac&apos;s {theme.words.trail}</h2>
        </header>
        <SerpentMini onOpen={onOpenSerpent} />
        <HowToMove />
      </div>

      <div className="min-w-0 space-y-5">
        {sections.map(({ phase, stops: list }) => (
          <PhaseTrail key={phase.id} phase={phase} stops={list} theme={theme} currentId={currentId} hereRef={hereRef} onOpenSkill={onOpenSkill} />
        ))}
      </div>
    </div>
  )
}

function HowToMove() {
  const items = [
    { icon: <Star size={16} />, text: 'Master a skill to move along the trail', color: 'text-indigo-600 bg-indigo-50' },
    { icon: <Timer size={16} />, text: 'Routines, stretches and chores earn points', color: 'text-emerald-600 bg-emerald-50' },
    { icon: <Sparkles size={16} />, text: 'Points unlock treats, monthly lizards and season dinosaurs', color: 'text-amber-600 bg-amber-50' },
  ]
  return (
    <ul className="surface grid grid-cols-1 gap-2 rounded-3xl p-3 sm:grid-cols-3 lg:grid-cols-1">
      {items.map((i) => (
        <li key={i.text} className="flex items-center gap-2.5 text-[13px] font-semibold leading-snug text-slate-700">
          <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-xl ${i.color}`}>{i.icon}</span>
          {i.text}
        </li>
      ))}
    </ul>
  )
}

function PhaseTrail({ phase, stops, theme, currentId, hereRef, onOpenSkill }) {
  const p = phase.phase
  const st = phase.stats
  const belt = stops[stops.length - 1].belt
  const H = stops.length * ROW + TOP
  const pts = stops.map((_, i) => [XS[i % XS.length], TOP + i * ROW + 30])
  const all = [[50, 0], ...pts, [50, H]]
  const curve = (list) =>
    list.reduce((d, [x, y], i) => {
      if (i === 0) return `M${x},${y}`
      const [px, py] = list[i - 1]
      const my = (py + y) / 2
      return `${d} C${px},${my} ${x},${my} ${x},${y}`
    }, '')
  // The coloured part of the path runs up to the last done or current stop.
  let reach = -1
  stops.forEach((s, i) => {
    if (s.state === 'done' || s.state === 'current') reach = i
  })
  const donePts = phase.state === 'done' ? all : reach >= 0 ? [[50, 0], ...pts.slice(0, reach + 1)] : null

  return (
    <section className="surface overflow-hidden rounded-3xl" style={{ backgroundImage: theme.phaseTint(p.color) }}>
      <div className="flex items-center gap-3 p-4 pb-2">
        <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-white text-2xl shadow-sm ring-1 ring-black/5">{p.emoji}</span>
        <div className="min-w-0 flex-1">
          <div className="eyebrow">
            Phase {p.order} · Months {p.months[0]}–{p.months[1]}
            {phase.state === 'current' && <span className="ml-1.5 rounded-full bg-indigo-600 px-1.5 py-px text-[10px] text-white">NOW</span>}
          </div>
          <h3 className="truncate text-lg font-black leading-tight">{p.title}</h3>
        </div>
        <div className="shrink-0 text-right">
          <div className="text-sm font-black tabular-nums">
            {st.mastered}/{st.total}
          </div>
          <div className="text-[11px] font-semibold text-slate-500">mastered</div>
        </div>
      </div>
      <p className="px-4 text-sm leading-relaxed text-slate-600">{p.goal}</p>

      <div className="relative mx-auto max-w-md" style={{ height: H }}>
        <svg className="absolute inset-0 h-full w-full" viewBox={`0 0 100 ${H}`} preserveAspectRatio="none" aria-hidden="true">
          <path d={curve(all)} fill="none" stroke={theme.path.todo} strokeWidth={theme.path.width} strokeLinecap="round" strokeDasharray={theme.path.dash} vectorEffect="non-scaling-stroke" />
          {donePts && <path d={curve(donePts)} fill="none" stroke={theme.path.done} strokeWidth={theme.path.width} strokeLinecap="round" vectorEffect="non-scaling-stroke" />}
        </svg>
        {stops.map((s, i) => (
          <Stop
            key={s.id}
            stop={s}
            x={pts[i][0]}
            y={pts[i][1]}
            theme={theme}
            color={p.color}
            belt={belt}
            isHere={s.id === currentId}
            hereRef={hereRef}
            onOpen={() => s.type === 'skill' && onOpenSkill(s.id)}
          />
        ))}
      </div>
    </section>
  )
}

function Stop({ stop, x, y, theme, color, belt, isHere, hereRef, onOpen }) {
  const look = theme.node[stop.state]
  const isBelt = stop.type === 'belt'
  const size = isBelt ? 68 : 58
  const label = isBelt ? stop.belt.name : stop.skill.name
  const sub = isBelt
    ? stop.state === 'done'
      ? 'Earned!'
      : `${stop.remaining} skill${stop.remaining === 1 ? '' : 's'} to go`
    : stop.state === 'locked'
      ? theme.words.locked
      : STATUS_META[stop.status].short
  return (
    <div className="absolute flex w-36 -translate-x-1/2 flex-col items-center" style={{ left: `${x}%`, top: y - size / 2 }} ref={isHere ? hereRef : undefined}>
      {isHere && (
        <span className="absolute -top-7 z-10 flex items-center gap-1 whitespace-nowrap rounded-full bg-slate-900 px-2.5 py-1 text-[11px] font-extrabold text-white shadow-lg">
          {theme.icons.here} {theme.words.here}
        </span>
      )}
      <button
        onClick={onOpen}
        disabled={isBelt}
        className={`relative grid place-items-center rounded-full text-2xl shadow-md transition-transform active:scale-95 disabled:cursor-default ${isHere ? 'trail-here' : ''}`}
        style={{
          width: size,
          height: size,
          backgroundColor: isBelt && stop.state === 'done' ? belt.color : look.bg,
          color: look.text,
          boxShadow: `0 0 0 ${isHere ? 5 : 4}px ${isBelt ? belt.color : look.ring}, 0 8px 18px -8px rgb(15 23 42 / 0.35)`,
        }}
        aria-label={`${label}: ${sub}`}
      >
        {isBelt ? (
          <span>{theme.icons.belt}</span>
        ) : stop.state === 'locked' ? (
          <Lock size={20} />
        ) : (
          <span className={stop.state === 'done' ? 'opacity-90' : ''}>{stop.skill.emoji}</span>
        )}
        {stop.state === 'done' && !isBelt && (
          <span className="absolute -bottom-0.5 -right-0.5 grid h-6 w-6 place-items-center rounded-full bg-emerald-500 text-white ring-2 ring-white">
            <Check size={14} strokeWidth={3} />
          </span>
        )}
      </button>
      <span className={`relative mt-2 line-clamp-2 rounded-lg bg-white/90 px-1.5 text-center text-[13px] font-extrabold leading-tight shadow-[0_0_0_3px_rgb(255_255_255/0.9)] ${stop.state === 'locked' ? 'text-slate-400' : 'text-slate-800'}`}>{label}</span>
      <span className="relative rounded-md bg-white/90 px-1.5 text-[11px] font-semibold" style={{ color: stop.state === 'locked' ? '#94a3b8' : isBelt ? '#64748b' : color === '#facc15' ? '#a16207' : color }}>
        {sub}
      </span>
    </div>
  )
}
