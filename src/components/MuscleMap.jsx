// Kid-friendly body map: a flat, bold-outlined vector character (front or back) built from
// simple shapes, with tappable zones. Same flat style as the pose drawings: no shading.
import { cloneElement } from 'react'
import { zoneById } from '../lib/routine'

const INK = '#1e293b'
const SKIN = '#fcd9b8'
const SUIT = '#6366f1'
const HAIR = '#7c4a2d'
const SW = 3.2 // outline width

// Zone shapes per view, in a 200 x 320 box. Left/right pairs are mirrored around x = 100.
// Builds the left and right copies; each shape gets a key from its side.
const pair = (fn) => [1, -1].map((s) => cloneElement(fn(s), { key: String(s) }))
const mx = (x, side) => (side === 1 ? x : 200 - x)

const ZONES = {
  front: {
    shoulders: [
      ...pair((s) => <circle cx={mx(67, s)} cy={86} r={13} />),
      <rect key="chest" x={76} y={80} width={48} height={24} rx={11} />,
    ],
    core: [<rect key="core" x={79} y={110} width={42} height={42} rx={13} />],
    hips: pair((s) => <ellipse cx={mx(78, s)} cy={172} rx={10} ry={11} />),
    quads: pair((s) => <rect x={mx(74, s) - (s === 1 ? 0 : 22)} y={196} width={22} height={50} rx={11} />),
    calves: pair((s) => <rect x={mx(77, s) - (s === 1 ? 0 : 18)} y={256} width={18} height={40} rx={9} />),
    wrists: pair((s) => <rect x={mx(44, s) - (s === 1 ? 0 : 18)} y={150} width={18} height={18} rx={8} />),
  },
  back: {
    shoulders: pair((s) => <rect x={mx(70, s) - (s === 1 ? 0 : 26)} y={80} width={26} height={26} rx={11} />),
    back: [<rect key="spine" x={90} y={78} width={20} height={82} rx={10} />],
    hips: pair((s) => <ellipse cx={mx(86, s)} cy={178} rx={14} ry={13} />),
    hamstrings: pair((s) => <rect x={mx(74, s) - (s === 1 ? 0 : 22)} y={200} width={22} height={48} rx={11} />),
    calves: pair((s) => <ellipse cx={mx(85, s)} cy={266} rx={11} ry={21} />),
    wrists: pair((s) => <rect x={mx(44, s) - (s === 1 ? 0 : 18)} y={150} width={18} height={18} rx={8} />),
  },
}

function Body({ view }) {
  const o = { stroke: INK, strokeWidth: SW, strokeLinejoin: 'round' }
  return (
    <g>
      {/* arms */}
      {pair((s) => (
        <g key={`arm${s}`}>
          <rect x={mx(44, s) - (s === 1 ? 0 : 18)} y={76} width={18} height={88} rx={9} fill={SKIN} {...o} />
          <circle cx={mx(53, s)} cy={173} r={9} fill={SKIN} {...o} />
        </g>
      ))}
      {/* legs + feet */}
      {pair((s) => (
        <g key={`leg${s}`}>
          <rect x={mx(73, s) - (s === 1 ? 0 : 25)} y={170} width={25} height={124} rx={12} fill={SKIN} {...o} />
          <ellipse cx={mx(view === 'front' ? 82 : 86, s)} cy={298} rx={15} ry={7} fill={INK} />
        </g>
      ))}
      {/* neck, leotard / shorts */}
      <rect x={91} y={56} width={18} height={20} rx={6} fill={SKIN} {...o} />
      <rect x={64} y={70} width={72} height={98} rx={20} fill={SUIT} {...o} />
      <rect x={68} y={156} width={64} height={36} rx={12} fill={SUIT} {...o} />
      <line x1={100} y1={170} x2={100} y2={192} stroke={INK} strokeWidth={SW} strokeLinecap="round" />
      {/* head */}
      <circle cx={100} cy={38} r={25} fill={SKIN} {...o} />
      {view === 'front' ? (
        <g>
          <path d="M76,34 Q78,12 100,12 Q123,12 124,34 Q112,22 100,24 Q86,22 76,34 Z" fill={HAIR} {...o} />
          <circle cx={91} cy={40} r={3} fill={INK} />
          <circle cx={109} cy={40} r={3} fill={INK} />
          <path d="M91,50 Q100,57 109,50" fill="none" stroke={INK} strokeWidth={2.6} strokeLinecap="round" />
        </g>
      ) : (
        <path d="M75,40 Q74,12 100,12 Q126,12 125,40 Q124,56 112,60 L88,60 Q76,56 75,40 Z" fill={HAIR} {...o} />
      )}
    </g>
  )
}

export default function MuscleMap({ view = 'front', selected, onSelect, interactive = true, className = '' }) {
  const zones = ZONES[view]
  return (
    <svg viewBox="-6 -2 212 316" className={className} role={interactive ? 'group' : 'img'} aria-label={`Body map, ${view} view`}>
      <Body view={view} />
      {Object.entries(zones).map(([id, shapes]) => {
        const z = zoneById[id]
        const on = selected === id
        const props = interactive
          ? {
              role: 'button',
              tabIndex: 0,
              'aria-label': z.name,
              'aria-pressed': on,
              onClick: () => onSelect?.(id),
              onKeyDown: (e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), onSelect?.(id)),
              style: { cursor: 'pointer', outline: 'none' },
            }
          : {}
        return (
          <g
            key={id}
            {...props}
            fill={z.color}
            fillOpacity={on ? 0.9 : selected ? 0.18 : 0.42}
            stroke={on ? INK : z.color}
            strokeWidth={on ? SW : 2}
            strokeDasharray={on ? undefined : '4 3'}
            className={on ? 'zone-pulse' : undefined}
          >
            {shapes}
          </g>
        )
      })}
    </svg>
  )
}
