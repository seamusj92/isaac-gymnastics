import { Dumbbell, Play } from 'lucide-react'
import { useProgress } from '../state/progress-context'
import { blocks, formatMinutes, prepSegment, timing } from '../lib/routine'
import { blocksDoneToday, focusSkills } from '../lib/progress'
import { BlockCard, FullRoutineCard } from '../components/RoutineCards'
import { SectionTitle } from '../components/ui'

export default function PracticeScreen({ onOpenSkill, play }) {
  const { state } = useProgress()
  const done = blocksDoneToday(state)
  const focus = focusSkills(state)

  return (
    <div className="space-y-8">
      <section>
        <FullRoutineCard onStart={() => play.routine()} doneCount={done.size} />
        <p className="mt-3 px-1 text-xs font-medium text-slate-500">
          Each move: {timing.prestartSec}s get-ready, 20–25s active, {timing.transitionSec}s to change position. Pause or skip any time.
        </p>
      </section>

      <section>
        <SectionTitle>Short blocks</SectionTitle>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {blocks.map((b) => (
            <BlockCard key={b.id} block={b} done={done.has(b.id)} onStart={() => play.routine([b.id])} />
          ))}
        </div>
      </section>

      <section>
        <SectionTitle sub="Movement-specific warm-up for each skill you're working on.">Body prep for focus skills</SectionTitle>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
          {focus.map((s) => {
            const seg = prepSegment(s.id)
            return (
              <div key={s.id} className="flex items-center gap-3 rounded-3xl bg-white p-3 shadow-sm ring-1 ring-slate-200/80">
                <button onClick={() => onOpenSkill(s.id)} className="flex min-w-0 flex-1 items-center gap-3 text-left">
                  <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-slate-100 text-2xl">{s.emoji}</span>
                  <span className="min-w-0">
                    <span className="block truncate font-extrabold">{s.name}</span>
                    <span className="flex items-center gap-1 text-xs font-semibold text-slate-500">
                      <Dumbbell size={12} /> {seg.steps.length} moves · {formatMinutes(seg.durationSec)}
                    </span>
                  </span>
                </button>
                <button
                  onClick={() => play.prep(s.id)}
                  className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-indigo-600 text-white shadow-md active:scale-95"
                  aria-label={`Start body prep for ${s.name}`}
                >
                  <Play size={20} fill="currentColor" className="ml-0.5" />
                </button>
              </div>
            )
          })}
        </div>
      </section>
    </div>
  )
}
