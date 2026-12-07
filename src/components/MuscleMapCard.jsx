import { ChevronRight, PersonStanding } from 'lucide-react'

// Compact entry point to the Stretch Map; sits quietly among the other cards.
export default function MuscleMapCard({ onOpen, className = '' }) {
  return (
    <button
      onClick={onOpen}
      className={`flex w-full items-center gap-3 rounded-2xl bg-white px-3 py-2.5 text-left shadow-sm ring-1 ring-slate-200/80 active:scale-[0.99] ${className}`}
    >
      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-indigo-50 text-indigo-600">
        <PersonStanding size={22} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-extrabold leading-tight">Stretch Map</span>
        <span className="block truncate text-xs font-medium text-slate-500">Body prep by muscle area</span>
      </span>
      <ChevronRight size={18} className="shrink-0 text-slate-400" />
    </button>
  )
}
