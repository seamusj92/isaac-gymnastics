import { useState } from 'react'
import { Brush, Check, Lock, Sparkles, Timer } from 'lucide-react'
import { useProgress } from '../state/progress-context'
import { todayKey } from '../lib/storage'
import { KIND_META, choreDoneToday, pointsHistory, weekDays, weekLabel, weekSummary } from '../lib/rewards'
import { Delta } from '../components/PointsHistory'
import SerpentMini from '../components/SerpentMini'

const DAY = ['M', 'T', 'W', 'T', 'F', 'S', 'S']

// Isaac's points: this week, Weekly Treats and the long-term Lizard Quest.
export default function RewardsScreen({ onOpenParent, onOpenSerpent }) {
  const { state, rewards: act } = useProgress()
  const r = state.rewards
  const w = weekSummary(r)
  const s = r.settings
  const today = todayKey()
  const choreDone = choreDoneToday(r)

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 md:items-start">
      <div className="min-w-0 space-y-4">
        {/* This week */}
        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-amber-400 to-orange-500 p-5 text-white shadow-lg shadow-orange-900/10">
          <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-white/10" />
          <div className="relative flex items-end justify-between gap-3">
            <div>
              <div className="text-xs font-bold uppercase tracking-widest text-white/85">This week · {weekLabel(w.week)}</div>
              <div className="mt-1 flex items-baseline gap-2">
                <span className="text-5xl font-black tabular-nums leading-none">{w.total}</span>
                <span className="text-lg font-extrabold text-white/90">points</span>
              </div>
            </div>
            {w.confirmed && (
              <span className="flex items-center gap-1 rounded-full bg-white/25 px-2.5 py-1 text-xs font-extrabold">
                <Check size={14} /> Checked
              </span>
            )}
          </div>
          <div className="relative mt-4 grid grid-cols-7 gap-1.5">
            {weekDays(w.week).map((d, i) => (
              <div key={d} className={`rounded-xl py-1.5 text-center ${d === today ? 'bg-white text-orange-600' : 'bg-white/15'}`}>
                <div className="text-[11px] font-black">{DAY[i]}</div>
                <div className="mt-1 flex justify-center gap-0.5">
                  <span className={`h-2 w-2 rounded-full ${w.choreDays.has(d) ? 'bg-sky-500' : d === today ? 'bg-orange-200' : 'bg-white/30'}`} />
                  <span className={`h-2 w-2 rounded-full ${w.sessionDays.has(d) ? 'bg-emerald-500' : d === today ? 'bg-orange-200' : 'bg-white/30'}`} />
                </div>
              </div>
            ))}
          </div>
          <div className="relative mt-2 flex gap-3 text-[11px] font-bold text-white/90">
            <span className="flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-sky-500" /> Chores
            </span>
            <span className="flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-emerald-500" /> Practice
            </span>
          </div>
        </section>

        {/* Earn */}
        <section className="grid grid-cols-1 gap-2 sm:grid-cols-2 md:grid-cols-1 lg:grid-cols-2">
          <button
            onClick={act.earnChore}
            disabled={choreDone}
            className={`flex min-h-16 items-center gap-3 rounded-2xl px-4 text-left shadow-sm ring-1 active:scale-[0.98] ${choreDone ? 'bg-sky-50 ring-sky-200' : 'bg-white ring-slate-200/80'}`}
          >
            <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${choreDone ? 'bg-sky-500 text-white' : 'bg-sky-100 text-sky-600'}`}>
              {choreDone ? <Check size={22} /> : <Brush size={20} />}
            </span>
            <span className="min-w-0">
              <span className="block font-extrabold leading-tight">{choreDone ? 'Chores done today!' : 'I did my chores'}</span>
              <span className="block text-xs font-semibold text-slate-500">{choreDone ? 'Come back tomorrow' : `+${s.choreDailyPts} points, once a day`}</span>
            </span>
          </button>
          <div className="flex min-h-16 items-center gap-3 rounded-2xl surface px-4">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-emerald-100 text-emerald-600">
              <Timer size={20} />
            </span>
            <span className="min-w-0">
              <span className="block font-extrabold leading-tight">
                Practice points {Math.min(w.sessionsScored, s.sessionsPerWeek)}/{s.sessionsPerWeek}
              </span>
              <span className="block text-xs font-semibold text-slate-500">+{s.sessionPts} for your first timed session each day</span>
            </span>
          </div>
        </section>

        {/* Weekly bonus */}
        {s.weeklyBonusPts > 0 && (
          <section className="rounded-3xl surface p-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="flex items-center gap-1.5 font-extrabold">
                <Sparkles size={18} className="text-amber-500" /> Weekly bonus +{s.weeklyBonusPts}
              </h3>
              {w.bonusEarned && <span className="rounded-full bg-amber-100 px-2.5 py-1 text-xs font-extrabold text-amber-800">Earned! 🎉</span>}
            </div>
            <p className="mt-0.5 text-xs text-slate-500">
              Do chores on {s.bonusChoreDays} days and practise on {s.sessionsPerWeek} days this week.
            </p>
            <div className="mt-3 space-y-2">
              <Bar label="Chore days" value={w.choreDays.size} goal={s.bonusChoreDays} color="#0ea5e9" />
              <Bar label="Practice days" value={w.sessionsScored} goal={s.sessionsPerWeek} color="#10b981" />
            </div>
          </section>
        )}
      </div>

      <div className="min-w-0 space-y-4">
        <WeeklyTreats r={r} w={w} />
        <SerpentMini onOpen={onOpenSerpent} />
        <RecentPoints r={r} />
        <button
          onClick={onOpenParent}
          className="flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl surface font-bold text-slate-600"
        >
          <Lock size={16} /> Parent zone
        </button>
      </div>
    </div>
  )
}

function Bar({ label, value, goal, color }) {
  const pct = Math.min(1, value / Math.max(1, goal))
  return (
    <div>
      <div className="flex justify-between text-xs font-bold text-slate-600">
        <span>{label}</span>
        <span className="tabular-nums">
          {Math.min(value, goal)}/{goal}
        </span>
      </div>
      <div className="mt-1 h-2.5 overflow-hidden rounded-full bg-slate-100">
        <div className="h-full rounded-full transition-[width] duration-500" style={{ width: `${pct * 100}%`, backgroundColor: color }} />
      </div>
    </div>
  )
}

export function WeeklyTreats({ r, w }) {
  const treats = [...r.treats].sort((a, b) => a.cost - b.cost)
  return (
    <section className="rounded-3xl surface p-4">
      <h3 className="font-extrabold">Weekly Treats</h3>
      <p className="mt-0.5 text-xs text-slate-500">
        {w.treatRedeemed ? `${w.treatRedeemed.reason} this week. New week, new treat on Monday!` : 'Reach a treat with this week’s points. One treat a week.'}
      </p>
      <ul className="mt-3 space-y-2.5">
        {treats.map((t) => {
          const left = Math.max(0, t.cost - w.total)
          const ready = left === 0
          return (
            <li key={t.id} className={`rounded-2xl p-3 ring-1 ${ready ? 'bg-pink-50 ring-pink-200' : 'bg-slate-50 ring-slate-200/70'}`}>
              <div className="flex items-center gap-3">
                <span className="text-3xl leading-none">{t.emoji}</span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate font-extrabold">
                      {t.name}
                      {t.price && <span className="ml-1.5 text-xs font-bold text-slate-400">{t.price}</span>}
                    </span>
                    <span className="shrink-0 text-xs font-bold tabular-nums text-slate-500">{t.cost} pts</span>
                  </div>
                  <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-white ring-1 ring-black/5">
                    <div className="h-full rounded-full bg-pink-500 transition-[width] duration-500" style={{ width: `${Math.min(1, w.total / t.cost) * 100}%` }} />
                  </div>
                  <div className="mt-1 text-xs font-bold text-pink-700">{ready ? (w.treatRedeemed ? 'Unlocked' : 'Unlocked! Ask Mum or Dad 🎉') : `${left} points to go`}</div>
                </div>
              </div>
            </li>
          )
        })}
      </ul>
    </section>
  )
}

// Isaac's view of the Points History: his latest point changes, friendliest first words.
function RecentPoints({ r }) {
  const [more, setMore] = useState(false)
  const list = pointsHistory(r).filter((e) => e.delta !== 0 && !e.voidedAt)
  if (!list.length) return null
  const shown = list.slice(0, more ? 25 : 6)
  const day = (iso) => {
    const k = todayKey(new Date(iso))
    const t = new Date()
    if (k === todayKey(t)) return 'Today'
    t.setDate(t.getDate() - 1)
    if (k === todayKey(t)) return 'Yesterday'
    return new Date(iso).toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' })
  }
  return (
    <section className="surface rounded-3xl p-4">
      <h3 className="font-extrabold">My recent points</h3>
      <p className="mb-2 text-xs text-slate-500">Green is points you won. Red is points taken off.</p>
      <ul className="space-y-1">
        {shown.map((e) => (
          <li key={e.id} className="flex items-center gap-2.5 rounded-xl px-1 py-1.5">
            <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: KIND_META[e.kind]?.color }} />
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-bold text-slate-800">{e.reason}</span>
              <span className="block truncate text-[11px] font-semibold text-slate-400">
                {day(e.timestamp)}
                {e.note ? ` · ${e.note}` : ''}
              </span>
            </span>
            <Delta e={e} />
          </li>
        ))}
      </ul>
      {list.length > 6 && (
        <button onClick={() => setMore((m) => !m)} className="mt-1 min-h-10 text-sm font-bold text-indigo-600">
          {more ? 'Show less' : 'Show more'}
        </button>
      )}
    </section>
  )
}
