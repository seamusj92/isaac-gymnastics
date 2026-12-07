import { useProgress } from '../state/progress-context'

export default function Toast() {
  const { toast } = useProgress()
  if (!toast) return null
  const tone = toast.kind === 'belt' ? 'bg-amber-400 text-slate-900' : toast.kind === 'mastery' ? 'bg-indigo-600 text-white' : 'bg-slate-800 text-white'
  return (
    <div className="pointer-events-none fixed inset-x-0 top-4 z-50 flex justify-center px-4">
      <div className={`rounded-2xl px-4 py-3 text-sm font-bold shadow-lg ${tone}`} role="status">
        {toast.text}
      </div>
    </div>
  )
}
