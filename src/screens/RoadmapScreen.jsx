import { useState } from 'react'
import { ChevronDown } from 'lucide-react'
import { useProgress } from '../state/progress-context'
import { phases, skillsInPhase } from '../lib/curriculum'
import { currentPhase, phaseStats } from '../lib/progress'
import SkillRow from '../components/SkillRow'
import JourneyScreen from './JourneyScreen'
import SerpentScreen from './SerpentScreen'
import { SectionTitle } from '../components/ui'

// Journey tab: the Serpent Trail (months and prizes), the skills trail, or the classic phase list.
export default function RoadmapScreen({ onOpenSkill, view, setView, onOpenSerpent }) {
  return (
    <div className="space-y-4">
      <div className="mx-auto flex w-full max-w-2xl justify-end lg:max-w-5xl">
        <div className="surface inline-flex rounded-full p-1" role="tablist" aria-label="Journey view">
          {[
            ['serpent', 'Serpent'],
            ['trail', 'Skills'],
            ['list', 'List'],
          ].map(([id, label]) => (
            <button
              key={id}
              role="tab"
              aria-selected={view === id}
              onClick={() => setView(id)}
              className={`min-h-9 rounded-full px-4 text-sm font-extrabold transition-colors ${view === id ? 'bg-slate-900 text-white' : 'text-slate-500'}`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>
      {view === 'serpent' && <SerpentScreen onOpenSkill={onOpenSkill} />}
      {view === 'trail' && <JourneyScreen onOpenSkill={onOpenSkill} onOpenSerpent={onOpenSerpent} />}
      {view === 'list' && <PhaseList onOpenSkill={onOpenSkill} />}
    </div>
  )
}

function PhaseList({ onOpenSkill }) {
  const { state } = useProgress()
  const current = currentPhase(state)
  const [open, setOpen] = useState(current.id)

  return (
    <div className="space-y-3">
      <SectionTitle sub="4 phases · about 6 months each · ages 8–10">2-Year Roadmap</SectionTitle>
      {phases.map((p) => {
        const st = phaseStats(state, p.id)
        const isOpen = open === p.id
        const isCurrent = current.id === p.id
        return (
          <section key={p.id} className="overflow-hidden rounded-3xl surface">
            <button onClick={() => setOpen(isOpen ? null : p.id)} className="flex w-full items-center gap-3 p-4 text-left md:gap-4 md:p-5">
              <div className="grid h-12 w-12 shrink-0 place-items-center rounded-xl text-2xl" style={{ backgroundColor: `${p.color}33` }}>
                {st.complete ? '✅' : p.emoji}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-slate-500">
                  Phase {p.order} · Months {p.months[0]}–{p.months[1]}
                  {isCurrent && <span className="rounded-full bg-indigo-100 px-1.5 text-[10px] text-indigo-700">NOW</span>}
                </div>
                <div className="font-extrabold">{p.title}</div>
                <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-slate-100">
                  <div className="h-full rounded-full" style={{ width: `${(st.mastered / st.total) * 100}%`, backgroundColor: p.color }} />
                </div>
              </div>
              <div className="text-right text-xs font-bold text-slate-500">
                {st.mastered}/{st.total}
                <ChevronDown size={18} className={`ml-auto mt-1 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
              </div>
            </button>
            {isOpen && (
              <div className="border-t border-slate-100 bg-slate-50/80 p-3 md:p-5">
                <p className="px-1 pb-3 text-sm text-slate-600">{p.goal}</p>
                <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2">
                  {skillsInPhase(p.id).map((s) => (
                    <SkillRow key={s.id} skill={s} onOpen={onOpenSkill} />
                  ))}
                </div>
              </div>
            )}
          </section>
        )
      })}
    </div>
  )
}
