import { useState } from 'react'
import { ArrowDown, ArrowUp, Dices, Pencil, Play, Plus, Shuffle, Trash2, X } from 'lucide-react'
import { useProgress } from '../state/progress-context'
import { getDrill } from '../lib/curriculum'
import { DRILL_GROUPS, customSegment, floorDrills, formatMinutes, randomLineup, randomizeLineup } from '../lib/routine'
import MovementIllustration from './MovementIllustration'

const MAX_MOVES = 16
const ACCENT = '#7c3aed'

export default function CustomRoutines({ play }) {
  const { state, saveRoutine, deleteRoutine, setToast } = useProgress()
  const routines = state.customRoutines || []
  const [editing, setEditing] = useState(null) // routine draft or null

  const randomize = (r) => {
    saveRoutine({ ...r, drillIds: randomizeLineup(r.drillIds) })
    setToast({ kind: 'practice', text: 'Fresh lineup! 🎲' })
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => setEditing({ name: '', drillIds: [] })}
          className="flex min-h-12 flex-1 items-center justify-center gap-2 rounded-2xl bg-violet-600 px-4 font-extrabold text-white shadow-md active:scale-[0.98] sm:flex-none"
        >
          <Plus size={20} /> New routine
        </button>
        <button
          onClick={() => setEditing({ name: 'Surprise routine', drillIds: randomLineup() })}
          className="flex min-h-12 flex-1 items-center justify-center gap-2 rounded-2xl bg-white px-4 font-extrabold text-violet-700 shadow-sm ring-1 ring-violet-200 active:scale-[0.98] sm:flex-none"
        >
          <Dices size={20} /> Random routine
        </button>
      </div>

      {routines.length === 0 ? (
        <div className="rounded-3xl border-2 border-dashed border-slate-200 p-6 text-center text-sm text-slate-500">
          No routines yet. Build one from any warm-up, prep or cool-down move, or tap <b>Random routine</b> for a quick lineup.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {routines.map((r) => {
            const seg = customSegment(r)
            return (
              <div key={r.id} className="rounded-3xl bg-white p-4 shadow-sm ring-1 ring-slate-200/80">
                <div className="flex items-start gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="font-extrabold leading-tight [overflow-wrap:anywhere]">{r.name || 'My routine'}</div>
                    <div className="mt-0.5 text-xs font-semibold text-slate-500">
                      {r.drillIds.length} moves · {formatMinutes(seg.durationSec)}
                    </div>
                  </div>
                  <IconBtn label={`Edit ${r.name}`} onClick={() => setEditing(r)}>
                    <Pencil size={17} />
                  </IconBtn>
                  <IconBtn
                    label={`Delete ${r.name}`}
                    onClick={() => window.confirm(`Delete "${r.name || 'My routine'}"?`) && deleteRoutine(r.id)}
                  >
                    <Trash2 size={17} />
                  </IconBtn>
                </div>
                <p className="mt-2 line-clamp-2 text-sm text-slate-600">{r.drillIds.map((id) => getDrill(id)?.name).filter(Boolean).join(' → ')}</p>
                <div className="mt-3 grid grid-cols-2 gap-2">
                  <button
                    onClick={() => randomize(r)}
                    className="flex min-h-12 items-center justify-center gap-2 rounded-2xl bg-violet-50 font-extrabold text-violet-700 ring-1 ring-violet-200 active:scale-[0.98]"
                  >
                    <Shuffle size={18} /> Randomize
                  </button>
                  <button
                    onClick={() => play.custom(r)}
                    disabled={!r.drillIds.length}
                    className="flex min-h-12 items-center justify-center gap-2 rounded-2xl font-extrabold text-white active:scale-[0.98] disabled:opacity-40"
                    style={{ backgroundColor: ACCENT }}
                  >
                    <Play size={18} fill="currentColor" /> Start
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      )}
      <p className="px-1 text-xs font-medium text-slate-500">Randomize keeps warm-ups at the start and cool-downs at the end.</p>

      {editing && (
        <Builder
          initial={editing}
          onCancel={() => setEditing(null)}
          onSave={(r) => {
            saveRoutine(r)
            setEditing(null)
            setToast({ kind: 'practice', text: 'Routine saved ⭐' })
          }}
        />
      )}
    </div>
  )
}

function Builder({ initial, onCancel, onSave }) {
  const [name, setName] = useState(initial.name)
  const [ids, setIds] = useState(initial.drillIds)
  const [group, setGroup] = useState(DRILL_GROUPS[0].type)
  const full = ids.length >= MAX_MOVES

  const move = (i, d) =>
    setIds((list) => {
      const j = i + d
      if (j < 0 || j >= list.length) return list
      const next = [...list]
      ;[next[i], next[j]] = [next[j], next[i]]
      return next
    })
  const seg = customSegment({ id: 'draft', name, drillIds: ids })

  return (
    <div className="safe-x fixed inset-0 z-50 flex flex-col bg-slate-50">
      <div className="mx-auto flex w-full max-w-3xl shrink-0 items-center gap-3 px-4 pb-2 pt-[max(env(safe-area-inset-top),0.75rem)]">
        <button onClick={onCancel} className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-white shadow-sm ring-1 ring-black/5" aria-label="Cancel">
          <X size={22} />
        </button>
        <h2 className="min-w-0 flex-1 text-lg font-black">{initial.id ? 'Edit routine' : 'New routine'}</h2>
        <button
          onClick={() => onSave({ ...initial, name: name.trim() || 'My routine', drillIds: ids })}
          disabled={!ids.length}
          className="min-h-11 rounded-full px-5 font-extrabold text-white shadow-md disabled:opacity-40"
          style={{ backgroundColor: ACCENT }}
        >
          Save
        </button>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
        <div className="mx-auto w-full max-w-3xl space-y-5 px-4 pb-[max(env(safe-area-inset-bottom),1.5rem)] pt-2">
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Routine name, e.g. Ninja Warm-Up"
            maxLength={40}
            className="w-full rounded-2xl bg-white px-4 py-3 text-base font-bold shadow-sm ring-1 ring-slate-200 outline-none focus:ring-2 focus:ring-violet-400"
          />

          <section>
            <div className="mb-2 flex items-center justify-between gap-2 px-1">
              <div>
                <h3 className="font-extrabold">Lineup</h3>
                <p className="whitespace-nowrap text-xs font-semibold text-slate-500">
                  {ids.length}/{MAX_MOVES} moves · {ids.length ? formatMinutes(seg.durationSec) : '0 min'}
                </p>
              </div>
              <div className="flex gap-2">
                <SmallBtn onClick={() => setIds(randomLineup())}>
                  <Dices size={16} /> Fresh
                </SmallBtn>
                <SmallBtn onClick={() => setIds((l) => randomizeLineup(l))} disabled={ids.length < 2}>
                  <Shuffle size={16} /> Randomize
                </SmallBtn>
              </div>
            </div>
            {ids.length === 0 ? (
              <div className="rounded-2xl border-2 border-dashed border-slate-200 p-5 text-center text-sm text-slate-500">
                Add moves below, or tap <b>Fresh</b> for a random lineup.
              </div>
            ) : (
              <ol className="space-y-1.5">
                {ids.map((id, i) => {
                  const d = getDrill(id)
                  return (
                    <li key={`${id}-${i}`} className="flex items-center gap-2 rounded-2xl bg-white p-1.5 pr-2 shadow-sm ring-1 ring-slate-200/80">
                      <span className="h-11 w-11 shrink-0 overflow-hidden rounded-xl bg-slate-50">
                        <MovementIllustration id={id} animate={false} color={ACCENT} className="h-full w-full" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-bold">{d?.name}</span>
                        <span className="text-[11px] font-semibold text-slate-400">{DRILL_GROUPS.find((g) => g.type === d?.type)?.label}</span>
                      </span>
                      <IconBtn label="Move up" onClick={() => move(i, -1)} disabled={i === 0}>
                        <ArrowUp size={16} />
                      </IconBtn>
                      <IconBtn label="Move down" onClick={() => move(i, 1)} disabled={i === ids.length - 1}>
                        <ArrowDown size={16} />
                      </IconBtn>
                      <IconBtn label="Remove" onClick={() => setIds((l) => l.filter((_, k) => k !== i))}>
                        <X size={16} />
                      </IconBtn>
                    </li>
                  )
                })}
              </ol>
            )}
          </section>

          <section>
            <h3 className="mb-2 px-1 font-extrabold">Add moves</h3>
            <div className="mb-3 flex gap-1.5 overflow-x-auto pb-1">
              {DRILL_GROUPS.map((g) => (
                <button
                  key={g.type}
                  onClick={() => setGroup(g.type)}
                  className={`shrink-0 rounded-full px-3.5 py-2 text-sm font-bold ${group === g.type ? 'bg-slate-900 text-white' : 'bg-white text-slate-600 ring-1 ring-slate-200'}`}
                >
                  {g.label}
                </button>
              ))}
            </div>
            <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
              {floorDrills
                .filter((d) => d.type === group)
                .map((d) => (
                  <button
                    key={d.id}
                    onClick={() => !full && setIds((l) => [...l, d.id])}
                    disabled={full}
                    className="flex items-center gap-2 rounded-2xl bg-white p-1.5 pr-3 text-left shadow-sm ring-1 ring-slate-200/80 active:scale-[0.99] disabled:opacity-40"
                  >
                    <span className="h-11 w-11 shrink-0 overflow-hidden rounded-xl bg-slate-50">
                      <MovementIllustration id={d.id} animate={false} color={ACCENT} className="h-full w-full" />
                    </span>
                    <span className="min-w-0 flex-1 truncate text-sm font-bold">{d.name}</span>
                    {ids.includes(d.id) && <span className="text-[11px] font-bold text-violet-600">added</span>}
                    <Plus size={18} className="shrink-0 text-violet-600" />
                  </button>
                ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  )
}

function IconBtn({ label, onClick, disabled, children }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-slate-100 text-slate-600 active:scale-95 disabled:opacity-30"
    >
      {children}
    </button>
  )
}

function SmallBtn({ onClick, disabled, children }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className="flex min-h-10 items-center gap-1.5 rounded-full bg-white px-3 text-sm font-bold text-violet-700 shadow-sm ring-1 ring-violet-200 active:scale-95 disabled:opacity-40"
    >
      {children}
    </button>
  )
}
