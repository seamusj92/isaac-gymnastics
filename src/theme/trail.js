// Trail themes: ALL journey styling lives here, so a new look (e.g. a Prehistoric Trail)
// is one more entry in TRAIL_THEMES. Progress and rewards logic never reads this file.
//
// To add a theme: copy `classic`, change the values, and add it to TRAIL_THEMES.
// settings.trailTheme picks it (defaults to 'classic').
import { useProgress } from '../state/progress-context'

export const TRAIL_THEMES = {
  classic: {
    id: 'classic',
    name: 'Classic',
    // Words used on the trail
    words: { trail: 'Journey', here: 'You are here', next: 'Next stop', belt: 'Belt camp', locked: 'Coming up' },
    // Path line
    path: { todo: '#cbd5e1', done: '#6366f1', width: 6, dash: '2 12' },
    // Stop styles by state: done | current | open | locked
    node: {
      done: { bg: '#4f46e5', ring: '#c7d2fe', text: '#ffffff' },
      current: { bg: '#ffffff', ring: '#6366f1', text: '#0f172a' },
      open: { bg: '#ffffff', ring: '#e2e8f0', text: '#0f172a' },
      locked: { bg: '#f1f5f9', ring: '#e2e8f0', text: '#94a3b8' },
    },
    // Icons (emoji keep it light; a themed set could use images)
    icons: { here: '🤸', lizardSmall: '🦎', lizardBig: '🐉', belt: '🎽' },
    // Serpent Trail (months): fog for months that haven't arrived, snake head and scale colours.
    serpent: {
      name: 'Serpent Trail',
      fog: '#1e293b',
      fogText: '#94a3b8',
      scales: 'rgb(255 255 255 / 0.28)',
      headEye: '#ffffff',
      tongue: '#e11d48',
      monthPrize: 'lizard', // the monthly prize drawing in components/Creatures.jsx
    },
    // Background behind a phase's stretch of trail
    phaseTint: (color) => `linear-gradient(180deg, ${color}14 0%, ${color}05 100%)`,
  },
}

export function getTrailTheme(id) {
  return TRAIL_THEMES[id] || TRAIL_THEMES.classic
}

export function useTrailTheme() {
  const { state } = useProgress()
  return getTrailTheme(state.settings.trailTheme)
}
