import { useState } from 'react'
import { Dumbbell, Play, Shuffle } from 'lucide-react'
import { useProgress } from '../state/progress-context'
import { blocks, formatMinutes, prepSegment, timing } from '../lib/routine'
import { blocksDoneToday, focusSkills } from '../lib/progress'
import { BlockCard, FullRoutineCard } from '../components/RoutineCards'
import { SectionTitle } from '../components/ui'
import TrampolineSection from '../components/TrampolineSection'
import CustomRoutines from '../components/CustomRoutines'
import MuscleMapCard from '../components/MuscleMapCard'

const MODES = [
  { id: 'floor', label: 'Floor' },
  { id: 'trampoline', label: 'Trampoline' },
  { id: 'mine', label: 'My routines' },
]

export default function PracticeScreen({ onOpenSkill, play, onOpenMap }) {
  const [mode, setMode] = useState('floor')
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-3 gap-1 rounded-2xl bg-slate-200/70 p-1" role="tablist">
        {MODES.map((m) => (
          <button
            key={m.id}
            role="tab"
            aria-selected={mode === m.id}
            onClick={() => setMode(m.id)}
            className={`min-h-11 rounded-xl px-2 text-sm font-extrabold transition-colors ${mode === m.id ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500'}`}
          >
            {m.label}
          </button>
        ))}
      </div>
      {mode === 'floor' && <FloorPractice onOpenSkill={onOpenSkill} play={play} onOpenMap={onOpenMap} />}
      {mode === 'trampoline' && <TrampolineSection play={play} />}
      {mode === 'mine' && <CustomRoutines play={play} />}
    </div>
  )
}

function FloorPractice({ onOpenSkill, play, onOpenMap }) {
  const { state, updateSettings } = useProgress()
  const done = blocksDoneToday(state)
  const focus = focusSkills(state)
  const mix = !!state.settings.shuffleBlocks

  return (
    <div className="space-y-8">
      <section>
        <FullRoutineCard onStart={() => play.routine()} doneCount={done.size} />
        <button
          onClick={() => updateSettings({ shuffleBlocks: !mix })}
          role="switch"
          aria-checked={mix}
          className="mt-3 flex w-full items-center gap-3 rounded-2xl bg-white px-4 py-3 text-left shadow-sm ring-1 ring-slate-200/80"
        >
          <Shuffle size={20} className={mix ? 'text-indigo-600' : 'text-slate-400'} />
          <span className="min-w-0 flex-1">
            <span className="block text-sm font-extrabold">Mix up the moves</span>
            <span className="block text-xs text-slate-500">Shuffles the moves inside each block. Blocks still run 1 → 2 → 3.</span>
          </span>
          <span className={`relative h-7 w-12 shrink-0 rounded-full transition-colors ${mix ? 'bg-indigo-600' : 'bg-slate-300'}`}>
            <span className={`absolute top-0.5 h-6 w-6 rounded-full bg-white shadow transition-all ${mix ? 'left-[1.375rem]' : 'left-0.5'}`} />
          </span>
        </button>
        <p className="mt-3 px-1 text-xs font-medium text-slate-500">
          Each move: {timing.prestartSec}s get-ready, 20–25s active, {timing.transitionSec}s to change position. Pause or skip any time.
        </p>
      </section>

      <MuscleMapCard onOpen={onOpenMap} />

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
