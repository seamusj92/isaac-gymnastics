// "Install app" support. Chromium fires `beforeinstallprompt` once, often before React has
// mounted, so it is captured here at startup (imported from main.jsx) and shared via a hook.
import { useEffect, useState } from 'react'

let deferred = null
let installedNow = false
const listeners = new Set()
const notify = () => listeners.forEach((fn) => fn())

if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault() // keep the browser's own mini-bar away; we show our own button
    deferred = e
    notify()
  })
  window.addEventListener('appinstalled', () => {
    deferred = null
    installedNow = true
    notify()
  })
}

export function isStandalone() {
  if (typeof window === 'undefined') return false
  return (
    installedNow ||
    window.matchMedia?.('(display-mode: standalone)').matches ||
    window.matchMedia?.('(display-mode: fullscreen)').matches ||
    window.navigator.standalone === true
  )
}

// iPhone, iPod and iPad (iPadOS reports itself as a Mac with touch).
export function isIOS() {
  if (typeof navigator === 'undefined') return false
  const ua = navigator.userAgent || ''
  return /iPhone|iPad|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
}

export const isIPad = () => isIOS() && !/iPhone|iPod/.test(navigator.userAgent || '')

export function useInstall() {
  const [, setTick] = useState(0)
  useEffect(() => {
    const fn = () => setTick((t) => t + 1)
    listeners.add(fn)
    const mq = window.matchMedia?.('(display-mode: standalone)')
    mq?.addEventListener?.('change', fn)
    return () => {
      listeners.delete(fn)
      mq?.removeEventListener?.('change', fn)
    }
  }, [])

  const installed = isStandalone()
  const ios = isIOS()
  return {
    installed,
    ios,
    canPrompt: !installed && !!deferred,
    // Android / Chromium: the real one-tap install dialog. Resolves to true if accepted.
    async promptInstall() {
      const e = deferred
      if (!e) return false
      deferred = null
      notify()
      e.prompt()
      const choice = await e.userChoice.catch(() => null)
      return choice?.outcome === 'accepted'
    },
  }
}
