import { useCallback, useEffect, useRef, useState } from 'react'
import { ArrowRight, CheckCircle2, MessageCircle, Pause, Play, ShieldAlert, SkipBack, SkipForward, Trophy, Volume2, VolumeX, X } from 'lucide-react'
import { useProgress } from '../state/progress-context'
import { formatClock, formatMinutes, timing, transitionSecBetween } from '../lib/routine'
import {
  AUDIO_MODES,
  AUDIO_MODE_LABEL,
  celebrateTone,
  countdownBeep,
  finishTone,
  goTone,
  requestWakeLock,
  speak,
  stopSpeech,
  unlockAudio,
} from '../lib/cues'
import { celebrateMastery } from '../lib/celebrate'
import BlockIcon from './BlockIcon'

const PHASE_LABEL = { prestart: 'Get into position', work: 'Go!', transition: 'Up next' }

export default function BlockPlayer({ segments, onExit }) {
  const { state, logSession, updateSettings } = useProgress()
  const audioMode = AUDIO_MODES.includes(state.settings.audioMode) ? state.settings.audioMode : 'voice'
  const [segIdx, setSegIdx] = useState(0)
  const [stepIdx, setStepIdx] = useState(0)
  const [phase, setPhase] = useState('prestart') // prestart | work | transition | complete
  const [remaining, setRemaining] = useState(timing.prestartSec * 1000)
  const [paused, setPaused] = useState(false)
  const logged = useRef(new Set())

  const seg = segments[segIdx]
  const steps = seg.steps
  const step = steps[stepIdx]
  const nextStep = steps[stepIdx + 1]
  const isLastSeg = segIdx === segments.length - 1

  const durationOf = useCallback(
    (ph, idx) => {
      if (ph === 'prestart') return timing.prestartSec
      if (ph === 'work') return steps[idx].workSec
      if (ph === 'transition') return transitionSecBetween(steps[idx], steps[idx + 1])
      return 0
    },
    [steps],
  )

  const goTo = useCallback(
    (ph, idx) => {
      setPhase(ph)
      setStepIdx(idx)
      setRemaining(durationOf(ph, idx) * 1000)
    },
    [durationOf],
  )

  const completeSegment = useCallback(() => {
    setPhase('complete')
    if (!logged.current.has(seg.id)) {
      logged.current.add(seg.id)
      logSession({
        type: seg.kind,
        blockIds: seg.kind === 'block' ? [seg.id] : [],
        skillIds: seg.skillId ? [seg.skillId] : [],
        durationSec: seg.durationSec,
      })
      if (isLastSeg) celebrateMastery()
    }
  }, [seg, isLastSeg, logSession])

  const advance = useCallback(() => {
    if (phase === 'prestart') goTo('work', stepIdx)
    else if (phase === 'work') {
      if (stepIdx >= steps.length - 1) completeSegment()
      else goTo('transition', stepIdx)
    } else if (phase === 'transition') goTo('work', stepIdx + 1)
  }, [phase, stepIdx, steps.length, goTo, completeSegment])

  const back = () => {
    if (phase === 'transition') goTo('work', stepIdx)
    else goTo('work', Math.max(0, stepIdx - 1))
  }

  // Clock: real-time delta so pausing, tab switches and slow frames stay accurate.
  useEffect(() => {
    if (paused || phase === 'complete') return
    let last = performance.now()
    const id = setInterval(() => {
      const now = performance.now()
      const dt = now - last
      last = now
      setRemaining((r) => r - dt)
    }, 100)
    return () => clearInterval(id)
  }, [paused, phase])

  const advanceRef = useRef(advance)
  useEffect(() => {
    advanceRef.current = advance
  }, [advance])

  useEffect(() => {
    if (remaining <= 0 && phase !== 'complete') advanceRef.current()
  }, [remaining, phase])

  // ---- Audio ----
  // 3, 2, 1 ticks before every phase change (get-ready, movement and transition).
  const sec = Math.ceil(remaining / 1000)
  const modeRef = useRef(audioMode)
  useEffect(() => {
    modeRef.current = audioMode
  }, [audioMode])
  useEffect(() => {
    if (modeRef.current === 'off' || paused || phase === 'complete') return
    if (sec >= 1 && sec <= 3) countdownBeep()
  }, [sec, phase, paused])

  // At 0: a rising "go" chirp into a movement, a falling "done" tone out of one,
  // plus spoken announcements in Voice mode.
  const speechTimer = useRef(null)
  const later = (fn, ms) => {
    clearTimeout(speechTimer.current)
    speechTimer.current = setTimeout(fn, ms)
  }
  useEffect(() => {
    clearTimeout(speechTimer.current)
    const mode = modeRef.current
    if (mode === 'off') return
    const voiceOn = mode === 'voice'
    const s = steps[stepIdx]
    const n = steps[stepIdx + 1]
    const withSide = (x) => (x.side ? `${x.name}, ${x.side.toLowerCase()}` : x.name)
    if (phase === 'prestart') {
      if (voiceOn) speak(`Get ready. First up: ${withSide(s)}`)
    } else if (phase === 'work') {
      goTone()
    } else if (phase === 'transition') {
      finishTone()
      if (voiceOn && n) {
        const switching = n.drillId === s.drillId
        later(() => speak(switching ? 'Switch sides' : `Next: ${withSide(n)}`), 450)
      }
    } else if (phase === 'complete') {
      celebrateTone()
      if (voiceOn) {
        const msg = seg.kind === 'prep' ? 'Body prep done. Great job!' : isLastSeg && segments.length > 1 ? 'Routine complete. Amazing work!' : 'Block complete. Nice work!'
        later(() => speak(msg), 500)
      }
    }
    // Only fire when the player moves to a new phase/step, not when other state changes.
  }, [phase, stepIdx, segIdx]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (paused) stopSpeech()
  }, [paused])
  useEffect(
    () => () => {
      clearTimeout(speechTimer.current)
      stopSpeech()
    },
    [],
  )

  const cycleAudio = () => {
    unlockAudio()
    const next = AUDIO_MODES[(AUDIO_MODES.indexOf(audioMode) + 1) % AUDIO_MODES.length]
    updateSettings({ audioMode: next })
    if (next === 'voice') speak('Voice on')
    else {
      stopSpeech()
      if (next === 'beeps') countdownBeep()
    }
  }

  // Keep the screen awake while the player is open.
  useEffect(() => {
    let lock = null
    let alive = true
    const get = async () => {
      const l = await requestWakeLock()
      if (alive) lock = l
      else l?.release?.()
    }
    get()
    const onVis = () => document.visibilityState === 'visible' && get()
    document.addEventListener('visibilitychange', onVis)
    return () => {
      alive = false
      document.removeEventListener('visibilitychange', onVis)
      lock?.release?.()
    }
  }, [])

  const nextBlock = () => {
    unlockAudio()
    setSegIdx((i) => i + 1)
    setStepIdx(0)
    setPhase('prestart')
    setRemaining(timing.prestartSec * 1000)
    setPaused(false)
  }

  const total = durationOf(phase, stepIdx) * 1000 || 1
  const pct = phase === 'complete' ? 1 : 1 - Math.max(0, remaining) / total
  const shown = phase === 'transition' ? nextStep : step

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col overflow-y-auto text-slate-900"
      style={{ backgroundColor: '#f8fafc', backgroundImage: `linear-gradient(180deg, ${seg.color}30 0%, #f8fafc00 55%)` }}
    >
      {/* Top bar */}
      <div className="mx-auto flex w-full max-w-4xl items-center gap-3 px-4 pt-[max(env(safe-area-inset-top),1rem)]">
        <button onClick={onExit} className="grid h-11 w-11 place-items-center rounded-full bg-white/90 shadow-sm ring-1 ring-black/5" aria-label="Close player">
          <X size={22} />
        </button>
        <div className="flex min-w-0 flex-1 items-center gap-2">
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl text-white" style={{ backgroundColor: seg.color }}>
            <BlockIcon name={seg.icon} size={18} />
          </span>
          <div className="min-w-0">
            <div className="truncate text-sm font-extrabold leading-tight">{seg.title}</div>
            {segments.length > 1 && (
              <div className="text-xs font-semibold text-slate-500">
                Block {segIdx + 1} of {segments.length}
              </div>
            )}
          </div>
        </div>
        <button
          onClick={cycleAudio}
          className={`flex h-11 shrink-0 items-center gap-1.5 rounded-full px-3.5 text-xs font-extrabold shadow-sm ring-1 ring-black/5 ${audioMode === 'off' ? 'bg-white/90 text-slate-400' : 'bg-white text-slate-800'}`}
          aria-label={`Sound: ${AUDIO_MODE_LABEL[audioMode]}. Tap to change.`}
          title="Tap to switch: Voice + Beeps, Beeps only, Off"
        >
          {audioMode === 'voice' ? <MessageCircle size={18} /> : audioMode === 'beeps' ? <Volume2 size={18} /> : <VolumeX size={18} />}
          <span className="hidden min-[360px]:inline">{audioMode === 'voice' ? 'Voice' : audioMode === 'beeps' ? 'Beeps' : 'Off'}</span>
        </button>
      </div>

      {/* Step progress */}
      <div className="mx-auto mt-4 flex w-full max-w-4xl gap-1.5 px-4">
        {steps.map((s, i) => {
          const done = phase === 'complete' || i < stepIdx || (i === stepIdx && phase === 'transition')
          const active = i === stepIdx && phase !== 'complete' && phase !== 'transition'
          return (
            <div key={s.key} className="h-1.5 flex-1 overflow-hidden rounded-full bg-black/10">
              <div
                className="h-full rounded-full transition-[width] duration-100 ease-linear"
                style={{ width: done ? '100%' : active && phase === 'work' ? `${pct * 100}%` : '0%', backgroundColor: seg.color }}
              />
            </div>
          )
        })}
      </div>

      {phase === 'complete' ? (
        <CompleteView seg={seg} isLastSeg={isLastSeg} count={segments.length} next={segments[segIdx + 1]} onNext={nextBlock} onDone={onExit} />
      ) : (
        <>
          <div className="mx-auto flex w-full max-w-4xl flex-1 flex-col items-center justify-center gap-6 px-6 py-6 md:flex-row md:gap-12">
            <Ring pct={pct} color={phase === 'work' ? seg.color : '#94a3b8'} paused={paused}>
              <div className="text-xs font-bold uppercase tracking-widest text-slate-500">{paused ? 'Paused' : PHASE_LABEL[phase]}</div>
              <div className="text-7xl font-black tabular-nums leading-none md:text-8xl">{formatClock(remaining / 1000)}</div>
              <div className="text-xs font-semibold text-slate-400">seconds</div>
            </Ring>

            <div className="w-full max-w-md text-center md:text-left">
              {phase !== 'work' && (
                <div className="mb-1 text-sm font-bold uppercase tracking-wide text-slate-500">
                  {phase === 'transition' && step.drillId === nextStep?.drillId ? 'Switch sides' : 'Next movement'}
                </div>
              )}
              <h2 className="text-3xl font-black leading-tight md:text-4xl">{shown.name}</h2>
              <div className="mt-2 flex flex-wrap justify-center gap-2 md:justify-start">
                {shown.side && <Badge color={seg.color}>{shown.side}</Badge>}
                {shown.reps && <Badge color="#64748b">about {shown.reps} reps</Badge>}
              </div>
              <p className="mt-3 text-base text-slate-600">{shown.description}</p>
              <ul className="mt-4 space-y-2">
                {shown.cues.map((c) => (
                  <li key={c} className="flex items-center gap-2 rounded-2xl bg-white/90 px-4 py-2.5 text-left font-semibold shadow-sm ring-1 ring-black/5">
                    <CheckCircle2 size={18} className="shrink-0" style={{ color: seg.color }} />
                    {c}
                  </li>
                ))}
              </ul>
              {phase !== 'work' && (
                <p className="mt-4 flex items-center justify-center gap-2 text-sm font-semibold text-amber-700 md:justify-start">
                  <ShieldAlert size={16} /> {phase === 'prestart' ? seg.safety : 'Change position slowly and safely.'}
                </p>
              )}
            </div>
          </div>

          {/* Controls */}
          <div className="sticky bottom-0 mx-auto flex w-full max-w-4xl items-center justify-center gap-6 px-6 pb-[max(env(safe-area-inset-bottom),1.5rem)] pt-3">
            <CtrlButton label="Back" onClick={back} disabled={stepIdx === 0 && phase !== 'transition'}>
              <SkipBack size={26} />
            </CtrlButton>
            <button
              onClick={() => {
                unlockAudio()
                setPaused((p) => !p)
              }}
              className="grid h-24 w-24 place-items-center rounded-full text-white shadow-xl active:scale-95"
              style={{ backgroundColor: seg.color }}
              aria-label={paused ? 'Resume' : 'Pause'}
            >
              {paused ? <Play size={40} fill="currentColor" /> : <Pause size={40} fill="currentColor" />}
            </button>
            <CtrlButton
              label="Skip"
              onClick={() => {
                unlockAudio()
                advance()
              }}
            >
              <SkipForward size={26} />
            </CtrlButton>
          </div>
        </>
      )}
    </div>
  )
}

