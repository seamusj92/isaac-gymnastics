import { useEffect, useState } from 'react'
import { Delete, Lock, X } from 'lucide-react'
import { useProgress } from '../state/progress-context'

// 4-digit Parent PIN keypad. With no PIN saved yet it asks a parent to create one (twice).
// It's a kid-proof lock for this device, not a password.
export default function ParentGate({ title = 'Parent check', reason, onSuccess, onCancel, forceCreate = false }) {
  const { state, updateSettings } = useProgress()
  const saved = state.settings.parentPin
  const [mode, setMode] = useState(saved && !forceCreate ? 'enter' : 'create') // enter | create | confirm
  const [first, setFirst] = useState('')
  const [pin, setPin] = useState('')
  const [error, setError] = useState(null)
  const [fails, setFails] = useState(0)
  const [lockedUntil, setLockedUntil] = useState(0)
  const [now, setNow] = useState(() => Date.now())

  const locked = lockedUntil > now
  useEffect(() => {
    if (!locked) return
    const t = setInterval(() => setNow(Date.now()), 500)
    return () => clearInterval(t)
  }, [locked])

  const submit = (value) => {
    if (mode === 'enter') {
      if (value === saved) return onSuccess()
      const n = fails + 1
      setFails(n)
      setPin('')
      if (n >= 5) {
        setLockedUntil(Date.now() + 30000)
        setNow(Date.now())
        setFails(0)
        setError('Too many tries. Wait 30 seconds.')
      } else setError('That PIN isn’t right. Try again.')
    } else if (mode === 'create') {
      setFirst(value)
      setPin('')
      setMode('confirm')
      setError(null)
    } else {
      if (value === first) {
        updateSettings({ parentPin: value })
        onSuccess()
      } else {
        setMode('create')
        setFirst('')
        setPin('')
        setError('Those didn’t match. Start again.')
      }
    }
  }

  const press = (d) => {
    if (locked) return
    setError(null)
    const next = (pin + d).slice(0, 4)
    setPin(next)
    if (next.length === 4) setTimeout(() => submit(next), 120)
  }

  const heading = mode === 'enter' ? title : mode === 'create' ? 'Create a Parent PIN' : 'Type the PIN again'
  const sub =
    mode === 'enter'
      ? reason || 'Mum or Dad: enter your 4-digit PIN.'
      : mode === 'create'
        ? forceCreate
          ? 'Pick a new 4-digit PIN.'
          : 'Pick 4 digits that Mum and Dad will remember. It unlocks points, treats and check-ins.'
        : 'Just to be sure.'

  return (
    <div className="fixed inset-0 z-[70] flex items-end justify-center bg-slate-900/50 p-3 sm:items-center" role="dialog" aria-modal="true" aria-label={heading}>
      <div className="w-full max-w-xs rounded-3xl bg-white p-5 pb-[max(env(safe-area-inset-bottom),1.25rem)] shadow-2xl">
        <div className="flex items-start gap-3">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-indigo-50 text-indigo-600">
            <Lock size={22} />
          </span>
          <div className="min-w-0 flex-1">
            <h3 className="text-lg font-black leading-tight">{heading}</h3>
            <p className="mt-0.5 text-sm leading-snug text-slate-500">{sub}</p>
          </div>
          <button onClick={onCancel} className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-slate-100" aria-label="Cancel">
            <X size={20} />
          </button>
        </div>

        <div className={`my-5 flex justify-center gap-3 ${error ? 'animate-[shake_0.3s]' : ''}`} aria-live="polite">
          {[0, 1, 2, 3].map((i) => (
            <span key={i} className={`h-4 w-4 rounded-full ${i < pin.length ? 'bg-indigo-600' : 'bg-slate-200'}`} />
          ))}
        </div>
        <p className="-mt-2 mb-3 min-h-5 text-center text-sm font-semibold text-rose-600">
          {locked ? `Locked for ${Math.ceil((lockedUntil - now) / 1000)}s` : error}
        </p>

        <div className="grid grid-cols-3 gap-2">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((d) => (
            <Key key={d} onClick={() => press(d)} disabled={locked}>
              {d}
            </Key>
          ))}
          <span />
          <Key onClick={() => press('0')} disabled={locked}>
            0
          </Key>
          <Key onClick={() => setPin((p) => p.slice(0, -1))} disabled={locked} label="Delete">
            <Delete size={22} />
          </Key>
        </div>
      </div>
    </div>
  )
}

function Key({ onClick, disabled, label, children }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      className="grid min-h-14 place-items-center rounded-2xl bg-slate-100 text-2xl font-black text-slate-800 active:scale-95 active:bg-slate-200 disabled:opacity-40"
    >
      {children}
    </button>
  )
}
