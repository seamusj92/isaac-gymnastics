import { useEffect, useRef, useState } from 'react'
import { X } from 'lucide-react'
import { useProgress } from '../state/progress-context'
import { SERPENT_MONTHS, allPrizes, monthFraction, monthLabel } from '../lib/serpent'
import { useTrailTheme } from '../theme/trail'
import SerpentTrail from '../components/SerpentTrail'
import { LizardIcon } from '../components/Creatures'
import MovementThumb from '../components/MovementThumb'

// The Serpent Trail screen: Dec 2026 – Dec 2027. This month's lizard and this season's
// dinosaur on the left (pinned on wide screens), the winding snake on the right.
export default function SerpentScreen({ onOpenSkill }) {
  const { state } = useProgress()
  const theme = useTrailTheme()
  const preview = !!state.settings.previewFutureMonths
  const prizes = allPrizes(state.rewards, undefined, state.skills)
  const { current, season } = prizes
  const [selectedId, setSelectedId] = useState(current.id)
  const trailRef = useRef(null)
  const selected = [...prizes.months, ...prizes.seasons].find((p) => p.id === selectedId) || current

  // Open with this month in view.
  useEffect(() => {
    if (current.index < 2) return
    // Wait until the tab switch's scroll-to-top and the layout have settled.
    const id = setTimeout(() => {
      const el = trailRef.current
      if (!el) return
      const box = el.getBoundingClientRect()
      const y = window.scrollY + box.top + box.height * ((current.index + 0.5) / SERPENT_MONTHS.length) - window.innerHeight / 2
      window.scrollTo({ top: Math.max(0, y), behavior: 'smooth' })
    }, 250)
    return () => clearTimeout(id)
  }, [current.index])

  return (
    <div className="mx-auto grid max-w-2xl grid-cols-1 gap-5 lg:max-w-5xl lg:grid-cols-[20rem_minmax(0,1fr)] lg:items-start lg:gap-8">
      <div className="space-y-4 lg:sticky lg:top-6">
        <header className="px-1">
          <div className="eyebrow">December 2026 – December 2027</div>
          <h2 className="mt-1 text-2xl font-black tracking-tight text-slate-900">{theme.serpent.name}</h2>
          <p className="mt-1 text-sm leading-relaxed text-slate-500">Catch a new lizard each month with points. Master the season’s movement goal to win its dinosaur prize. Treats never use points up.</p>
        </header>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-1">
          <PrizeCard prize={current} label="This month’s lizard" onOpenSkill={onOpenSkill} />
          {season && <PrizeCard prize={season} label={season.finale ? 'Grand finale dinosaur' : 'This season’s dinosaur'} onOpenSkill={onOpenSkill} />}
        </div>
        {/* A tapped month or dinosaur: a sheet above the tab bar on phones, inline on wide screens. */}
        {selected.id !== current.id && selected.id !== season?.id && (
          <div className="fixed inset-x-3 bottom-[calc(env(safe-area-inset-bottom)+4.5rem)] z-20 mx-auto max-w-md md:bottom-24 lg:static lg:mx-0 lg:max-w-none">
            <div className="relative rounded-3xl shadow-2xl shadow-slate-900/25 lg:shadow-none">
              <PrizeCard prize={selected} label={selected.type === 'dino' ? 'Dinosaur' : 'Lizard'} preview={preview} onOpenSkill={onOpenSkill} />
              <button onClick={() => setSelectedId(current.id)} className="absolute right-2 top-2 grid h-10 w-10 place-items-center rounded-full bg-white/90 text-slate-500 shadow ring-1 ring-black/5" aria-label="Close">
                <X size={18} />
              </button>
            </div>
          </div>
        )}
      </div>

      <div ref={trailRef} className="surface mx-auto w-full max-w-xl rounded-3xl p-1.5 sm:p-3">
        <SerpentTrail onOpenSkill={onOpenSkill} skills={state.skills} prizes={prizes} frac={monthFraction()} theme={theme} preview={preview} selectedId={selectedId} onSelect={setSelectedId} />
      </div>
    </div>
  )
}