function Ring({ pct, color, paused, children }) {
  const r = 54
  const c = 2 * Math.PI * r
  return (
    <div className={`relative h-64 w-64 shrink-0 md:h-80 md:w-80 ${paused ? 'opacity-60' : ''}`}>
      <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90">
        <circle cx="60" cy="60" r={r} fill="white" stroke="#e2e8f0" strokeWidth="8" />
        <circle
          cx="60"
          cy="60"
          r={r}
          fill="none"
          stroke={color}
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - pct)}
          style={{ transition: 'stroke-dashoffset 100ms linear' }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center gap-1">{children}</div>
    </div>
  )
}

function Badge({ color, children }) {
  return (
    <span className="rounded-full px-3 py-1 text-sm font-bold text-white" style={{ backgroundColor: color }}>
      {children}
    </span>
  )
}

function CtrlButton({ label, onClick, disabled, children }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className="flex flex-col items-center gap-1 text-xs font-bold text-slate-600 disabled:opacity-30"
      aria-label={label}
    >
      <span className="grid h-16 w-16 place-items-center rounded-full bg-white shadow-md ring-1 ring-black/5 active:scale-95">{children}</span>
      {label}
    </button>
  )
}

function CompleteView({ seg, isLastSeg, count, next, onNext, onDone }) {
  return (
    <div className="mx-auto flex w-full max-w-md flex-1 flex-col items-center justify-center px-6 py-8 text-center">
      <div className="grid h-28 w-28 place-items-center rounded-full text-white shadow-xl" style={{ backgroundColor: seg.color }}>
        <Trophy size={56} />
      </div>
      <h2 className="mt-6 text-3xl font-black">{seg.kind === 'prep' ? 'Body prep done!' : isLastSeg && count > 1 ? 'Routine complete!' : 'Block complete!'}</h2>
      <p className="mt-2 text-slate-600">
        {seg.steps.length} movements · {formatMinutes(seg.durationSec)} · added to today&apos;s streak 🔥
      </p>
      <div className="mt-8 w-full space-y-3 pb-[env(safe-area-inset-bottom)]">
        {next && (
          <button
            onClick={onNext}
            className="flex w-full items-center justify-center gap-3 rounded-2xl py-5 text-lg font-extrabold text-white shadow-lg active:scale-[0.98]"
            style={{ backgroundColor: next.color }}
          >
            <BlockIcon name={next.icon} size={22} /> Next: {next.short} <ArrowRight size={22} />
          </button>
        )}
        <button
          onClick={onDone}
          className={`w-full rounded-2xl py-5 text-lg font-extrabold active:scale-[0.98] ${next ? 'bg-white text-slate-700 shadow-sm ring-1 ring-slate-200' : 'bg-slate-900 text-white shadow-lg'}`}
        >
          Done
        </button>
      </div>
    </div>
  )
}
