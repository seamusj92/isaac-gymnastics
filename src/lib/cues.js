// Audio cues for the guided player: Web Audio beeps, spoken announcements, screen wake lock.
//
// iOS Safari only plays Web Audio and speech that were first started inside a user tap,
// so call unlockAudio() directly from the Start button's click handler.

let ctx = null
let voice = null
let speechPrimed = false
let _liveUtterance = null // keep a reference: Chrome can garbage-collect and cut off utterances
let speakTimer = null

const synthOf = () => (typeof window !== 'undefined' ? window.speechSynthesis : null)

// Voices load asynchronously on Chrome/Android; pick one as soon as they arrive.
if (synthOf()) {
  const onVoices = () => {
    voice = pickVoice() || voice
  }
  if (synthOf().addEventListener) synthOf().addEventListener('voiceschanged', onVoices)
  else synthOf().onvoiceschanged = onVoices
}

export const AUDIO_MODES = ['voice', 'beeps', 'off']
export const AUDIO_MODE_LABEL = { voice: 'Voice + Beeps', beeps: 'Beeps only', off: 'Sound off' }

function pickVoice() {
  const synth = window.speechSynthesis
  if (!synth) return null
  const voices = synth.getVoices()
  if (!voices.length) return null
  const en = voices.filter((v) => v.lang?.toLowerCase().startsWith('en'))
  // Prefer a natural local English voice, falling back to anything English.
  return (
    en.find((v) => /samantha|karen|daniel|google us english|aria|jenny/i.test(v.name)) ||
    en.find((v) => v.localService) ||
    en[0] ||
    voices[0]
  )
}

export function unlockAudio() {
  // 1) Web Audio: create/resume inside the gesture, and play a silent buffer to fully unlock iOS.
  try {
    const AC = window.AudioContext || window.webkitAudioContext
    if (AC) {
      if (!ctx) ctx = new AC()
      if (ctx.state !== 'running') ctx.resume()
      const buf = ctx.createBuffer(1, 1, 22050)
      const src = ctx.createBufferSource()
      src.buffer = buf
      src.connect(ctx.destination)
      src.start(0)
    }
  } catch {
    ctx = null
  }

  // 2) Speech: a silent utterance spoken inside the gesture unlocks later speech on iOS.
  //    Done once per page load, and never with cancel(), so it can't cut off an announcement.
  try {
    const synth = synthOf()
    if (synth) {
      synth.resume() // un-sticks Chrome/Android if the engine was left paused
      voice = voice || pickVoice()
      if (!speechPrimed) {
        speechPrimed = true
        const u = new SpeechSynthesisUtterance(' ')
        u.volume = 0
        _liveUtterance = u
        synth.speak(u)
      }
    }
  } catch {
    // Speech not available; beeps still work.
  }
}

function tone(freq, ms, { type = 'square', volume = 0.25, at = 0 } = {}) {
  if (!ctx || ctx.state === 'closed') return
  // iOS can leave the context "interrupted" after a call or app switch; try to wake it.
  if (ctx.state !== 'running') ctx.resume().catch(() => {})
  const t0 = ctx.currentTime + at
  const osc = ctx.createOscillator()
  const gain = ctx.createGain()
  osc.type = type
  osc.frequency.setValueAtTime(freq, t0)
  // Quick attack + decay: loud and crisp without clicks.
  gain.gain.setValueAtTime(0.0001, t0)
  gain.gain.exponentialRampToValueAtTime(volume, t0 + 0.01)
  gain.gain.setValueAtTime(volume, t0 + ms / 1000 - 0.04)
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + ms / 1000)
  osc.connect(gain).connect(ctx.destination)
  osc.start(t0)
  osc.stop(t0 + ms / 1000 + 0.02)
}

// 3 / 2 / 1 countdown tick: short, clear, identical pitch.
export function countdownBeep() {
  tone(880, 160, { type: 'square', volume: 0.22 })
}

// 0 into a movement: rising two-note "go!" chirp, longer and higher than the ticks.
export function goTone() {
  tone(1046, 140, { type: 'square', volume: 0.25 })
  tone(1568, 320, { type: 'square', volume: 0.28, at: 0.14 })
}

// 0 at the end of a movement: falling two-note "done" tone, so it's different from "go".
export function finishTone() {
  tone(1318, 160, { type: 'triangle', volume: 0.35 })
  tone(880, 320, { type: 'triangle', volume: 0.35, at: 0.16 })
}

// Bright arpeggio for a finished block.
export function celebrateTone() {
  ;[784, 988, 1175, 1568].forEach((f, i) => tone(f, 180, { type: 'triangle', volume: 0.3, at: i * 0.12 }))
}

export function speak(text) {
  const synth = synthOf()
  if (!synth || !text) return
  try {
    clearTimeout(speakTimer)
    const say = () => {
      const u = new SpeechSynthesisUtterance(text)
      voice = voice || pickVoice()
      if (voice) u.voice = voice
      u.lang = voice?.lang || 'en-US'
      u.rate = 0.95
      u.pitch = 1.05
      u.volume = 1
      _liveUtterance = u
      synth.resume()
      synth.speak(u)
    }
    // Only interrupt when something is actually playing, then give the engine a beat:
    // speak() straight after cancel() is silently dropped on some Android and iOS versions.
    if (synth.speaking || synth.pending) {
      synth.cancel()
      speakTimer = setTimeout(say, 120)
    } else {
      say()
    }
  } catch {
    // ignore
  }
}

export function stopSpeech() {
  clearTimeout(speakTimer)
  try {
    const synth = synthOf()
    if (synth && (synth.speaking || synth.pending)) synth.cancel()
  } catch {
    // ignore
  }
}

export function speechSupported() {
  return !!synthOf()
}

export async function requestWakeLock() {
  try {
    if ('wakeLock' in navigator) return await navigator.wakeLock.request('screen')
  } catch {
    // Not supported or denied; the player still works.
  }
  return null
}
