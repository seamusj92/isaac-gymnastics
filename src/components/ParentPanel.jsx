import { useState } from 'react'
import { Check, KeyRound, Lock, Minus, Plus, RotateCcw, Trash2, X } from 'lucide-react'
import PointsHistory from './PointsHistory'
import { useProgress } from '../state/progress-context'
import { DEFAULT_REWARD_SETTINGS, DEFAULT_TREATS, previousWeekKey, weekKey, weekLabel, weekSummary } from '../lib/rewards'
import { allPrizes, monthLabel } from '../lib/serpent'
import { phases, skillsInPhase } from '../lib/curriculum'
import ParentGate from './ParentGate'

const card = 'rounded-3xl surface p-4 md:p-5'

// Parent zone (behind the PIN): check the week, add or adjust points, redeem treats and
// lizard milestones, edit treats and point rules, see the full history.
export default function ParentPanel({ onClose }) {
  const { state, rewards: act, setToast, updateSettings } = useProgress()
  const r = state.rewards
  const thisWeek = weekKey()
  const lastWeek = previousWeekKey(thisWeek)
  const [changingPin, setChangingPin] = useState(false)

  return (
    <div className="safe-x fixed inset-0 z-50 flex flex-col bg-slate-50">
      <div className="mx-auto flex w-full max-w-5xl shrink-0 items-center gap-3 px-4 pb-2 pt-[max(env(safe-area-inset-top),0.75rem)]">
        <button onClick={onClose} className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-white shadow-sm ring-1 ring-black/5" aria-label="Close and lock">
          <X size={22} />
        </button>
        <h2 className="min-w-0 flex-1 text-lg font-black leading-tight">Parent zone</h2>
        <button onClick={onClose} className="flex min-h-10 items-center gap-1.5 rounded-full bg-slate-900 px-4 text-sm font-bold text-white">
          <Lock size={15} /> Lock
        </button>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
        <div className="mx-auto grid w-full max-w-5xl grid-cols-1 gap-4 px-4 pb-[max(env(safe-area-inset-bottom),1.5rem)] pt-1 md:grid-cols-2 md:items-start">
          <div className="min-w-0 space-y-4">
            <WeekCheck r={r} wk={thisWeek} title="This week" act={act} />
            {!r.confirmedWeeks[lastWeek] && weekSummary(r, lastWeek).total > 0 && <WeekCheck r={r} wk={lastWeek} title="Last week" act={act} />}
            <AddPoints act={act} />
            <Redeem r={r} act={act} wk={thisWeek} skills={state.skills} />
          </div>
          <div className="min-w-0 space-y-4">
            <BigPrize r={r} act={act} skills={state.skills} />
            <EditTreats r={r} act={act} />
            <section className={card}>
              <label className="flex cursor-pointer items-center gap-3">
                <span className="min-w-0 flex-1">
                  <span className="block font-extrabold">Preview future months</span>
                  <span className="block text-xs text-slate-500">Lifts the fog on the Serpent Trail so you can see every lizard and dinosaur ahead. Turn it off before handing back.</span>
                </span>
                <input
                  type="checkbox"
                  checked={!!state.settings.previewFutureMonths}
                  onChange={(e) => updateSettings({ previewFutureMonths: e.target.checked })}
                  className="h-7 w-7 shrink-0 accent-indigo-600"
                />
              </label>
            </section>
            <Rules r={r} act={act} />
            <History r={r} act={act} />
            <section className={card}>
              <h3 className="font-extrabold">Parent PIN</h3>
              <p className="mt-0.5 text-xs text-slate-500">A kid-proof lock for this device. It is saved in the backup file too.</p>
              <button
                onClick={() => setChangingPin(true)}
                className="mt-3 flex min-h-11 w-full items-center justify-center gap-2 rounded-2xl bg-slate-100 font-bold text-slate-700"
              >
                <KeyRound size={17} /> Change PIN
              </button>
            </section>
          </div>
        </div>
      </div>
      {changingPin && (
        <ParentGate
          forceCreate
          onSuccess={() => {
            setChangingPin(false)
            setToast({ kind: 'practice', text: 'New PIN saved 🔒' })
          }}
          onCancel={() => setChangingPin(false)}
        />
      )}
    </div>
  )
}

