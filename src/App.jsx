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
import { prepSegment, routineSegments } from './lib/routine'
import { unlockAudio } from './lib/cues'
import PoseGallery from './components/PoseGallery'

export default function App() {
  if (typeof window !== 'undefined' && window.location.hash.startsWith('#poses')) return <PoseGallery />
  return (
    <ProgressProvider>
      <Shell />
    </ProgressProvider>
  )
}

function Shell() {
  const [tab, setTab] = useState('home')
  const [skillId, setSkillId] = useState(null)
  const [player, setPlayer] = useState(null) // { key, segments }

  const openSkill = (id) => {
    setSkillId(id)
    window.scrollTo(0, 0)
  }

  const changeTab = (t) => {
    setTab(t)
    window.scrollTo(0, 0)
  }

  // Called directly from tap handlers so iOS unlocks audio for the beeps.
  const play = {
    routine: (blockIds) => {
      unlockAudio()
      setPlayer({ key: Date.now(), segments: routineSegments(blockIds) })
    },
    prep: (id) => {
      unlockAudio()
      setPlayer({ key: Date.now(), segments: [prepSegment(id)] })
    },
  }

  return (
    <div className="min-h-dvh bg-slate-50 pb-28 md:pb-32">
      <ProfileHeader />
      <main className="mx-auto w-full max-w-5xl px-4 py-5 md:px-8 md:py-8">
        {tab === 'home' && <HomeScreen onOpenSkill={openSkill} play={play} />}
        {tab === 'roadmap' && <RoadmapScreen onOpenSkill={openSkill} />}
        {tab === 'practice' && <PracticeScreen onOpenSkill={openSkill} play={play} />}
        {tab === 'me' && <MeScreen />}
      </main>
      <BottomNav tab={tab} onChange={changeTab} />
      {skillId && <SkillDetail skillId={skillId} onClose={() => setSkillId(null)} onOpenSkill={openSkill} onStartPrep={play.prep} />}
      {player && <BlockPlayer key={player.key} segments={player.segments} onExit={() => setPlayer(null)} />}
      <Toast />
    </div>
  )
}
