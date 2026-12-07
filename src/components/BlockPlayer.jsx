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
  speechSupported,
  stopSpeech,
  unlockAudio,
} from '../lib/cues'
import { celebrateMastery } from '../lib/celebrate'
import BlockIcon from './BlockIcon'
import { MovementVisual } from './MovementIllustration'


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
      if (ph === 'transition') return transitionSecBetween(steps[idx], steps[idx + 1], seg.transitionSec)
      return 0
    },
    [steps, seg.transitionSec],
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
        title: seg.title,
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
      // Some moves (the trampoline "Freeze!" stop) start straight away, with no transition.
      else if (durationOf('transition', stepIdx) <= 0) goTo('work', stepIdx + 1)
      else goTo('transition', stepIdx)
    } else if (phase === 'transition') goTo('work', stepIdx + 1)
  }, [phase, stepIdx, steps.length, goTo, completeSegment, durationOf])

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
      const check = seg.kind === 'trampoline' ? 'Safety check: one jumper, net zipped. ' : ''
      if (voiceOn) speak(`Get ready. ${check}First up: ${withSide(s)}`)
    } else if (phase === 'work') {
      goTone()
      // Moves with a callout (trampoline) announce themselves as they start.
      if (voiceOn && s.callout) speak(s.callout)
    } else if (phase === 'transition') {
      finishTone()
      if (voiceOn && n) {
        const switching = n.drillId === s.drillId
        later(() => speak(switching ? 'Switch sides' : `Next: ${withSide(n)}`), 450)
      }
    } else if (phase === 'complete') {
      celebrateTone()
      if (voiceOn) {
        const msg =
          seg.kind === 'prep'
            ? 'Body prep done. Great job!'
            : seg.kind === 'stretch'
              ? 'Stretch done. Nice and loose!'
              : seg.kind === 'trampoline'
              ? 'Trampoline workout complete. Awesome control!'
              : seg.kind === 'custom' || (isLastSeg && segments.length > 1)
                ? 'Routine complete. Amazing work!'
                : 'Block complete. Nice work!'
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

  // Tap cycles Voice + Beeps -> Beeps only -> Off, with a quick test cue so it's obvious what changed.
  const [audioHint, setAudioHint] = useState(null)
  useEffect(() => {
    if (!audioHint) return
    const t = setTimeout(() => setAudioHint(null), 1800)
    return () => clearTimeout(t)
  }, [audioHint])

  const cycleAudio = () => {
    unlockAudio()
    const next = AUDIO_MODES[(AUDIO_MODES.indexOf(audioMode) + 1) % AUDIO_MODES.length]
    updateSettings({ audioMode: next })
    if (next === 'voice') {
      countdownBeep()
      speak(speechSupported() ? 'Voice on' : '')
      setAudioHint(speechSupported() ? 'Voice + Beeps on' : 'Voice not supported here, beeps on')
    } else if (next === 'beeps') {
      stopSpeech()
      goTone()
      setAudioHint('Beeps only')
    } else {
      stopSpeech()
      setAudioHint('Sound off')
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

  const togglePause = () => {
    unlockAudio()
    setPaused((p) => !p)
  }
  const skip = () => {
    unlockAudio()
    advance()
  }
  const controls = (
    <Transport
      color={seg.color}
      paused={paused}
      onBack={back}
      backDisabled={stepIdx === 0 && phase !== 'transition'}
      onToggle={togglePause}
      onSkip={skip}
    />
  )

  return (
    <div
      className={`safe-x fixed inset-0 z-50 flex flex-col text-slate-900 ${seg.kind === 'trampoline' ? 'with-banner' : ''}`}
      style={{ backgroundColor: '#f8fafc', backgroundImage: `linear-gradient(180deg, ${seg.color}30 0%, #f8fafc00 55%)` }}
    >
      {/* Top bar */}
      <div className="mx-auto flex w-full max-w-5xl shrink-0 items-center gap-3 px-4 pt-[max(env(safe-area-inset-top),0.75rem)]">
        <button
          onClick={onExit}
          className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-white/90 shadow-sm ring-1 ring-black/5"
          aria-label="Close player"
        >
          <X size={22} />
        </button>
        <div className="flex min-w-0 flex-1 items-center gap-2.5">
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl text-white" style={{ backgroundColor: seg.color }}>
            <BlockIcon name={seg.icon} size={18} />
          </span>
          {/* Max two short lines, so a long name never makes the header tall. */}
          <div className="line-clamp-2 min-w-0 text-sm font-extrabold leading-tight [overflow-wrap:anywhere] sm:text-[15px]">{seg.title}</div>
        </div>
        <AudioToggle mode={audioMode} onClick={cycleAudio} />
      </div>

      {audioHint && (
        <div className="pointer-events-none absolute inset-x-0 top-[calc(max(env(safe-area-inset-top),0.75rem)+3.5rem)] z-10 flex justify-center px-4">
          <div className="rounded-full bg-slate-900/90 px-4 py-2 text-sm font-bold text-white shadow-lg" role="status">
            {audioHint}
          </div>
        </div>
      )}

      {/* Step progress (with "Block X/Y" on the same row) */}
      <div className="mx-auto mt-2.5 flex w-full max-w-5xl shrink-0 items-center gap-1.5 px-4">
        {segments.length > 1 && (
          <span className="mr-1 shrink-0 text-[11px] font-extrabold uppercase tracking-wide text-slate-500">
            Block {segIdx + 1}/{segments.length}
          </span>
        )}
        {steps.map((s, i) => {
          const done = phase === 'complete' || i < stepIdx || (i === stepIdx && phase === 'transition')
          const active = i === stepIdx && phase === 'work'
          return (
            <div key={s.key} className="h-1.5 flex-1 overflow-hidden rounded-full bg-black/10">
              <div
                className="h-full rounded-full transition-[width] duration-100 ease-linear"
                style={{ width: done ? '100%' : active ? `${pct * 100}%` : '0%', backgroundColor: seg.color }}
              />
            </div>
          )
        })}
      </div>

      {seg.kind === 'trampoline' && phase !== 'complete' && <TrampolineBanner />}

      {phase === 'complete' ? (
        <div className="min-h-0 flex-1 overflow-y-auto">
          <CompleteView seg={seg} isLastSeg={isLastSeg} count={segments.length} next={segments[segIdx + 1]} onNext={nextBlock} onDone={onExit} />
        </div>
      ) : (
        <>
          {/* Content. Portrait: visual circle, timer badge, then text that scrolls above the dock.
              Landscape: circle with the timer badge + controls beside it, text on the right. */}
          <div className="mx-auto grid min-h-0 w-full max-w-5xl flex-1 grid-cols-1 landscape:grid-cols-[auto_minmax(0,1fr)] landscape:gap-6 landscape:px-4">
            <div className="flex flex-col items-center justify-center gap-3 pt-3 landscape:flex-row landscape:gap-4 landscape:py-3">
              <Ring pct={pct} color={phase === 'work' ? seg.color : '#94a3b8'} paused={paused}>
                <MovementVisual
                  id={shown.drillId}
                  videoSrc={shown.videoSrc}
                  color={seg.color}
                  animate={!paused}
                />
              </Ring>
              <div className="flex flex-col items-center gap-3">
                <TimerBadge phase={phase} paused={paused} remaining={remaining} side={shown.side} color={seg.color} />
                <div className="hidden landscape:block">{controls}</div>
              </div>
            </div>

            <div className="min-h-0 overflow-y-auto overscroll-contain px-5 pb-8 pt-4 landscape:flex landscape:flex-col landscape:px-0 landscape:py-4">
              <div className="mx-auto w-full max-w-xl text-center landscape:my-auto landscape:text-left">
                {phase !== 'work' && (
                  <div className="mb-1.5 text-sm font-bold uppercase tracking-wide text-slate-500">
                    {phase === 'transition' && step.drillId === nextStep?.drillId ? '↔ Switch sides' : 'Up next'}
                  </div>
                )}
                <h2 className="player-title font-black text-balance">{shown.name}</h2>
                {shown.reps && (
                  <div className="mt-2.5 flex flex-wrap justify-center gap-2 landscape:justify-start">
                    <Badge color="#64748b">about {shown.reps} reps</Badge>
                  </div>
                )}
                <p className="mt-3 text-base leading-relaxed text-slate-600 md:text-lg">{shown.description}</p>
                <ul className="mt-4 space-y-2">
                  {shown.cues.map((c) => (
                    <li
                      key={c}
                      className="flex items-start gap-2.5 rounded-2xl bg-white/95 px-4 py-3 text-left font-semibold leading-snug shadow-sm ring-1 ring-black/5 md:py-3.5 md:text-lg"
                    >
                      <CheckCircle2 size={20} className="mt-px shrink-0" style={{ color: seg.color }} />
                      <span>{c}</span>
                    </li>
                  ))}
                </ul>
                {phase !== 'work' && (
                  <p className="mt-4 flex items-start justify-center gap-2 text-left text-sm font-semibold leading-snug text-amber-700 landscape:justify-start">
                    <ShieldAlert size={16} className="mt-0.5 shrink-0" />
                    <span>{phase === 'prestart' ? seg.safety : 'Change position slowly and safely.'}</span>
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Portrait dock: its own row, so it can never cover the cues above. */}
          <div className="shrink-0 border-t border-black/5 bg-white/85 pb-[max(env(safe-area-inset-bottom),0.75rem)] pt-3 backdrop-blur-xl landscape:hidden">
            {controls}
          </div>
        </>
      )}
    </div>
  )
}

// Always on screen during trampoline workouts.
function TrampolineBanner() {
  return (
    <div className="mx-auto mt-2 w-full max-w-5xl shrink-0 px-4">
      <div className="flex items-center gap-2 rounded-xl bg-amber-100 px-3 py-1.5 text-[12px] font-bold leading-snug text-amber-900 ring-1 ring-amber-300/60 sm:text-[13px]">
        <ShieldAlert size={15} className="shrink-0" />
        <span>One jumper at a time • Enclosure net zipped • Dry mat • Upright &amp; seat/knee control only</span>
      </div>
    </div>
  )
}

function AudioToggle({ mode, onClick }) {
  const style = {
    voice: 'bg-indigo-600 text-white ring-indigo-700/20',
    beeps: 'bg-white text-slate-800 ring-black/10',
    off: 'bg-slate-200 text-slate-500 ring-black/5',
  }[mode]
  const label = { voice: 'Voice', beeps: 'Beeps', off: 'Off' }[mode]
  return (
    <button
      onClick={onClick}
      className={`flex h-11 shrink-0 items-center gap-1.5 rounded-full px-3.5 text-sm font-extrabold shadow-sm ring-1 transition-colors ${style}`}
      aria-label={`Sound: ${AUDIO_MODE_LABEL[mode]}. Tap to change.`}
      title="Tap to switch: Voice + Beeps, Beeps only, Off"
    >
      {mode === 'voice' ? <MessageCircle size={18} /> : mode === 'beeps' ? <Volume2 size={18} /> : <VolumeX size={18} />}
      {label}
    </button>
  )
}

function Transport({ color, paused, onBack, backDisabled, onToggle, onSkip }) {
  return (
    <div className="flex items-center justify-center gap-7 landscape:gap-5">
      <CtrlButton label="Back" onClick={onBack} disabled={backDisabled}>
        <SkipBack size={24} />
      </CtrlButton>
      <button
        onClick={onToggle}
        className="grid h-20 w-20 place-items-center rounded-full text-white shadow-xl active:scale-95 landscape:h-[4.5rem] landscape:w-[4.5rem]"
        style={{ backgroundColor: color }}
        aria-label={paused ? 'Resume' : 'Pause'}
      >
        {paused ? <Play size={36} fill="currentColor" className="ml-1" /> : <Pause size={36} fill="currentColor" />}
      </button>
      <CtrlButton label="Skip" onClick={onSkip}>
        <SkipForward size={24} />
      </CtrlButton>
    </div>
  )
}

// The big circle: movement visual inside, a thin progress ring around the outside edge
// so it never covers the body pose.
function Ring({ pct, color, paused, children }) {
  const r = 57
  const c = 2 * Math.PI * r
  return (
    <div className="player-ring relative shrink-0">
      <svg viewBox="0 0 120 120" className="absolute inset-0 h-full w-full -rotate-90" aria-hidden="true">
        <circle cx="60" cy="60" r={r} fill="none" stroke="#e2e8f0" strokeWidth="5" />
        <circle
          cx="60"
          cy="60"
          r={r}
          fill="none"
          stroke={color}
          strokeWidth="5"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - pct)}
          style={{ transition: 'stroke-dashoffset 100ms linear' }}
        />
      </svg>
      <div
        className={`absolute inset-[6.5%] overflow-hidden rounded-full bg-white shadow-inner ring-1 ring-black/5 transition-opacity ${paused ? 'opacity-50' : ''}`}
      >
        {children}
      </div>
    </div>
  )
}

const PHASE_BADGE = { prestart: 'Get into position', work: 'Go!', transition: 'Up next' }

function TimerBadge({ phase, paused, remaining, side, color }) {
  const active = phase === 'work' && !paused
  return (
    <div
      className="flex items-center gap-3 rounded-2xl px-4 py-2 shadow-md ring-1 ring-black/5 landscape:flex-col landscape:gap-1 landscape:px-5 landscape:py-3"
      style={{ backgroundColor: active ? color : '#fff', color: active ? '#fff' : '#0f172a' }}
      role="timer"
      aria-live="off"
    >
      <span className={`text-xs font-extrabold uppercase tracking-widest ${active ? 'text-white/85' : 'text-slate-500'}`}>
        {paused ? 'Paused' : PHASE_BADGE[phase]}
      </span>
      <span className="player-time font-black tabular-nums leading-none">{formatClock(remaining / 1000)}</span>
      {side && (
        <span
          className="rounded-full px-2.5 py-1 text-xs font-extrabold"
          style={{ backgroundColor: active ? 'rgba(255,255,255,0.22)' : color, color: '#fff' }}
        >
          {side}
        </span>
      )}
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
      <span className="grid h-14 w-14 place-items-center rounded-full bg-white shadow-md ring-1 ring-black/5 active:scale-95">{children}</span>
      {label}
    </button>
  )
}

function CompleteView({ seg, isLastSeg, count, next, onNext, onDone }) {
  return (
    <div className="mx-auto flex min-h-full w-full max-w-md flex-col items-center justify-center px-6 py-8 text-center landscape:max-w-3xl landscape:flex-row landscape:gap-10 landscape:text-left">
      <div className="flex flex-col items-center landscape:items-start">
        <div className="grid h-24 w-24 place-items-center rounded-full text-white shadow-xl" style={{ backgroundColor: seg.color }}>
          <Trophy size={48} />
        </div>
        <h2 className="mt-5 text-3xl font-black leading-tight">
          {seg.kind === 'prep'
            ? 'Body prep done!'
            : seg.kind === 'stretch'
              ? 'Stretch complete!'
              : seg.kind === 'trampoline'
              ? 'Workout complete!'
              : seg.kind === 'custom' || (isLastSeg && count > 1)
                ? 'Routine complete!'
                : 'Block complete!'}
        </h2>
        <p className="mt-2 leading-relaxed text-slate-600">
          {seg.steps.length} movements · {formatMinutes(seg.durationSec)} · added to today&apos;s streak 🔥
        </p>
      </div>
      <div className="mt-8 w-full space-y-3 pb-[env(safe-area-inset-bottom)] landscape:mt-0 landscape:max-w-xs">
        {next && (
          <button
            onClick={onNext}
            className="flex min-h-16 w-full items-center justify-center gap-3 rounded-2xl px-4 py-4 text-lg font-extrabold text-white shadow-lg active:scale-[0.98]"
            style={{ backgroundColor: next.color }}
          >
            <BlockIcon name={next.icon} size={22} /> Next: {next.short} <ArrowRight size={22} />
          </button>
        )}
        <button
          onClick={onDone}
          className={`min-h-16 w-full rounded-2xl py-4 text-lg font-extrabold active:scale-[0.98] ${next ? 'bg-white text-slate-700 shadow-sm ring-1 ring-slate-200' : 'bg-slate-900 text-white shadow-lg'}`}
        >
          Done
        </button>
      </div>
    </div>
  )
}
