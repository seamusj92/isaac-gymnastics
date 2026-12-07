import { useRef, useState } from 'react'
import { ArrowLeftRight, CheckCircle2, PersonStanding, Play, ShieldAlert, X } from 'lucide-react'
import { curriculum, getDrill } from '../lib/curriculum'
import { formatMinutes, muscleZones, stretchSegment, zoneById } from '../lib/routine'
import MuscleMap from './MuscleMap'
import MovementIllustration from './MovementIllustration'

// Full-screen Stretch & Muscle Map: tap a body area to learn what it does and follow a stretch.
export default function MuscleExplorer({ onClose, onStartStretch }) {
  const [view, setView] = useState('front')
  const [zoneId, setZoneId] = useState(null)
  const zone = zoneId ? zoneById[zoneId] : null
  const cardRef = useRef(null)

  const pick = (id) => {
    setZoneId(id)
    // Zones only drawn on one side flip the character round to show them.
    if (!zoneById[id].views.includes(view)) setView(zoneById[id].views[0])
    // On a phone in portrait the card sits under the map, so bring it into view.
    if (!window.matchMedia('(min-width: 768px), (orientation: landscape)').matches) {
      setTimeout(() => cardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 60)
    }
  }

  return (
    <div className="safe-x fixed inset-0 z-50 flex flex-col bg-slate-50">
      <div className="mx-auto flex w-full max-w-5xl shrink-0 items-center gap-3 px-4 pb-2 pt-[max(env(safe-area-inset-top),0.75rem)]">
        <button onClick={onClose} className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-white shadow-sm ring-1 ring-black/5" aria-label="Close map">
          <X size={22} />
        </button>
        <h2 className="min-w-0 flex-1 text-lg font-black leading-tight">Stretch Map</h2>
        <ViewToggle view={view} onChange={setView} />
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
        <div className="mx-auto grid w-full max-w-5xl grid-cols-1 gap-4 px-4 pb-[max(env(safe-area-inset-bottom),1.5rem)] pt-1 md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] md:gap-6 landscape:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
          <div className="min-w-0">
            <div className="relative rounded-3xl bg-white p-3 shadow-sm ring-1 ring-slate-200/80">
              <MuscleMap view={view} selected={zoneId} onSelect={pick} className="mx-auto block h-[42dvh] max-h-[30rem] min-h-56 w-full landscape:h-[60dvh]" />
              <span className="absolute left-4 top-3 rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-extrabold uppercase tracking-wide text-slate-500">
                {view === 'front' ? 'Front' : 'Back'}
              </span>
            </div>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {muscleZones.map((z) => (
                <button
                  key={z.id}
                  onClick={() => pick(z.id)}
                  className={`flex min-h-10 items-center gap-1.5 rounded-full px-3 text-sm font-bold ring-1 transition-colors ${zoneId === z.id ? 'text-white ring-transparent' : 'bg-white text-slate-700 ring-slate-200'}`}
                  style={zoneId === z.id ? { backgroundColor: z.color } : undefined}
                >
                  <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: zoneId === z.id ? '#fff' : z.color }} />
                  {z.name}
                </button>
              ))}
            </div>
          </div>

          <div ref={cardRef} className="min-w-0 scroll-mt-2">{zone ? <ZoneCard zone={zone} onStart={() => onStartStretch(zone.id)} /> : <Intro />}</div>
        </div>
      </div>
    </div>
  )
}

function ViewToggle({ view, onChange }) {
  return (
    <div className="flex shrink-0 rounded-full bg-slate-200/80 p-1" role="tablist" aria-label="Body view">
      {['front', 'back'].map((v) => (
        <button
          key={v}
          role="tab"
          aria-selected={view === v}
          onClick={() => onChange(v)}
          className={`min-h-9 rounded-full px-4 text-sm font-extrabold capitalize ${view === v ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500'}`}
        >
          {v}
        </button>
      ))}
    </div>
  )
}

function Intro() {
  return (
    <div className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200/80">
      <span className="grid h-11 w-11 place-items-center rounded-2xl bg-slate-100 text-slate-600">
        <PersonStanding size={24} />
      </span>
      <h3 className="mt-3 text-xl font-black">Tap a muscle area</h3>
      <p className="mt-1 leading-relaxed text-slate-600">{curriculum.muscleZones.note}</p>
      <p className="mt-3 flex items-center gap-2 text-sm font-semibold text-slate-500">
        <ArrowLeftRight size={16} /> Flip to <b>Back</b> to find hamstrings and your spine.
      </p>
    </div>
  )
}

function ZoneCard({ zone, onStart }) {
  const seg = stretchSegment(zone.id)
  return (
    <div className="overflow-hidden rounded-3xl bg-white shadow-sm ring-1 ring-slate-200/80">
      <div className="px-5 pb-4 pt-5 text-white" style={{ backgroundColor: zone.color }}>
        <div className="flex items-center gap-3">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-white/20">
            <PersonStanding size={22} />
          </span>
          <div className="min-w-0">
            <div className="text-[11px] font-extrabold uppercase tracking-widest text-white/75">Body prep zone</div>
            <h3 className="text-xl font-black leading-tight">{zone.name}</h3>
          </div>
        </div>
        <p className="mt-3 leading-relaxed text-white/95">{zone.helps}</p>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {zone.usedIn.map((u) => (
            <span key={u} className="rounded-full bg-white/20 px-2.5 py-1 text-xs font-bold">
              {u}
            </span>
          ))}
        </div>
      </div>

      <div className="space-y-3 p-4">
        <h4 className="px-1 text-sm font-extrabold uppercase tracking-wide text-slate-500">Gentle stretches</h4>
        {zone.stretches.map((id, i) => {
          const d = getDrill(id)
          const cues = (d.cues?.length ? d.cues : [d.cue]).slice(0, 2)
          return (
            <div key={id} className="flex gap-3 rounded-2xl bg-slate-50 p-3 ring-1 ring-slate-200/70">
              <span className="h-20 w-20 shrink-0 overflow-hidden rounded-full bg-white ring-2 ring-slate-200">
                <MovementIllustration id={id} color={zone.color} className="h-full w-full" />
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-sm font-black text-slate-400">{i + 1}.</span>
                  <span className="font-extrabold leading-tight">{d.name}</span>
                  {d.sides && (
                    <span className="flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-extrabold text-amber-800">
                      <ArrowLeftRight size={12} /> Left, then right
                    </span>
                  )}
                </div>
                <p className="mt-1 text-sm leading-snug text-slate-600">{d.description}</p>
                <ul className="mt-1.5 space-y-1">
                  {cues.map((c) => (
                    <li key={c} className="flex items-start gap-1.5 text-sm font-semibold leading-snug">
                      <CheckCircle2 size={15} className="mt-0.5 shrink-0" style={{ color: zone.color }} />
                      {c}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )
        })}

        <p className="flex items-start gap-2 px-1 text-sm font-semibold leading-snug text-amber-700">
          <ShieldAlert size={16} className="mt-0.5 shrink-0" />
          {zone.safety}
        </p>

        <button
          onClick={onStart}
          className="flex min-h-14 w-full items-center justify-center gap-2 rounded-2xl text-lg font-extrabold text-white shadow-md active:scale-[0.98]"
          style={{ backgroundColor: zone.color }}
        >
          <Play size={20} fill="currentColor" /> Start Stretch Timer · {formatMinutes(seg.durationSec)}
        </button>
      </div>
    </div>
  )
}
