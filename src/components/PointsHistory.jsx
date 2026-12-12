import { useState } from 'react'
import { Bot, RotateCcw, UserRound } from 'lucide-react'
import { KIND_META, pointsHistory } from '../lib/rewards'

const FILTERS = [
  ['all', 'All'],
  ['added', 'Added'],
  ['removed', 'Taken off'],
  ['auto', 'Automatic'],
  ['parent', 'By a parent'],
]

const when = (iso) => new Date(iso).toLocaleString(undefined, { weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })

export function Delta({ e, className = '' }) {
  const n = e.delta
  if (!n) return <span className={`shrink-0 text-xs font-bold text-slate-300 ${className}`}>·</span>
  const voided = !!e.voidedAt
  return (
    <span
      className={`shrink-0 rounded-full px-2 py-0.5 text-sm font-black tabular-nums ${voided ? 'bg-slate-100 text-slate-400 line-through' : n > 0 ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'} ${className}`}
    >
      {n > 0 ? `+${n}` : `−${Math.abs(n)}`}
    </span>
  )
}

// Parent view of the Points History: every change, with filters, reasons, notes and Undo.
export default function PointsHistory({ r, onVoid }) {
  const [filter, setFilter] = useState('all')
  const [all, setAll] = useState(false)
  const list = pointsHistory(r, filter)
  const shown = all ? list : list.slice(0, 20)
  return (
    <div>
      <div className="-mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1" role="tablist" aria-label="Filter history">
        {FILTERS.map(([id, label]) => (
          <button
            key={id}
            role="tab"
            aria-selected={filter === id}
            onClick={() => setFilter(id)}
            className={`min-h-9 shrink-0 rounded-full px-3 text-xs font-extrabold ring-1 ${filter === id ? 'bg-slate-900 text-white ring-slate-900' : 'bg-white text-slate-600 ring-slate-200'}`}
          >
            {label}
          </button>
        ))}
      </div>
      {list.length === 0 ? (
        <p className="mt-2 text-sm text-slate-500">Nothing here yet.</p>
      ) : (
        <ul className="mt-2 divide-y divide-slate-100">
          {shown.map((e) => {
            const meta = KIND_META[e.kind] || {}
            const voided = !!e.voidedAt
            return (
              <li key={e.id} className={`flex items-start gap-2.5 py-2.5 ${voided ? 'opacity-60' : ''}`}>
                <span className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: meta.color }} aria-hidden="true" />
                <div className="min-w-0 flex-1">
                  <div className={`text-sm font-bold leading-snug text-slate-800 ${voided ? 'line-through' : ''}`}>{e.reason}</div>
                  {e.note && <div className="text-[13px] italic leading-snug text-slate-600">“{e.note}”</div>}
                  <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] font-semibold text-slate-400">
                    <span>{when(e.timestamp)}</span>
                    <span className="inline-flex items-center gap-0.5">
                      {e.source === 'parent' ? <UserRound size={11} /> : <Bot size={11} />}
                      {e.source === 'parent' ? 'Parent' : 'Automatic'}
                    </span>
                    <span style={{ color: meta.color }}>{meta.label}</span>
                  </div>
                  {voided && <div className="text-[11px] font-bold text-rose-600">Undone by a parent {when(e.voidedAt)}</div>}
                </div>
                <Delta e={e} className="mt-0.5" />
                {!voided && onVoid && (
                  <button
                    onClick={() => window.confirm(`Undo "${e.reason}"? It stays in the history but stops counting.`) && onVoid(e.id)}
                    className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-slate-300 hover:bg-slate-100 hover:text-slate-500"
                    aria-label={`Undo ${e.reason}`}
                  >
                    <RotateCcw size={15} />
                  </button>
                )}
              </li>
            )
          })}
        </ul>
      )}
      {list.length > 20 && (
        <button onClick={() => setAll((a) => !a)} className="mt-2 min-h-10 text-sm font-bold text-indigo-600">
          {all ? 'Show less' : `Show all ${list.length}`}
        </button>
      )}
    </div>
  )
}
