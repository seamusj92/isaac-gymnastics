import { useState } from 'react'
import { ProgressProvider } from './state/ProgressProvider'
import ProfileHeader from './components/ProfileHeader'
import BottomNav from './components/BottomNav'
import SkillDetail from './components/SkillDetail'
import BlockPlayer from './components/BlockPlayer'
import Toast from './components/Toast'
import HomeScreen from './screens/HomeScreen'
import RoadmapScreen from './screens/RoadmapScreen'
import PracticeScreen from './screens/PracticeScreen'
import MeScreen from './screens/MeScreen'
import { customSegment, prepSegment, stretchSegment, routineSegments, shuffleTrampolineSegment, trampolineSegment } from './lib/routine'
import { unlockAudio } from './lib/cues'
import PoseGallery from './components/PoseGallery'
import MuscleExplorer from './components/MuscleExplorer'
import { useProgress } from './state/progress-context'

export default function App() {
  if (typeof window !== 'undefined' && window.location.hash.startsWith('#poses')) return <PoseGallery />
  return (
    <ProgressProvider>
      <Shell />
    </ProgressProvider>
  )
}

function Shell() {
  const { state } = useProgress()
  const [tab, setTab] = useState('home')
  const [skillId, setSkillId] = useState(null)
  const [player, setPlayer] = useState(null) // { key, segments }
  const [mapOpen, setMapOpen] = useState(false)
  const openMap = () => setMapOpen(true)

  const openSkill = (id) => {
    setSkillId(id)
    window.scrollTo(0, 0)
  }

  const changeTab = (t) => {
    setTab(t)
    window.scrollTo(0, 0)
  }

  // Called directly from tap handlers so iOS unlocks audio for the beeps.
  const start = (segments) => {
    unlockAudio()
    setPlayer({ key: Date.now(), segments })
  }
  const play = {
    // "Mix up the moves" shuffles inside each block; blocks always stay in 1 → 2 → 3 order.
    routine: (blockIds) => start(routineSegments(blockIds, { shuffle: !!state.settings.shuffleBlocks })),
    prep: (id) => start([prepSegment(id)]),
    trampoline: (id) => start([trampolineSegment(id)]),
    trampolineShuffle: () => start([shuffleTrampolineSegment()]),
    custom: (routine) => start([customSegment(routine)]),
    stretch: (zoneId) => start([stretchSegment(zoneId)]),
  }

  return (
    <div className="min-h-dvh bg-slate-50 pb-28 md:pb-32">
      <ProfileHeader />
      <main className="mx-auto w-full max-w-5xl px-4 py-5 md:px-8 md:py-8">
        {tab === 'home' && <HomeScreen onOpenSkill={openSkill} play={play} onOpenMap={openMap} />}
        {tab === 'roadmap' && <RoadmapScreen onOpenSkill={openSkill} />}
        {tab === 'practice' && <PracticeScreen onOpenSkill={openSkill} play={play} onOpenMap={openMap} />}
        {tab === 'me' && <MeScreen onOpenMap={openMap} />}
      </main>
      <BottomNav tab={tab} onChange={changeTab} />
      {skillId && <SkillDetail skillId={skillId} onClose={() => setSkillId(null)} onOpenSkill={openSkill} onStartPrep={play.prep} />}
      {/* The map stays open under the player, so Done returns to it. */}
      {mapOpen && <MuscleExplorer onClose={() => setMapOpen(false)} onStartStretch={play.stretch} />}
      {player && <BlockPlayer key={player.key} segments={player.segments} onExit={() => setPlayer(null)} />}
      <Toast />
    </div>
  )
}
