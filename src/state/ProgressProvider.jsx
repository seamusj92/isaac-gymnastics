import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { ProgressContext } from './progress-context'
import { createDefaultState, loadState, saveState, todayKey } from '../lib/storage'
import { currentBelt } from '../lib/progress'
import { celebrateBelt, celebrateMastery } from '../lib/celebrate'
import { addEntry, voidEntry, earnChore, earnSession, lifetimePoints, weekDays, weekKey, weekSummary } from '../lib/rewards'
import { lizardStatus, prizeById } from '../lib/serpent'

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

  // Commits a new state; celebrates when the points just crossed a Lizard Quest milestone.
  const commit = useCallback((next, fallbackToast) => {
    const before = stateRef.current.rewards
    stateRef.current = next
    setState(next)
    // Only points going UP can cross a milestone (not a parent editing the milestone numbers).
    const was = lizardStatus(before)
    const earned = lifetimePoints(next.rewards) > lifetimePoints(before)
    const crossed = earned && lizardStatus(next.rewards).find((l, i) => i === 0 && l.reached && !was[i].reached)
    if (crossed) {
      celebrateBelt(crossed.color || '#16a34a')
      setToast({ kind: 'belt', text: `${crossed.emoji} ${crossed.name} reached! Ask Mum or Dad to check it.` })
    } else if (fallbackToast) setToast(fallbackToast)
  }, [])

  // Logs a completed guided block / body-prep segment. Counts toward the streak, and the
  // first session of each day scores practice points (up to the weekly cap).
  const logSession = useCallback(
    ({ type, title = null, blockIds = [], skillIds = [], durationSec = null }) => {
      const prev = stateRef.current
      const rewards = earnSession(prev.rewards, title)
      const next = {
        ...prev,
        rewards,
        sessions: [...prev.sessions, { id: newId(), date: todayKey(), at: new Date().toISOString(), type, title, blockIds, skillIds, durationSec }],
      }
      const gained = lifetimePoints(rewards) - lifetimePoints(prev.rewards)
      commit(next, gained > 0 ? { kind: 'practice', text: `+${gained} points! ⭐` } : null)
    },
    [commit],
  )

  // ---- Points & rewards ----
  const changeRewards = useCallback(
    (fn, toastFor) => {
      const prev = stateRef.current
      const rewards = fn(prev.rewards)
      if (rewards === prev.rewards) return false
      commit({ ...prev, rewards }, toastFor?.(rewards, prev.rewards))
      return true
    },
    [commit],
  )

  const rewardActions = useMemo(
    () => ({
      earnChore: () =>
        changeRewards(earnChore, (a, b) => ({ kind: 'practice', text: `+${lifetimePoints(a) - lifetimePoints(b)} points for chores! 🧹` })),
      // Parent bonus (+) or deduction (-): a preset reason plus an optional custom note.
      adjustPoints: (pts, reason, note) =>
        changeRewards((r) => addEntry(r, { kind: 'adjust', delta: pts, reason: reason || (pts > 0 ? 'Bonus from a parent' : 'Points taken off'), note, source: 'parent' }), () => ({
          kind: 'practice',
          text: pts > 0 ? `+${pts} bonus points ⭐` : `${pts} points adjusted`,
        })),
      confirmWeek: (wk = weekKey()) =>
        changeRewards((r) => {
          const total = weekSummary(r, wk).total
          const at = new Date().toISOString()
          const date = wk === weekKey() ? todayKey() : weekDays(wk)[6]
          const logged = addEntry(r, { kind: 'confirm', reason: `Week checked by a parent: ${total} pts`, date })
          return { ...logged, confirmedWeeks: { ...r.confirmedWeeks, [wk]: { at, total } } }
        }, () => ({ kind: 'practice', text: 'Week confirmed ✅' })),
      redeemTreat: (treat, wk = weekKey()) =>
        changeRewards((r) => {
          if (weekSummary(r, wk).treatRedeemed) return r
          const date = wk === weekKey() ? todayKey() : weekDays(wk)[6]
          return addEntry(r, { kind: 'treat', reason: `${treat.emoji} ${treat.name} enjoyed`, date })
        }, () => ({ kind: 'mastery', text: `${treat.emoji} Enjoy your ${treat.name.toLowerCase()}!` })),
      redeemLizard: (id) =>
        changeRewards((r) => {
          const l = prizeById(r, id, stateRef.current.skills)
          if (!l?.reached || l.redeemed) return r
          const logged = addEntry(r, { kind: 'lizard', reason: `${l.emoji} ${l.name} redeemed`, ref: id })
          return { ...logged, lizards: { ...r.lizards, [id]: new Date().toISOString() } }
        }, () => ({ kind: 'belt', text: 'Prize redeemed! 🎉' })),
      // Undo a history entry: it stays in the log (struck through) but stops counting.
      // Undoing a lizard/dinosaur redemption also un-redeems that prize.
      voidEntry: (id, note) =>
        changeRewards((r) => {
          const e = r.ledger.find((x) => x.id === id)
          const lizards = e?.kind === 'lizard' && e.ref ? { ...r.lizards, [e.ref]: null } : r.lizards
          return { ...voidEntry(r, id, note), lizards }
        }, () => ({ kind: 'practice', text: 'Entry undone ↩️' })),
      // Season dinosaur: change its movement goal, or confirm the goal was met (parent check).
      setSeasonGoal: (seasonId, skillId) => changeRewards((r) => ({ ...r, seasonGoals: { ...r.seasonGoals, [seasonId]: skillId } })),
      confirmSeasonGoal: (seasonId, on) =>
        changeRewards((r) => {
          const goalConfirmed = { ...r.goalConfirmed, [seasonId]: on ? new Date().toISOString() : null }
          const logged = on ? addEntry(r, { kind: 'confirm', reason: 'Season movement goal confirmed by a parent' }) : r
          return { ...logged, goalConfirmed }
        }),
      setRewardSettings: (patch) => changeRewards((r) => ({ ...r, settings: { ...r.settings, ...patch } })),
      setTreats: (treats) => changeRewards((r) => ({ ...r, treats })),
    }),
    [changeRewards],
  )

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
    () => ({ state, setStatus, logPractice, logSession, saveRoutine, deleteRoutine, updateProfile, updateSettings, replaceState, resetAll, toast, setToast, rewards: rewardActions }),
    [state, setStatus, logPractice, logSession, saveRoutine, deleteRoutine, updateProfile, updateSettings, replaceState, resetAll, toast, rewardActions],
  )

  return <ProgressContext.Provider value={value}>{children}</ProgressContext.Provider>
}
