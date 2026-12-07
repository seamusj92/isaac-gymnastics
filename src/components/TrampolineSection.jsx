import { useState } from 'react'
import { Check, Play, ShieldCheck, Shuffle } from 'lucide-react'
import { formatMinutes, trampoline, trampolineSegment } from '../lib/routine'
import BlockIcon from './BlockIcon'

const workouts = trampoline.workouts.map((w) => ({ ...w, seg: trampolineSegment(w.id) }))
const uniqueMoves = (seg) => new Set(seg.steps.map((s) => s.drillId).filter((id) => id !== 'tramp-motorcycle-stop')).size

// Trampoline Safe Workouts: upright jumps, seat drops and knee drops only.
// The grown-up ticks the safety check before any workout can start.
export default function TrampolineSection({ play }) {
  const [checked, setChecked] = useState(() => trampoline.safety.map(() => false))
  const ready = checked.every(Boolean)
  const toggle = (i) => setChecked((c) => c.map((v, k) => (k === i ? !v : v)))

  return (
    <div className="space-y-5">
      <section className="rounded-3xl bg-white p-4 shadow-sm ring-1 ring-slate-200/80 md:p-5">
        <div className="flex items-start gap-3">
          <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-2xl text-white ${ready ? 'bg-emerald-500' : 'bg-amber-500'}`}>
            <ShieldCheck size={22} />
          </span>
          <div className="min-w-0">
            <h3 className="font-extrabold leading-tight">Safety check before jumping</h3>
            <p className="mt-0.5 text-sm text-slate-500">{trampoline.note}</p>
          </div>
        </div>
        <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
          {trampoline.safety.map((item, i) => (
            <button
              key={item}
              onClick={() => toggle(i)}
              role="checkbox"
              aria-checked={checked[i]}
              className={`flex min-h-12 items-center gap-3 rounded-2xl px-3 py-2 text-left text-sm font-bold ring-1 transition-colors ${
                checked[i] ? 'bg-emerald-50 text-emerald-900 ring-emerald-300' : 'bg-slate-50 text-slate-700 ring-slate-200'
              }`}
            >
              <span
                className={`grid h-7 w-7 shrink-0 place-items-center rounded-lg ring-2 ${
                  checked[i] ? 'bg-emerald-500 text-white ring-emerald-500' : 'bg-white text-transparent ring-slate-300'
                }`}
              >
                <Check size={18} strokeWidth={3} />
              </span>
              {item}
            </button>
          ))}
        </div>
        {!ready && <p className="mt-3 text-xs font-semibold text-amber-700">Tick all four to unlock the workouts.</p>}
      </section>

      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-pink-500 to-fuchsia-600 p-4 text-white shadow-lg md:p-5">
        <div className="pointer-events-none absolute -right-8 -top-8 h-32 w-32 rounded-full bg-white/10" />
        <div className="relative flex flex-wrap items-center gap-4">
          <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-white/20">
            <Shuffle size={24} />
          </span>
          <div className="min-w-0 flex-1">
            <div className="text-xs font-bold uppercase tracking-widest text-white/80">~3 min · new every time</div>
            <div className="text-xl font-black leading-tight">Shuffle Trampoline Challenge</div>
            <p className="mt-0.5 text-sm text-white/90">A fresh upright combo with a motorcycle stop after every run.</p>
          </div>
          <button
            onClick={play.trampolineShuffle}
            disabled={!ready}
            className="flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl bg-white px-5 font-extrabold text-fuchsia-700 shadow-md active:scale-[0.98] disabled:opacity-50 sm:w-auto"
          >
            <Shuffle size={18} /> Shuffle &amp; start
          </button>
        </div>
      </section>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {workouts.map((w) => (
          <div key={w.id} className="flex flex-col rounded-3xl bg-white p-4 shadow-sm ring-1 ring-slate-200/80">
            <div className="flex items-start gap-3">
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl text-white shadow-sm" style={{ backgroundColor: w.color }}>
                <BlockIcon name={w.icon} size={22} />
              </span>
              <div className="min-w-0 flex-1">
                <div className="font-extrabold leading-tight">{w.title}</div>
                <div className="mt-0.5 text-xs font-semibold text-slate-500">
                  {formatMinutes(w.seg.durationSec)} · {uniqueMoves(w.seg)} moves
                </div>
              </div>
            </div>
            <p className="mt-3 flex-1 text-sm text-slate-600">{w.description}</p>
            <button
              onClick={() => play.trampoline(w.id)}
              disabled={!ready}
              className="mt-4 flex min-h-12 items-center justify-center gap-2 rounded-2xl font-extrabold text-white active:scale-[0.98] disabled:opacity-40"
              style={{ backgroundColor: w.color }}
            >
              <Play size={18} fill="currentColor" /> Start
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}
