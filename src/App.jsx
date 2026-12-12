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
import ParentGate from './components/ParentGate'
import ParentPanel from './components/ParentPanel'
import RewardsScreen from './screens/RewardsScreen'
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
  const [journeyView, setJourneyView] = useState('serpent') // serpent | trail | list
  const openJourney = (view) => {
    setJourneyView(view)
    changeTab('roadmap')
  }
  const openMap = () => setMapOpen(true)
  // Parent PIN: `gate` asks for the PIN, then runs `then`. The Parent zone opens behind it.
  const [gate, setGate] = useState(null) // { title, reason, then }
  const [parentOpen, setParentOpen] = useState(false)
  const askParent = (opts) => setGate(opts)
  const openParent = () => askParent({ title: 'Parent zone', then: () => setParentOpen(true) })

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
        {tab === 'home' && <HomeScreen onOpenSkill={openSkill} play={play} onOpenMap={openMap} onOpenRewards={() => changeTab('rewards')} onOpenJourney={openJourney} />}
        {tab === 'roadmap' && <RoadmapScreen onOpenSkill={openSkill} view={journeyView} setView={setJourneyView} onOpenSerpent={() => setJourneyView('serpent')} />}
        {tab === 'practice' && <PracticeScreen onOpenSkill={openSkill} play={play} onOpenMap={openMap} />}
        {tab === 'rewards' && <RewardsScreen onOpenParent={openParent} onOpenSerpent={() => openJourney('serpent')} />}
        {tab === 'me' && <MeScreen onOpenMap={openMap} onOpenParent={openParent} askParent={askParent} />}
      </main>
      <BottomNav tab={tab} onChange={changeTab} />
      {skillId && <SkillDetail skillId={skillId} onClose={() => setSkillId(null)} onOpenSkill={openSkill} onStartPrep={play.prep} askParent={askParent} />}
      {/* The map stays open under the player, so Done returns to it. */}
      {mapOpen && <MuscleExplorer onClose={() => setMapOpen(false)} onStartStretch={play.stretch} />}
      {player && <BlockPlayer key={player.key} segments={player.segments} onExit={() => setPlayer(null)} />}
      {parentOpen && <ParentPanel onClose={() => setParentOpen(false)} />}
      {gate && (
        <ParentGate
          title={gate.title}
          reason={gate.reason}
          onCancel={() => setGate(null)}
          onSuccess={() => {
            setGate(null)
            gate.then()
          }}
        />
      )}
      <Toast />
    </div>
  )
}