function WeekCheck({ r, wk, title, act }) {
  const w = weekSummary(r, wk)
  const rows = [
    ['Chores', `${w.choreDays.size} days`, w.chorePts],
    ['Practice', `${w.sessionsScored} of ${r.settings.sessionsPerWeek} days`, w.sessionPts],
    ['Weekly bonus', w.bonusEarned ? 'earned' : 'not yet', w.bonusPts],
    ['Parent adjustments', '', w.adjustPts],
  ]
  return (
    <section className={card}>
      <div className="flex items-start justify-between gap-2">
        <div>
          <h3 className="font-extrabold">{title}</h3>
          <p className="text-xs text-slate-500">{weekLabel(wk)}</p>
        </div>
        <div className="text-right">
          <div className="text-3xl font-black tabular-nums leading-none">{w.total}</div>
          <div className="text-[11px] font-bold text-slate-400">points</div>
        </div>
      </div>
      <table className="mt-3 w-full text-sm">
        <tbody>
          {rows.map(([k, note, pts]) => (
            <tr key={k} className="border-t border-slate-100">
              <td className="py-1.5 font-semibold">{k}</td>
              <td className="py-1.5 text-xs text-slate-500">{note}</td>
              <td className="py-1.5 text-right font-bold tabular-nums">{pts > 0 ? `+${pts}` : pts}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {w.confirmed ? (
        <p className="mt-3 flex items-center gap-1.5 text-sm font-bold text-emerald-700">
          <Check size={16} /> Checked on {new Date(w.confirmed.at).toLocaleDateString()} at {w.confirmed.total} pts
        </p>
      ) : null}
      <button
        onClick={() => act.confirmWeek(wk)}
        className="mt-3 flex min-h-11 w-full items-center justify-center gap-2 rounded-2xl bg-emerald-600 font-bold text-white active:scale-[0.98]"
      >
        <Check size={17} /> {w.confirmed ? 'Confirm again' : 'Confirm this score'}
      </button>
    </section>
  )
}

const ADD_REASONS = ['Extra helpful', 'Great effort', 'Kindness', 'Tried something new', 'Bonus from a parent']
const TAKE_REASONS = ['Chores not really done', 'Unsafe play', 'Correction', 'Points taken off']

// Add or take off points: amount, a preset reason, and an optional custom note.
function AddPoints({ act }) {
  const [mode, setMode] = useState('add') // add | take
  const [amount, setAmount] = useState(10)
  const [reason, setReason] = useState(ADD_REASONS[0])
  const [note, setNote] = useState('')
  const reasons = mode === 'add' ? ADD_REASONS : TAKE_REASONS
  const n = Math.abs(Math.round(Number(amount))) || 0
  const switchMode = (m) => {
    setMode(m)
    setReason((m === 'add' ? ADD_REASONS : TAKE_REASONS)[0])
  }
  const save = () => {
    if (!n) return
    act.adjustPoints(mode === 'add' ? n : -n, reason, note.trim() || null)
    setNote('')
  }
  return (
    <section className={card}>
      <h3 className="font-extrabold">Add or take off points</h3>
      <p className="mt-0.5 text-xs text-slate-500">Counts toward this week and this month’s lizard. Saved in the Points History with your reason.</p>
      <div className="mt-3 grid grid-cols-2 gap-1 rounded-2xl bg-slate-100 p-1">
        {[
          ['add', 'Add points'],
          ['take', 'Take off'],
        ].map(([id, label]) => (
          <button
            key={id}
            onClick={() => switchMode(id)}
            className={`min-h-10 rounded-xl text-sm font-extrabold ${mode === id ? (id === 'add' ? 'bg-emerald-600 text-white' : 'bg-rose-600 text-white') : 'text-slate-600'}`}
          >
            {label}
          </button>
        ))}
      </div>
      <div className="mt-2 flex flex-wrap items-center gap-1.5">
        {[5, 10, 25].map((v) => (
          <button
            key={v}
            onClick={() => setAmount(v)}
            className={`min-h-10 rounded-full px-3.5 text-sm font-extrabold ring-1 ${n === v ? 'bg-slate-900 text-white ring-slate-900' : 'bg-white text-slate-700 ring-slate-200'}`}
          >
            {mode === 'add' ? '+' : '−'}
            {v}
          </button>
        ))}
        <input
          type="number"
          inputMode="numeric"
          min={1}
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          className="min-h-10 w-20 rounded-xl border border-slate-200 px-3 text-base font-bold"
          aria-label="Points"
        />
      </div>
      <div className="mt-2 flex flex-wrap gap-1.5">
        {reasons.map((r) => (
          <button
            key={r}
            onClick={() => setReason(r)}
            className={`min-h-9 rounded-full px-3 text-xs font-bold ring-1 ${reason === r ? (mode === 'add' ? 'bg-emerald-50 text-emerald-800 ring-emerald-400' : 'bg-rose-50 text-rose-800 ring-rose-400') : 'bg-white text-slate-600 ring-slate-200'}`}
          >
            {r}
          </button>
        ))}
      </div>
      <input
        value={note}
        onChange={(e) => setNote(e.target.value)}
        placeholder="Add a note (optional), e.g. Helped carry the shopping"
        maxLength={80}
        className="mt-2 min-h-11 w-full rounded-xl border border-slate-200 px-3 text-base"
      />
      <button
        onClick={save}
        disabled={!n}
        className={`mt-2 flex min-h-11 w-full items-center justify-center gap-2 rounded-2xl font-bold text-white active:scale-[0.98] disabled:opacity-40 ${mode === 'add' ? 'bg-emerald-600' : 'bg-rose-600'}`}
      >
        {mode === 'add' ? <Plus size={17} /> : <Minus size={17} />} {mode === 'add' ? `Add ${n} points` : `Take off ${n} points`}
      </button>
    </section>
  )
}

function Redeem({ r, act, wk, skills }) {
  const w = weekSummary(r, wk)
  const { months, seasons } = allPrizes(r, undefined, skills)
  const lizards = [...months, ...seasons].filter((l) => l.reached)
  const treats = [...r.treats].sort((a, b) => a.cost - b.cost)
  return (
    <section className={card}>
      <h3 className="font-extrabold">Redeem rewards</h3>
      <p className="mt-0.5 text-xs text-slate-500">Treats don’t take points away, so monthly lizards and season dinosaurs aren’t slowed down.</p>
      <h4 className="mt-3 text-xs font-extrabold uppercase tracking-wide text-slate-400">This week’s treat</h4>
      {w.treatRedeemed ? (
        <p className="mt-1 text-sm font-bold text-pink-700">{w.treatRedeemed.reason} ✅</p>
      ) : (
        <div className="mt-1.5 space-y-1.5">
          {treats.map((t) => {
            const ok = w.total >= t.cost
            return (
              <button
                key={t.id}
                disabled={!ok}
                onClick={() => act.redeemTreat(t, wk)}
                className="flex min-h-11 w-full items-center gap-2 rounded-2xl bg-pink-50 px-3 text-left text-sm font-bold text-pink-800 ring-1 ring-pink-200 disabled:bg-slate-50 disabled:text-slate-400 disabled:ring-slate-200"
              >
                <span className="text-xl">{t.emoji}</span>
                <span className="min-w-0 flex-1 truncate">
                  {t.name} {t.price && <span className="font-semibold opacity-70">{t.price}</span>}
                </span>
                <span className="shrink-0">{ok ? 'Mark enjoyed' : `${t.cost - w.total} to go`}</span>
              </button>
            )
          })}
        </div>
      )}
      <h4 className="mt-4 text-xs font-extrabold uppercase tracking-wide text-slate-400">Serpent Trail prizes</h4>
      {lizards.length === 0 ? (
        <p className="mt-1 text-sm text-slate-500">No lizard or dinosaur reached yet.</p>
      ) : (
        <div className="mt-1.5 space-y-1.5">
          {lizards.map((l) => (
            <button
              key={l.id}
              disabled={!!l.redeemed}
              onClick={() => window.confirm(`Mark the ${l.name} as redeemed?`) && act.redeemLizard(l.id)}
              className="flex min-h-11 w-full items-center gap-2 rounded-2xl bg-emerald-50 px-3 text-left text-sm font-bold text-emerald-800 ring-1 ring-emerald-200 disabled:opacity-60"
            >
              <span className="text-xl">{l.emoji}</span>
              <span className="min-w-0 flex-1">
                {l.name}
                <span className="block text-[11px] font-semibold opacity-70">{l.type === 'dino' ? `${l.prizeName} ${l.prizePrice} · ${l.goalSkill.name}` : monthLabel(l.key)}</span>
              </span>
              <span>{l.redeemed ? `Redeemed ${new Date(l.redeemed).toLocaleDateString()}` : 'Mark redeemed'}</span>
            </button>
          ))}
        </div>
      )}
    </section>
  )
}

// The bigger prize: one per season, earned by mastering that season's movement goal
// (or a parent confirming it here). Name and price label are shared by all seasons.
function BigPrize({ r, act, skills }) {
  const { seasons } = allPrizes(r, undefined, skills)
  return (
    <section className={card}>
      <h3 className="font-extrabold">Season dinosaur prize</h3>
      <p className="mt-0.5 text-xs text-slate-500">The bigger reward. Isaac earns it by mastering the season’s movement goal, or when you confirm the goal was met. No points needed.</p>
      <div className="mt-3 grid grid-cols-2 gap-2 text-[11px] font-bold text-slate-500">
        <label>
          Prize
          <input value={r.settings.bigPrizeName} onChange={(e) => act.setRewardSettings({ bigPrizeName: e.target.value })} maxLength={30} className="mt-0.5 min-h-10 w-full rounded-xl border border-slate-200 px-3 text-base font-semibold text-slate-800" />
        </label>
        <label>
          Price label
          <input value={r.settings.bigPrizePrice} onChange={(e) => act.setRewardSettings({ bigPrizePrice: e.target.value })} maxLength={14} className="mt-0.5 min-h-10 w-full rounded-xl border border-slate-200 px-3 text-base font-semibold text-slate-800" />
        </label>
      </div>
      <ul className="mt-3 space-y-2">
        {seasons.map((s) => (
          <li key={s.id} className="rounded-2xl bg-slate-50 p-2.5 ring-1 ring-slate-200/70">
            <div className="flex items-center gap-2">
              <span className="text-2xl">{s.emoji}</span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-extrabold">{s.name}</span>
                <span className="block text-[11px] font-semibold text-slate-500">{s.months.map((k) => monthLabel(k, 'short')).join(' · ')}</span>
              </span>
              <span className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-extrabold ${s.redeemed ? 'bg-slate-200 text-slate-600' : s.reached ? 'bg-emerald-100 text-emerald-700' : 'bg-white text-slate-500 ring-1 ring-slate-200'}`}>
                {s.redeemed ? 'Redeemed' : s.mastered ? 'Mastered' : s.confirmed ? 'Confirmed' : 'Not yet'}
              </span>
            </div>
            <label className="mt-2 block text-[11px] font-bold text-slate-500">
              Movement goal
              <select
                value={s.goalSkill.id}
                onChange={(e) => act.setSeasonGoal(s.seasonId, e.target.value)}
                className="mt-0.5 min-h-10 w-full rounded-xl border border-slate-200 bg-white px-2 text-base font-semibold text-slate-800"
              >
                {phases.map((p) => (
                  <optgroup key={p.id} label={`Phase ${p.order}: ${p.title}`}>
                    {skillsInPhase(p.id).map((k) => (
                      <option key={k.id} value={k.id}>
                        {k.name}
                      </option>
                    ))}
                  </optgroup>
                ))}
              </select>
            </label>
            {!s.mastered && (
              <button
                onClick={() => act.confirmSeasonGoal(s.seasonId, !s.confirmed)}
                className={`mt-2 flex min-h-10 w-full items-center justify-center gap-1.5 rounded-xl text-sm font-bold ${s.confirmed ? 'bg-white text-slate-600 ring-1 ring-slate-200' : 'bg-emerald-600 text-white'}`}
              >
                <Check size={15} /> {s.confirmed ? 'Undo goal confirmation' : 'Confirm goal met'}
              </button>
            )}
          </li>
        ))}
      </ul>
    </section>
  )
}

function EditTreats({ r, act }) {
  const update = (id, patch) => act.setTreats(r.treats.map((t) => (t.id === id ? { ...t, ...patch } : t)))
  return (
    <section className={card}>
      <h3 className="font-extrabold">Weekly treats</h3>
      <p className="mt-0.5 text-xs text-slate-500">Points needed in one week. Price is just a label for you.</p>
      <div className="mt-3 space-y-2">
        {r.treats.map((t) => (
          <div key={t.id} className="grid grid-cols-[3rem_minmax(0,1fr)_2.5rem] gap-1.5 rounded-2xl bg-slate-50 p-2 ring-1 ring-slate-200/70">
            <input value={t.emoji} onChange={(e) => update(t.id, { emoji: e.target.value })} maxLength={4} aria-label="Emoji" className="min-h-11 rounded-xl border border-slate-200 bg-white text-center text-xl" />
            <input value={t.name} onChange={(e) => update(t.id, { name: e.target.value })} maxLength={30} aria-label="Treat name" className="min-h-11 min-w-0 rounded-xl border border-slate-200 bg-white px-3 text-base font-bold" />
            <button onClick={() => act.setTreats(r.treats.filter((x) => x.id !== t.id))} disabled={r.treats.length <= 1} aria-label={`Remove ${t.name}`} className="grid min-h-11 place-items-center rounded-xl text-slate-400 disabled:opacity-30">
              <Trash2 size={17} />
            </button>
            <label className="col-span-3 grid grid-cols-2 gap-1.5 text-[11px] font-bold text-slate-500">
              <span>
                Price label
                <input value={t.price || ''} onChange={(e) => update(t.id, { price: e.target.value })} maxLength={10} placeholder="$1.00" className="mt-0.5 min-h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-base font-semibold text-slate-800" />
              </span>
              <span>
                Points this week
                <input
                  type="number"
                  inputMode="numeric"
                  min={1}
                  value={t.cost}
                  onChange={(e) => update(t.id, { cost: Math.max(1, Math.round(Number(e.target.value) || 1)) })}
                  className="mt-0.5 min-h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-base font-semibold text-slate-800"
                />
              </span>
            </label>
          </div>
        ))}
      </div>
      <div className="mt-2 grid grid-cols-2 gap-2">
        <button
          onClick={() => act.setTreats([...r.treats, { id: `t-${Date.now().toString(36)}`, name: 'New treat', emoji: '🎁', price: '', cost: 100 }])}
          disabled={r.treats.length >= 6}
          className="flex min-h-11 items-center justify-center gap-1.5 rounded-2xl bg-slate-100 text-sm font-bold text-slate-700 disabled:opacity-40"
        >
          <Plus size={16} /> Add treat
        </button>
        <button
          onClick={() => window.confirm('Put the treats back to Soft serve and Frozen drink?') && act.setTreats(DEFAULT_TREATS.map((t) => ({ ...t })))}
          className="flex min-h-11 items-center justify-center gap-1.5 rounded-2xl bg-slate-100 text-sm font-bold text-slate-700"
        >
          <RotateCcw size={16} /> Defaults
        </button>
      </div>
    </section>
  )
}

const RULES = [
  ['choreDailyPts', 'Chores, per day'],
  ['sessionPts', 'Practice session'],
  ['sessionsPerWeek', 'Scored sessions a week'],
  ['weeklyBonusPts', 'Weekly bonus (0 = off)'],
  ['bonusChoreDays', 'Chore days for bonus'],
  ['smallLizard', 'Monthly lizard (pts in a month)'],
]

function Rules({ r, act }) {
  return (
    <section className={card}>
      <h3 className="font-extrabold">Point rules</h3>
      <div className="mt-3 grid grid-cols-2 gap-2">
        {RULES.map(([key, label]) => (
          <label key={key} className="text-[11px] font-bold text-slate-500">
            {label}
            <input
              type="number"
              inputMode="numeric"
              min={0}
              value={r.settings[key]}
              onChange={(e) => act.setRewardSettings({ [key]: Math.max(0, Math.round(Number(e.target.value) || 0)) })}
              className="mt-0.5 min-h-10 w-full rounded-xl border border-slate-200 px-3 text-base font-semibold text-slate-800"
            />
          </label>
        ))}
      </div>
      <button
        onClick={() => act.setRewardSettings({ ...DEFAULT_REWARD_SETTINGS })}
        className="mt-2 flex min-h-10 w-full items-center justify-center gap-1.5 rounded-2xl bg-slate-100 text-sm font-bold text-slate-700"
      >
        <RotateCcw size={15} /> Default rules
      </button>
    </section>
  )
}

function History({ r, act }) {
  return (
    <section className={card}>
      <h3 className="font-extrabold">Points History</h3>
      <p className="mb-2 mt-0.5 text-xs text-slate-500">Every point added or taken off, and why. Undo keeps the entry here but stops it counting.</p>
      <PointsHistory r={r} onVoid={(id) => act.voidEntry(id)} />
    </section>
  )
}
