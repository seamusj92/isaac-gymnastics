import { useProgress } from '../state/progress-context'
import { curriculum } from '../lib/curriculum'
import { blocks } from '../lib/routine'
import { blocksDoneToday, currentPhase, focusSkills } from '../lib/progress'
import SkillRow from '../components/SkillRow'
import { FullRoutineCard } from '../components/RoutineCards'
import BlockIcon from '../components/BlockIcon'
import { Card, SectionTitle } from '../components/ui'
import MuscleMapCard from '../components/MuscleMapCard'
import { InstallPill } from '../components/InstallPrompt'

export default function HomeScreen({ onOpenSkill, play, onOpenMap }) {
  const { state } = useProgress()
  const phase = currentPhase(state)
  const focus = focusSkills(state)
  const done = blocksDoneToday(state)

  return (
    <div className="grid grid-cols-1 gap-8 md:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] md:gap-6 lg:gap-8">
      <div className="min-w-0 space-y-4">
        <FullRoutineCard onStart={() => play.routine()} doneCount={done.size} />

        <div className="grid grid-cols-3 gap-2">
          {blocks.map((b) => {
            const ok = done.has(b.id)
            return (
              <button
                key={b.id}
                onClick={() => play.routine([b.id])}
                className="flex min-h-20 flex-col items-center justify-center gap-1.5 rounded-2xl bg-white p-2 text-center shadow-sm ring-1 ring-slate-200/80 active:scale-[0.98]"
              >
                <span
                  className="grid h-9 w-9 place-items-center rounded-xl text-white"
                  style={{ backgroundColor: ok ? '#10b981' : b.color }}
                >
                  <BlockIcon name={b.icon} size={18} />
                </span>
                <span className="text-xs font-extrabold leading-tight text-slate-700">{b.short}</span>
              </button>
            )
          })}
        </div>

        <MuscleMapCard onOpen={onOpenMap} />

        <Card>
          <div className="text-xs font-bold uppercase tracking-widest text-slate-400">Phase {phase.order} mission</div>
          <p className="mt-1.5 text-base font-semibold leading-snug text-slate-700">
            {phase.emoji} {phase.goal}
          </p>
        </Card>
      </div>

      <section className="min-w-0">
        <SectionTitle sub="Tap a skill for body prep, cues and safety.">Today&apos;s focus skills</SectionTitle>
        <div className="space-y-2.5">
          {focus.length === 0 ? (
            <Card className="text-sm text-slate-500">Every skill is mastered. Champion! 🏆</Card>
          ) : (
            focus.map((s) => <SkillRow key={s.id} skill={s} onOpen={onOpenSkill} />)
          )}
        </div>
        <p className="mt-6 px-1 text-xs leading-relaxed text-slate-400">{curriculum.disclaimer}</p>
      </section>

      <InstallPill className="md:col-span-2" />
    </div>
  )
}
