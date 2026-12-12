import { useRef, useState } from 'react'
import { Download, Lock, RotateCcw, Upload } from 'lucide-react'
import { useProgress } from '../state/progress-context'
import { exportState, parseImportFile } from '../lib/storage'
import { skillById } from '../lib/curriculum'
import MuscleMapCard from '../components/MuscleMapCard'
import InstallCard from '../components/InstallPrompt'
import { blockById } from '../lib/routine'

function sessionLabel(s) {
  if (s.type === 'trampoline') return `Trampoline: ${s.title || 'workout'}`
  if (s.type === 'stretch') return s.title || 'Stretch'
  if (s.type === 'custom') return `⭐ ${s.title || 'My routine'}`
  if (s.type === 'block') return (s.blockIds || []).map((id) => blockById[id]?.title || id).join(', ')
  if (s.type === 'prep') return `Body prep: ${(s.skillIds || []).map((id) => skillById[id]?.name || id).join(', ')}`
  return (s.skillIds || []).map((id) => skillById[id]?.name || id).join(', ')
}

export default function MeScreen({ onOpenMap, onOpenParent, askParent }) {
  const { state, updateProfile, replaceState, resetAll, setToast } = useProgress()
  const fileRef = useRef(null)
  const [error, setError] = useState(null)
  const recent = [...state.sessions].reverse().slice(0, 10)

  async function onImport(e) {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    try {
      const next = await parseImportFile(file)
      if (!window.confirm('Replace current progress with this backup?')) return
      replaceState(next)
      setError(null)
      setToast({ kind: 'practice', text: 'Backup restored ✅' })
    } catch (err) {
      setError(err.message || 'Could not read that file.')
    }
  }

  function onReset() {
    askParent({
      title: 'Reset everything?',
      reason: 'This wipes skills, sessions, points and treats. Export a backup first if you want to keep them.',
      then: () => {
        if (!window.confirm('Reset ALL progress back to a fresh start?')) return
        resetAll()
        setToast({ kind: 'practice', text: 'Progress reset.' })
      },
    })
  }

  const card = 'rounded-3xl surface p-5'

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 md:items-start">
      <section className={card}>
        <h3 className="mb-3 font-extrabold">Profile</h3>
        <div className="grid grid-cols-3 gap-2">
          <label className="col-span-2 text-xs font-semibold text-slate-500">
            Name
            <input
              value={state.profile.name}
              onChange={(e) => updateProfile({ name: e.target.value })}
              className="mt-1 min-h-12 w-full rounded-xl border border-slate-200 px-3 py-2 text-base text-slate-800"
            />
          </label>
          <label className="text-xs font-semibold text-slate-500">
            Age
            <input
              type="number"
              inputMode="numeric"
              min={5}
              max={14}
              value={state.profile.age}
              onChange={(e) => updateProfile({ age: Number(e.target.value) || state.profile.age })}
              className="mt-1 min-h-12 w-full rounded-xl border border-slate-200 px-3 py-2 text-base text-slate-800"
            />
          </label>
        </div>
        <p className="mt-2 text-xs text-slate-400">Started {state.profile.startDate}</p>
      </section>

      <section className={`${card} md:row-span-3`}>
        <h3 className="mb-2 font-extrabold">Recent practice</h3>
        {recent.length === 0 ? (
          <p className="text-sm text-slate-500">Nothing logged yet. Finish a guided block or tap “I practised this today” on a skill.</p>
        ) : (
          <ul className="divide-y divide-slate-100 text-sm">
            {recent.map((s) => (
              <li key={s.id} className="flex justify-between gap-3 py-2">
                <span className="min-w-0">{sessionLabel(s)}</span>
                <span className="shrink-0 text-slate-400">{s.date}</span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <MuscleMapCard onOpen={onOpenMap} />

      <InstallCard />

      <section className={card}>
        <h3 className="mb-1 font-extrabold">Backup</h3>
        <p className="mb-3 text-xs text-slate-500">Progress is saved on this device. Export a backup file now and then so it&apos;s never lost.</p>
        <div className="grid grid-cols-2 gap-2">
          <button onClick={() => exportState(state)} className="flex min-h-12 items-center justify-center gap-2 rounded-2xl bg-indigo-600 font-bold text-white">
            <Download size={18} /> Export
          </button>
          <button onClick={() => fileRef.current?.click()} className="flex min-h-12 items-center justify-center gap-2 rounded-2xl bg-slate-100 font-bold text-slate-700">
            <Upload size={18} /> Import
          </button>
        </div>
        <input ref={fileRef} type="file" accept="application/json,.json" className="hidden" onChange={onImport} />
        {error && <p className="mt-2 text-sm text-rose-600">{error}</p>}
      </section>

      <section className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-rose-200">
        <h3 className="mb-1 font-extrabold text-rose-700">Grown-up zone</h3>
        <p className="mb-3 text-xs text-slate-500">
          {state.settings.parentPin ? 'Locked with the Parent PIN.' : 'Set a 4-digit Parent PIN the first time you open it.'} Points, treats, skill check-ins and reset live here.
        </p>
        <button onClick={onOpenParent} className="mb-2 flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl bg-slate-900 font-bold text-white">
          <Lock size={18} /> Open Parent zone
        </button>
        <button onClick={onReset} className="flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl bg-rose-50 font-bold text-rose-700 ring-1 ring-rose-200">
          <RotateCcw size={18} /> Reset demo data
        </button>
      </section>
    </div>
  )
}
