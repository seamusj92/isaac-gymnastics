import { ChevronRight } from 'lucide-react'
import MuscleMap from './MuscleMap'

// Small entry point to the Stretch & Muscle Map (keeps the Today screen tidy).
export default function MuscleMapCard({ onOpen, className = '' }) {
  return (
    <button
      onClick={onOpen}
      className={`flex w-full items-center gap-3 rounded-3xl bg-white p-3 text-left shadow-sm ring-1 ring-slate-200/80 active:scale-[0.99] ${className}`}
    >
      <span className="grid h-16 w-14 shrink-0 place-items-center rounded-2xl bg-sky-50">
        <MuscleMap view="front" interactive={false} className="h-14 w-12" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block font-extrabold leading-tight">Stretch &amp; Muscle Map</span>
        <span className="mt-0.5 block text-xs font-semibold text-slate-500">Tap a body area to learn it and stretch it</span>
      </span>
      <ChevronRight size={20} className="shrink-0 text-slate-400" />
    </button>
  )
}
