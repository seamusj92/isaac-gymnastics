import { useState } from 'react'
import { CheckCircle2, Download, MoreVertical, Share, SquarePlus, X } from 'lucide-react'
import { isIPad, useInstall } from '../lib/install'
import { useProgress } from '../state/progress-context'

// Install card for the Me tab. Hidden completely once the app runs from the home screen.
export default function InstallCard() {
  const { installed, ios, canPrompt, promptInstall } = useInstall()
  const { setToast } = useProgress()
  const [guide, setGuide] = useState(false)
  if (installed) return null

  const install = async () => {
    if (await promptInstall()) setToast({ kind: 'practice', text: 'Installed! Find it on your home screen 📲' })
  }

  return (
    <section className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200/80">
      <div className="flex items-start gap-3">
        <img src="/pwa-192x192.png" alt="" className="h-12 w-12 shrink-0 rounded-xl shadow-sm" />
        <div className="min-w-0">
          <h3 className="font-extrabold">Put the app on your home screen</h3>
          <p className="mt-0.5 text-xs text-slate-500">Opens full screen like a normal app and works offline. Progress stays on this device.</p>
        </div>
      </div>
      {canPrompt ? (
        <button onClick={install} className="mt-3 flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl bg-indigo-600 font-bold text-white active:scale-[0.98]">
          <Download size={18} /> Install App (1-Tap)
        </button>
      ) : ios ? (
        <button onClick={() => setGuide(true)} className="mt-3 flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl bg-indigo-600 font-bold text-white active:scale-[0.98]">
          <SquarePlus size={18} /> Add to Home Screen
        </button>
      ) : (
        <p className="mt-3 flex items-start gap-2 rounded-2xl bg-slate-50 p-3 text-sm text-slate-600">
          <MoreVertical size={18} className="mt-0.5 shrink-0" />
          <span>
            Open your browser menu and choose <b>Install app</b> or <b>Add to Home screen</b>. In Chrome on a phone, the menu is the ⋮ button at the top.
          </span>
        </p>
      )}
      {guide && <IosGuide onClose={() => setGuide(false)} />}
    </section>
  )
}

// Small dismissible pill for the bottom of Today. Only shows when an install is actually possible.
export function InstallPill({ className = '' }) {
  const { installed, ios, canPrompt, promptInstall } = useInstall()
  const { state, updateSettings } = useProgress()
  const [guide, setGuide] = useState(false)
  if (installed || state.settings.installPillDismissed || !(canPrompt || ios)) return null

  return (
    <div className={`flex justify-center ${className}`}>
      <div className="flex max-w-full items-center gap-1 rounded-full bg-white py-1 pl-1 pr-1 shadow-sm ring-1 ring-slate-200/80">
        <button
          onClick={() => (canPrompt ? promptInstall() : setGuide(true))}
          className="flex min-h-10 min-w-0 items-center gap-2 rounded-full px-3 text-sm font-bold text-indigo-700 active:scale-[0.98]"
        >
          <img src="/pwa-192x192.png" alt="" className="h-6 w-6 shrink-0 rounded-md" />
          <span className="truncate">{canPrompt ? 'Install the app' : 'Add to Home Screen'}</span>
        </button>
        <button
          onClick={() => updateSettings({ installPillDismissed: true })}
          className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-slate-400 hover:bg-slate-100"
          aria-label="Hide install reminder"
        >
          <X size={16} />
        </button>
      </div>
      {guide && <IosGuide onClose={() => setGuide(false)} />}
    </div>
  )
}

// iOS can't install from a button, so show the two Safari steps.
function IosGuide({ onClose }) {
  const ipad = isIPad()
  const steps = [
    {
      icon: <Share size={26} />,
      title: 'Tap the Share button',
      text: ipad ? 'It’s at the top of Safari, next to the address bar.' : 'It’s at the bottom of Safari (a square with an arrow).',
    },
    { icon: <SquarePlus size={26} />, title: 'Tap “Add to Home Screen”', text: 'Scroll down the list if you don’t see it, then tap Add.' },
  ]
  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center bg-slate-900/40 p-3 sm:items-center" onClick={onClose} role="dialog" aria-modal="true" aria-label="Add to Home Screen">
      <div className="w-full max-w-sm rounded-3xl bg-white p-5 pb-[max(env(safe-area-inset-bottom),1.25rem)] shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center gap-3">
          <img src="/pwa-192x192.png" alt="" className="h-11 w-11 rounded-xl" />
          <h3 className="min-w-0 flex-1 text-lg font-black leading-tight">Add to Home Screen</h3>
          <button onClick={onClose} className="grid h-10 w-10 place-items-center rounded-full bg-slate-100" aria-label="Close">
            <X size={20} />
          </button>
        </div>
        <ol className="mt-4 space-y-3">
          {steps.map((s, i) => (
            <li key={i} className="flex items-center gap-3 rounded-2xl bg-slate-50 p-3 ring-1 ring-slate-200/70">
              <span className="relative grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-white text-sky-600 shadow-sm ring-1 ring-slate-200">
                {s.icon}
                <span className="absolute -left-1.5 -top-1.5 grid h-5 w-5 place-items-center rounded-full bg-indigo-600 text-[11px] font-black text-white">{i + 1}</span>
              </span>
              <span className="min-w-0">
                <span className="block font-extrabold leading-tight">{s.title}</span>
                <span className="block text-sm leading-snug text-slate-500">{s.text}</span>
              </span>
            </li>
          ))}
        </ol>
        <p className="mt-3 flex items-center gap-1.5 text-xs font-semibold text-slate-500">
          <CheckCircle2 size={14} className="text-emerald-500" /> Then open Isaac&apos;s Gymnastics from the new home screen icon.
        </p>
        <button onClick={onClose} className="mt-4 min-h-12 w-full rounded-2xl bg-slate-900 font-bold text-white">
          Got it
        </button>
      </div>
    </div>
  )
}
