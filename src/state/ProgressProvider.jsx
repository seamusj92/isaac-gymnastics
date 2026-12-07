import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { ProgressContext } from './progress-context'
import { createDefaultState, loadState, saveState, todayKey } from '../lib/storage'
import { currentBelt } from '../lib/progress'
import { celebrateBelt, celebrateMastery } from '../lib/celebrate'

function newId() {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36)
}

export function ProgressProvider({ children }) {
  const [state, setState] = useState(loadState)
  const [toast, setToast] = useState(null)

  useEffect(() => {
    saveState(state)
  }, [state])

  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(null), 3500)
    return () => clearTimeout(t)
  }, [toast])

  // Side effects (confetti, toasts) run outside the state updater so StrictMode doesn't double them.
  const stateRef = useRef(state)
  useEffect(() => {
    stateRef.current = state
  }, [state])

  const setStatus = useCallback((skillId, status) => {
    const prev = stateRef.current
    const old = prev.skills[skillId] || { status: 'not_started', practiceCount: 0 }
    if (old.status === status) return
    const next = {
      ...prev,
      skills: {
        ...prev.skills,
        [skillId]: {
          ...old,
          status,
          masteredAt: status === 'mastered' ? new Date().toISOString() : null,
        },
      },
    }
    stateRef.current = next
    setState(next)
    if (status === 'mastered') {
      const beltBefore = currentBelt(prev)
      const beltAfter = currentBelt(next)
      if (beltAfter.id !== beltBefore.id) {
        celebrateBelt(beltAfter.color)
        setToast({ kind: 'belt', text: `New ${beltAfter.name}! Phase complete!` })
      } else {
        celebrateMastery()
        setToast({ kind: 'mastery', text: 'Skill mastered! Amazing work!' })
      }
    }
  }, [])

  const logPractice = useCallback((skillId) => {
    setState((prev) => {
      const old = prev.skills[skillId] || { status: 'not_started', practiceCount: 0 }
      const status = old.status === 'not_started' ? 'learning' : old.status
      return {
        ...prev,
        skills: {
          ...prev.skills,
          [skillId]: {
            ...old,
            status,
            practiceCount: (old.practiceCount || 0) + 1,
            lastPracticed: new Date().toISOString(),
          },
        },
        sessions: [
          ...prev.sessions,
          { id: newId(), date: todayKey(), at: new Date().toISOString(), type: 'skill', skillIds: [skillId], durationSec: null },
        ],
      }
    })
    setToast({ kind: 'practice', text: 'Practice logged! 💪' })
  }, [])

  // Logs a completed guided block / body-prep segment. Counts toward the streak.
  const logSession = useCallback(({ type, title = null, blockIds = [], skillIds = [], durationSec = null }) => {
    setState((prev) => ({
      ...prev,
      sessions: [
        ...prev.sessions,
        { id: newId(), date: todayKey(), at: new Date().toISOString(), type, title, blockIds, skillIds, durationSec },
      ],
    }))
  }, [])

  const updateSettings = useCallback((patch) => {
    setState((prev) => ({ ...prev, settings: { ...prev.settings, ...patch } }))
  }, [])

  // Custom routines: upsert by id, newest first.
  const saveRoutine = useCallback((routine) => {
    const now = new Date().toISOString()
    const r = { ...routine, id: routine.id || `r-${newId()}`, createdAt: routine.createdAt || now, updatedAt: now }
    setState((prev) => {
      const list = prev.customRoutines || []
      const exists = list.some((x) => x.id === r.id)
      return { ...prev, customRoutines: exists ? list.map((x) => (x.id === r.id ? r : x)) : [r, ...list] }
    })
    return r
  }, [])

  const deleteRoutine = useCallback((id) => {
    setState((prev) => ({ ...prev, customRoutines: (prev.customRoutines || []).filter((x) => x.id !== id) }))
  }, [])

  const updateProfile = useCallback((patch) => {
    setState((prev) => ({ ...prev, profile: { ...prev.profile, ...patch } }))
  }, [])

  const replaceState = useCallback((next) => setState(next), [])
  const resetAll = useCallback(() => setState(createDefaultState()), [])

  const value = useMemo(
    () => ({ state, setStatus, logPractice, logSession, saveRoutine, deleteRoutine, updateProfile, updateSettings, replaceState, resetAll, toast, setToast }),
    [state, setStatus, logPractice, logSession, saveRoutine, deleteRoutine, updateProfile, updateSettings, replaceState, resetAll, toast],
  )

  return <ProgressContext.Provider value={value}>{children}</ProgressContext.Provider>
}