function PrizeCard({ prize: p, label, preview = true, onOpenSkill }) {
  const fog = !p.open && !preview
  const isDino = p.type === 'dino'
  const months = isDino ? p.months.map((k) => monthLabel(k, 'short')).join(' · ') : monthLabel(p.key)
  const move = isDino ? p.goalSkill : p.focusSkill
  const status = fog
    ? 'Still hidden in the fog. It appears when its month arrives!'
    : p.redeemed
      ? `Redeemed on ${new Date(p.redeemed).toLocaleDateString()} ✅`
      : p.reached
        ? isDino
          ? `${p.mastered ? 'Goal mastered' : 'Goal confirmed'}! Ask Mum or Dad for your prize 🎉`
          : 'Reached! Ask Mum or Dad to check it 🎉'
        : isDino
          ? `Master the ${move.name} to unlock it`
          : !p.open
            ? 'Coming soon'
            : p.past
              ? `Ended at ${p.pts} points`
              : `${p.goal - p.pts} points to go`
  return (
    <section className="surface overflow-hidden rounded-3xl">
      <div className="flex items-center gap-3 p-4" style={{ background: fog ? '#0f172a' : `linear-gradient(135deg, ${p.color}22, ${p.color}08)` }}>
        <span className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl bg-white shadow-sm ring-1 ring-black/5" style={fog ? { backgroundColor: '#1e293b' } : undefined}>
          {isDino ? (
            <span className="text-4xl" style={fog ? { filter: 'brightness(0)' } : undefined}>
              {p.emoji}
            </span>
          ) : (
            <LizardIcon color={fog ? '#0b1220' : p.color} size={46} />
          )}
        </span>
        <div className="min-w-0 flex-1">
          <div className={`eyebrow ${fog ? '!text-slate-400' : ''}`}>{label}</div>
          <div className={`text-lg font-black leading-tight ${fog ? 'text-slate-300' : 'text-slate-900'}`}>{fog ? '? ? ?' : p.name}</div>
          <div className={`truncate text-xs font-semibold ${fog ? 'text-slate-400' : 'text-slate-500'}`}>{months}</div>
        </div>
        {isDino && !fog && (
          <span className="shrink-0 rounded-2xl bg-white px-2.5 py-1.5 text-center shadow-sm ring-1 ring-black/5">
            <span className="block text-[10px] font-bold leading-tight text-slate-500">{p.prizeName}</span>
            <span className="block text-sm font-black leading-tight text-slate-900">{p.prizePrice}</span>
          </span>
        )}
      </div>
      <div className="space-y-3 px-4 pb-4 pt-3">
        {!fog && !isDino && (
          <div>
            <div className="mb-1 flex justify-between text-xs font-bold text-slate-500">
              <span>Points this month</span>
              <span className="tabular-nums">
                {p.pts} / {p.goal}
              </span>
            </div>
            <div className="h-3 overflow-hidden rounded-full bg-slate-100">
              <div className="h-full rounded-full transition-[width] duration-700" style={{ width: `${Math.min(1, p.pts / p.goal) * 100}%`, backgroundColor: p.color }} />
            </div>
          </div>
        )}
        {!fog && move && (
          <button onClick={() => onOpenSkill?.(move.id)} className="flex w-full items-center gap-3 rounded-2xl bg-slate-50 p-2 text-left ring-1 ring-slate-200/70 active:scale-[0.99]">
            <span className="h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-white ring-1 ring-slate-200/70">
              <MovementThumb skill={move} color={p.color} className="h-full w-full" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="eyebrow block">{isDino ? 'Movement goal' : 'Movement of the month'}</span>
              <span className="block truncate font-extrabold text-slate-800">{move.name}</span>
              <span className="block truncate text-xs text-slate-500">{(isDino ? p.mastered : false) ? 'Mastered ✅' : 'Tap for cues and body prep'}</span>
            </span>
          </button>
        )}
        <p className="text-sm font-bold" style={{ color: fog ? '#64748b' : p.reached ? '#047857' : '#334155' }}>
          {status}
        </p>
      </div>
    </section>
  )
}
