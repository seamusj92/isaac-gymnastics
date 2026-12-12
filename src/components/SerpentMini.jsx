import { ChevronRight } from 'lucide-react'
import { useProgress } from '../state/progress-context'
import { allPrizes, monthLabel } from '../lib/serpent'
import { useTrailTheme } from '../theme/trail'
import { LizardIcon } from './Creatures'
import MovementThumb from './MovementThumb'

// Compact "this month's lizard + this season's dinosaur" card. Taps through to the Serpent Trail.
export default function SerpentMini({ onOpen }) {
  const { state } = useProgress()
  const theme = useTrailTheme()
  const { current: m, season: s } = allPrizes(state.rewards, undefined, state.skills)
  return (
    <button onClick={onOpen} className="surface group block w-full rounded-3xl p-4 text-left active:scale-[0.99]">
      <div className="mb-3 flex items-center justify-between">
        <div>
          <div className="eyebrow">{theme.serpent.name}</div>
          <div className="text-sm font-extrabold text-slate-700">{monthLabel(m.key)}</div>
        </div>
        <span className="flex items-center gap-0.5 text-xs font-bold text-indigo-600">
          See the trail <ChevronRight size={16} className="transition-transform group-hover:translate-x-0.5" />
        </span>
      </div>
      <div className="space-y-3">
        <Row p={m} icon={<LizardIcon color={m.color} size={34} />} sub={`${m.goal - m.pts} points this month to catch it`} />
        {s && <DinoRow s={s} />}
      </div>
    </button>
  )
}

function DinoRow({ s }) {
  return (
    <div className="flex items-center gap-3">
      <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl text-3xl" style={{ backgroundColor: `${s.color}1f` }}>
        {s.emoji}
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex items-baseline justify-between gap-2">
          <span className="truncate font-extrabold text-slate-900">{s.name}</span>
          <span className="shrink-0 text-xs font-black text-slate-700">{s.prizePrice}</span>
        </div>
        <div className="mt-0.5 flex items-center gap-1.5 text-[12px] font-semibold text-slate-500">
          <span className="h-9 w-9 shrink-0 overflow-hidden rounded-lg bg-white ring-1 ring-slate-200">
            <MovementThumb skill={s.goalSkill} color={s.color} animate={false} className="h-full w-full" />
          </span>
          <span className="min-w-0 truncate">
            {s.redeemed ? 'Prize redeemed ✅' : s.reached ? 'Goal done! Ask Mum or Dad 🎉' : `Goal: master the ${s.goalSkill.name}`}
          </span>
        </div>
      </div>
    </div>
  )
}

function Row({ p, icon, sub }) {
  return (
    <div className="flex items-center gap-3">
      <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl" style={{ backgroundColor: `${p.color}1f` }}>
        {icon}
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex items-baseline justify-between gap-2">
          <span className="truncate font-extrabold text-slate-900">{p.name}</span>
          <span className="shrink-0 text-xs font-bold tabular-nums text-slate-500">
            {p.pts} / {p.goal}
          </span>
        </div>
        <div className="mt-1 h-2 overflow-hidden rounded-full bg-slate-100">
          <div className="h-full rounded-full transition-[width] duration-700" style={{ width: `${Math.min(1, p.pts / p.goal) * 100}%`, backgroundColor: p.color }} />
        </div>
        <div className="mt-0.5 truncate text-[11px] font-semibold text-slate-500">{p.reached ? (p.redeemed ? 'Redeemed ✅' : 'Reached! Ask Mum or Dad 🎉') : sub}</div>
      </div>
    </div>
  )
}
