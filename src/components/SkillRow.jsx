import { ChevronRight, Lock, ShieldCheck } from 'lucide-react'
import { useProgress } from '../state/progress-context'
import { STATUS_META, prereqsMet, skillProgress } from '../lib/progress'

export function StatusPill({ status }) {
  const meta = STATUS_META[status]
  return (
    <span className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-bold ring-1 ${meta.className}`}>
      {meta.short}
    </span>
  )
}

export default function SkillRow({ skill, onOpen }) {
  const { state } = useProgress()
  const prog = skillProgress(state, skill.id)
  const ready = prereqsMet(state, skill)
  const locked = !ready && prog.status === 'not_started'

  return (
    <button
      onClick={() => onOpen(skill.id)}
      className={`flex min-h-16 w-full items-center gap-3 rounded-2xl bg-white p-3 text-left shadow-sm ring-1 ring-slate-200/80 transition hover:ring-indigo-200 active:scale-[0.99] ${locked ? 'opacity-60' : ''}`}
    >
      <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-slate-100 text-2xl">
        {locked ? <Lock size={18} className="text-slate-400" /> : skill.emoji}
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-1.5">
          <span className="truncate font-bold text-slate-800">{skill.name}</span>
          {skill.requiresParentCheck && <ShieldCheck size={15} className="shrink-0 text-rose-500" aria-label="Grown-up check-in" />}
        </div>
        <div className="truncate text-xs text-slate-500">
          {locked ? 'Unlocks after its building blocks' : skill.summary}
        </div>
      </div>
      <StatusPill status={prog.status} />
      <ChevronRight size={18} className="shrink-0 text-slate-300" />
    </button>
  )
}
