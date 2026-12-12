import { ChevronRight, Gift } from 'lucide-react'
import { useProgress } from '../state/progress-context'
import { weekSummary } from '../lib/rewards'

// One slim line on Today: this week's points and the next treat. Taps through to Rewards.
export default function RewardsRow({ onOpen }) {
  const { state } = useProgress()
  const r = state.rewards
  const w = weekSummary(r)
  const next = [...r.treats].sort((a, b) => a.cost - b.cost).find((t) => t.cost > w.total)
  const line = w.treatRedeemed ? `${w.treatRedeemed.reason} this week` : next ? `${next.emoji} ${next.name} in ${next.cost - w.total} pts` : 'A treat is unlocked! Ask Mum or Dad 🎉'
  return (
    <button onClick={onOpen} className="flex w-full items-center gap-3 rounded-2xl surface px-3 py-2.5 text-left active:scale-[0.99]">
      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-amber-50 text-amber-600">
        <Gift size={21} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-extrabold leading-tight">
          <span className="tabular-nums">{w.total}</span> points this week
        </span>
        <span className="block truncate text-xs font-medium text-slate-500">{line}</span>
      </span>
      <ChevronRight size={18} className="shrink-0 text-slate-400" />
    </button>
  )
}
