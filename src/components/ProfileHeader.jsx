import { Flame, Trophy } from 'lucide-react'
import { useProgress } from '../state/progress-context'
import { currentBelt, currentPhase, overallStats, practicedToday, streak } from '../lib/progress'

export default function ProfileHeader() {
  const { state } = useProgress()
  const belt = currentBelt(state)
  const phase = currentPhase(state)
  const stats = overallStats(state)
  const days = streak(state)
  const today = practicedToday(state)
  const pct = Math.round((stats.counts.mastered / stats.total) * 100)

  return (
    <header className="relative overflow-hidden bg-gradient-to-br from-indigo-600 via-indigo-600 to-violet-600 text-white">
      <div className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full bg-white/10 blur-2xl" />
      <div className="relative mx-auto max-w-5xl px-4 pb-5 pt-[max(env(safe-area-inset-top),1rem)] short:pb-3 md:px-8 md:pb-8 md:pt-[max(env(safe-area-inset-top),2rem)] short:md:pb-4 short:md:pt-[max(env(safe-area-inset-top),1rem)]">
        <div className="md:flex md:items-end md:gap-8">
          <div className="flex flex-1 items-center gap-3 md:gap-4">
            <div className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-white/15 text-3xl ring-2 ring-white/30 md:h-20 md:w-20 md:text-5xl">🤸</div>
            <div className="min-w-0 flex-1">
              <h1 className="truncate text-2xl font-black leading-tight md:text-3xl">{state.profile.name}</h1>
              <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm">
                <span
                  className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-extrabold text-slate-900 shadow-sm"
                  style={{ backgroundColor: belt.color }}
                >
                  <Trophy size={12} /> {belt.name}
                </span>
                <span className="text-white/85">Age {state.profile.age}</span>
                <span className="hidden text-white/50 sm:inline">•</span>
                <span className="w-full truncate text-white/85 sm:w-auto">
                  Phase {phase.order}: {phase.title}
                </span>
              </div>
            </div>
            <div
              className={`flex shrink-0 flex-col items-center rounded-2xl px-3.5 py-2 ${today ? 'bg-orange-400 shadow-lg shadow-orange-900/20' : 'bg-white/15'}`}
              title={today ? 'Practised today!' : 'Practise today to keep your streak'}
            >
              <Flame size={22} className={today ? 'fill-white text-white' : 'text-orange-200'} />
              <span className="text-xl font-black leading-none tabular-nums">{days}</span>
              <span className="text-[10px] font-bold uppercase tracking-wide text-white/85">day{days === 1 ? '' : 's'}</span>
            </div>
          </div>

          <div className="mt-4 md:mt-0 md:w-96">
            <div className="mb-1.5 flex justify-between text-xs font-semibold text-white/85">
              <span>
                {stats.counts.mastered} of {stats.total} skills mastered
              </span>
              <span className="tabular-nums">{pct}%</span>
            </div>
            <div className="h-2.5 overflow-hidden rounded-full bg-white/20">
              <div className="h-full rounded-full bg-amber-300 transition-all" style={{ width: `${Math.max(pct, 2)}%` }} />
            </div>
            <div className="mt-2.5 grid grid-cols-3 gap-2 text-center md:mt-3 short:hidden">
              <Stat label="Learning" value={stats.counts.learning} />
              <Stat label="Practising" value={stats.counts.practicing} />
              <Stat label="Sessions" value={stats.sessions} />
            </div>
          </div>
        </div>
      </div>
    </header>
  )
}

function Stat({ label, value }) {
  return (
    <div className="rounded-xl bg-white/10 py-1.5 ring-1 ring-white/10 md:py-2">
      <div className="text-lg font-black leading-none tabular-nums">{value}</div>
      <div className="mt-1 text-[11px] font-semibold text-white/80">{label}</div>
    </div>
  )
}
