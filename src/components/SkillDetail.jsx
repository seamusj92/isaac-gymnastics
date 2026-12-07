import { AlertTriangle, ArrowLeft, CheckCircle2, Dumbbell, Lightbulb, ListChecks, Play, Plus, ShieldCheck } from 'lucide-react'
import { useProgress } from '../state/progress-context'
import { STATUS_META, prereqsMet, skillProgress, statusOf } from '../lib/progress'
import { drillDose, getDrill, phaseById, skillById } from '../lib/curriculum'
import { STATUSES } from '../lib/storage'
import MovementIllustration from './MovementIllustration'

export default function SkillDetail({ skillId, onClose, onOpenSkill, onStartPrep }) {
  const { state, setStatus, logPractice } = useProgress()
  const skill = skillById[skillId]
  if (!skill) return null
  const prog = skillProgress(state, skill.id)
  const phase = phaseById[skill.phaseId]
  const ready = prereqsMet(state, skill)
  const drills = skill.prep.map(getDrill).filter(Boolean)

  function choose(status) {
    if (status === 'mastered' && skill.requiresParentCheck) {
      // Step 1 placeholder: a simple grown-up confirmation. Step 3 swaps this for the PIN gate.
      const ok = window.confirm(
        'Grown-up check-in:\n\nDid you watch this skill meet every mastery standard, with safe technique and a safe exit?',
      )
      if (!ok) return
    }
    setStatus(skill.id, status)
  }

  return (
    <div className="safe-x fixed inset-0 z-40 overflow-y-auto bg-slate-50">
      <div className="mx-auto max-w-5xl pb-[max(env(safe-area-inset-bottom),2.5rem)]">
        <div
          className="px-4 pb-6 pt-[max(env(safe-area-inset-top),1rem)] text-slate-900 md:px-8 md:pb-8"
          style={{ background: `linear-gradient(160deg, ${phase.color}55, #f8fafc)` }}
        >
          <button onClick={onClose} className="mb-4 inline-flex min-h-11 items-center gap-1 rounded-full bg-white/90 px-4 py-2 text-sm font-semibold shadow-sm">
            <ArrowLeft size={16} /> Back
          </button>
          <div className="flex items-start gap-3">
            <div className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl bg-white text-4xl shadow-sm">{skill.emoji}</div>
            <div>
              <div className="text-xs font-bold uppercase tracking-wide text-slate-500">
                Phase {phase.order} · {skill.category}
              </div>
              <h2 className="text-2xl font-extrabold leading-tight">{skill.name}</h2>
              <p className="mt-1 text-sm text-slate-600">{skill.summary}</p>
            </div>
          </div>
          {skill.requiresParentCheck && (
            <div className="mt-3 flex items-center gap-2 rounded-xl bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700 ring-1 ring-rose-200">
              <ShieldCheck size={16} /> Grown-up check-in skill: practise with an adult present.
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 gap-4 px-4 md:grid-cols-2 md:items-start md:px-8">
          <div className="min-w-0 space-y-4">
          {/* Status */}
          <section className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200/80">
            <div className="mb-2 flex items-center justify-between">
              <h3 className="font-extrabold">My progress</h3>
              <span className="text-xs text-slate-500">Practised {prog.practiceCount || 0}×</span>
            </div>
            <div className="grid grid-cols-4 gap-1.5">
              {STATUSES.map((s) => {
                const active = prog.status === s
                return (
                  <button
                    key={s}
                    onClick={() => choose(s)}
                    className={`min-h-11 rounded-xl px-1 py-2 text-[11px] md:text-xs font-bold ring-1 ${active ? STATUS_META[s].className + ' ring-2' : 'bg-white text-slate-400 ring-slate-200'}`}
                  >
                    {STATUS_META[s].label}
                  </button>
                )
              })}
            </div>
            <button
              onClick={() => logPractice(skill.id)}
              className="mt-3 flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl bg-indigo-600 py-3 font-bold text-white active:bg-indigo-700"
            >
              <Plus size={18} /> I practised this today
            </button>
            {!ready && (
              <p className="mt-2 text-xs text-amber-700">Tip: master the building blocks below first. They make this skill safer and easier.</p>
            )}
          </section>

          {/* Body prep */}
          <section className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200/80">
            <h3 className="mb-1 flex items-center gap-2 font-extrabold">
              <Dumbbell size={18} className="text-emerald-600" /> Body Prep for This Move
            </h3>
            <p className="mb-3 text-xs text-slate-500">Do these after the general warm-up, right before practising.</p>
            <ol className="space-y-2">
              {drills.map((d, i) => (
                <li key={d.id} className="flex gap-3 rounded-xl bg-emerald-50 p-3">
                  <div className="relative h-16 w-16 shrink-0">
                    <div className="h-full w-full overflow-hidden rounded-full bg-white ring-2 ring-emerald-200">
                      <MovementIllustration id={d.id} color="#059669" frameIndex={0} className="h-full w-full" />
                    </div>
                    <span className="absolute -left-1 -top-1 grid h-6 w-6 place-items-center rounded-full bg-emerald-600 text-xs font-bold text-white ring-2 ring-white">
                      {i + 1}
                    </span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="font-bold text-slate-800">{d.name}</span>
                      <span className="shrink-0 text-xs font-semibold text-emerald-700">{drillDose(d)}</span>
                    </div>
                    <p className="text-sm text-slate-600">{d.description}</p>
                    <p className="mt-0.5 text-xs italic text-emerald-800">“{d.cue}”</p>
                  </div>
                </li>
              ))}
            </ol>
            <button
              onClick={() => onStartPrep(skill.id)}
              className="mt-3 flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl bg-emerald-600 font-extrabold text-white shadow-sm active:scale-[0.98]"
            >
              <Play size={18} fill="currentColor" /> Start guided body prep
            </button>
          </section>
          </div>

          <div className="min-w-0 space-y-4">

          {/* Mastery criteria */}
          <section className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200/80">
            <h3 className="mb-2 flex items-center gap-2 font-extrabold">
              <ListChecks size={18} className="text-amber-600" /> Mastered when…
            </h3>
            <ul className="space-y-1.5">
              {skill.masteryCriteria.map((c) => (
                <li key={c} className="flex gap-2 text-sm">
                  <CheckCircle2 size={16} className={`mt-0.5 shrink-0 ${prog.status === 'mastered' ? 'text-amber-500' : 'text-slate-300'}`} />
                  {c}
                </li>
              ))}
            </ul>
          </section>

          {/* Form cues */}
          <section className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200/80">
            <h3 className="mb-2 flex items-center gap-2 font-extrabold">
              <Lightbulb size={18} className="text-sky-600" /> Form cues
            </h3>
            <div className="flex flex-wrap gap-2">
              {skill.formCues.map((c) => (
                <span key={c} className="rounded-full bg-sky-50 px-3 py-1 text-sm font-semibold text-sky-800 ring-1 ring-sky-100">
                  {c}
                </span>
              ))}
            </div>
          </section>

          {/* Safety */}
          <section className="rounded-3xl bg-amber-50 p-5 ring-1 ring-amber-200">
            <h3 className="mb-2 flex items-center gap-2 font-extrabold text-amber-900">
              <AlertTriangle size={18} /> Safety notes
            </h3>
            <ul className="list-disc space-y-1 pl-5 text-sm text-amber-900">
              {skill.safetyNotes.map((n) => (
                <li key={n}>{n}</li>
              ))}
              <li>Soft mat, clear space, and stop if anything hurts.</li>
            </ul>
          </section>

          {/* Prerequisites */}
          {skill.prerequisites.length > 0 && (
            <section className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200/80">
              <h3 className="mb-2 font-extrabold">Building blocks</h3>
              <div className="space-y-2">
                {skill.prerequisites.map((id) => {
                  const p = skillById[id]
                  const done = statusOf(state, id) === 'mastered'
                  return (
                    <button
                      key={id}
                      onClick={() => onOpenSkill(id)}
                      className="flex w-full items-center gap-2 rounded-xl bg-slate-50 px-3 py-2 text-left text-sm"
                    >
                      <span className="text-lg">{p.emoji}</span>
                      <span className="flex-1 font-semibold">{p.name}</span>
                      {done ? <CheckCircle2 size={18} className="text-amber-500" /> : <span className="text-xs text-slate-400">not yet</span>}
                    </button>
                  )
                })}
              </div>
            </section>
          )}
          </div>
        </div>
      </div>
    </div>
  )
}
