import { CheckCircle2, Play } from 'lucide-react'
import { blocks, blockSegment, formatMinutes, routineSegments } from '../lib/routine'
import BlockIcon from './BlockIcon'

const fullRoutineSec = routineSegments().reduce((n, s) => n + s.durationSec, 0)

export function FullRoutineCard({ onStart, doneCount }) {
  return (
    <button
      onClick={onStart}
      className="group relative flex w-full items-center gap-4 overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-500 to-teal-600 p-5 text-left text-white shadow-lg shadow-emerald-900/15 active:scale-[0.99] md:p-6"
    >
      <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-white/10" />
      <div className="grid h-16 w-16 shrink-0 place-items-center rounded-full bg-white text-emerald-600 shadow-md transition-transform group-active:scale-95 md:h-20 md:w-20">
        <Play size={30} fill="currentColor" className="ml-1" />
      </div>
      <div className="relative min-w-0">
        <div className="text-xs font-bold uppercase tracking-widest text-white/80">Full routine</div>
        <div className="text-2xl font-black leading-tight">{doneCount >= blocks.length ? 'Go again!' : 'Start practice'}</div>
        <div className="mt-1 text-sm font-semibold text-white/90">
          {blocks.map((b) => b.short).join(' → ')} · {formatMinutes(fullRoutineSec)}
        </div>
      </div>
    </button>
  )
}

export function BlockCard({ block, done, onStart }) {
  const seg = blockSegment(block.id)
  return (
    <div className="flex flex-col rounded-3xl bg-white p-4 shadow-sm ring-1 ring-slate-200/80">
      <div className="flex items-start gap-3">
        <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl text-white shadow-sm" style={{ backgroundColor: block.color }}>
          <BlockIcon name={block.icon} size={22} />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5 font-extrabold leading-tight">
            {block.title}
            {done && <CheckCircle2 size={16} className="shrink-0 text-emerald-500" aria-label="Done today" />}
          </div>
          <div className="mt-0.5 text-xs font-semibold text-slate-500">
            {formatMinutes(seg.durationSec)} · {seg.steps.length} moves
          </div>
        </div>
      </div>
      <p className="mt-3 flex-1 text-sm text-slate-600">{block.description}</p>
      <button
        onClick={onStart}
        className="mt-4 flex min-h-12 items-center justify-center gap-2 rounded-2xl font-extrabold text-white active:scale-[0.98]"
        style={{ backgroundColor: block.color }}
      >
        <Play size={18} fill="currentColor" /> {done ? 'Again' : 'Start'}
      </button>
    </div>
  )
}
