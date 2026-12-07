// Body map for the Stretch & Muscle Map: a clean, athletic front/back figure drawn from
// simple tapered shapes (flat fill, one crisp outline, no shading). Zones are invisible at
// rest and only the selected one is coloured in, so the figure stays sharp and focused.
import { zoneById } from '../lib/routine'

const LINE = '#334155'
const BODY = '#e8edf3'
const GUIDE = '#b8c4d3'
const SW = 2.4

// Mirror an x around the centre line (side 1 = viewer's right, -1 = viewer's left).
const mx = (x, s) => (s === 1 ? x : 200 - x)
const SIDES = [1, -1]

// A tapered limb outline through [x, y, width] points: one closed, straight-edged path.
function taper(pts) {
  const left = []
  const right = []
  pts.forEach(([x, y, w], i) => {
    const [px, py] = pts[Math.max(0, i - 1)]
    const [nx, ny] = pts[Math.min(pts.length - 1, i + 1)]
    const dx = nx - px
    const dy = ny - py
    const len = Math.hypot(dx, dy) || 1
    const ox = (-dy / len) * (w / 2)
    const oy = (dx / len) * (w / 2)
    left.push([x + ox, y + oy])
    right.push([x - ox, y - oy])
  })
  const all = [...left, ...right.reverse()]
  return `M${all.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' L')} Z`
}

const arm = (s) =>
  taper([
    [mx(134, s), 84, 22],
    [mx(141, s), 96, 21],
    [mx(145, s), 110, 19],
    [mx(150, s), 146, 13],
    [mx(154, s), 170, 14],
    [mx(157, s), 196, 9],
  ])
const leg = (s) =>
  taper([
    [mx(113, s), 176, 31],
    [mx(116, s), 214, 27],
    [mx(117, s), 252, 16],
    [mx(118, s), 274, 19],
    [mx(119, s), 306, 10],
  ])
const TORSO =
  'M100,62 C118,62 134,63 141,71 C146,77 146,86 142,92 L129,104 C127,124 123,140 122,152 C126,162 128,171 127,181 L100,192 L73,181 C72,171 74,162 78,152 C77,140 73,124 71,104 L58,92 C54,86 54,77 59,71 C66,63 82,62 100,62 Z'

// Zone shapes in the same 200 x 340 space.
const ell = (cx, cy, rx, ry, rot = 0) => ({ t: 'e', cx, cy, rx, ry, rot })
const pairE = (cx, cy, rx, ry, rot = 0) => SIDES.map((s) => ell(mx(cx, s), cy, rx, ry, s * rot))
const ZONES = {
  front: {
    shoulders: [...pairE(143, 86, 9, 15, -14), ...pairE(116, 88, 15, 11, 8)],
    core: [{ t: 'r', x: 87, y: 106, w: 26, h: 50, rx: 10 }],
    hips: pairE(111, 174, 10, 7, 32),
    quads: pairE(115, 218, 11, 30, -3),
    calves: pairE(119, 286, 7, 20, -2),
    wrists: pairE(157, 194, 6.5, 9, -8),
  },
  back: {
    shoulders: [...pairE(143, 86, 9, 15, -14), ...pairE(116, 82, 16, 10, 12)],
    back: [{ t: 'r', x: 91, y: 72, w: 18, h: 100, rx: 9 }],
    hips: pairE(113, 176, 13, 12),
    hamstrings: pairE(115, 222, 10, 28, -3),
    calves: pairE(118, 268, 9, 18, -2),
    wrists: pairE(157, 194, 6.5, 9, -8),
  },
}

function Shape({ d }) {
  if (d.t === 'r') return <rect x={d.x} y={d.y} width={d.w} height={d.h} rx={d.rx} />
  return <ellipse cx={d.cx} cy={d.cy} rx={d.rx} ry={d.ry} transform={d.rot ? `rotate(${d.rot} ${d.cx} ${d.cy})` : undefined} />
}

function Body({ view }) {
  const o = { fill: BODY, stroke: LINE, strokeWidth: SW, strokeLinejoin: 'round' }
  const g = { fill: 'none', stroke: GUIDE, strokeWidth: 1.6, strokeLinecap: 'round' }
  return (
    <g>
      {SIDES.map((s) => (
        <g key={s}>
          <path d={arm(s)} {...o} />
          <ellipse cx={mx(159, s)} cy={208} rx={6.5} ry={10.5} transform={`rotate(${-8 * s} ${mx(159, s)} 208)`} {...o} />
          <path d={leg(s)} {...o} />
          <path d={`M${mx(112, s)},310 L${mx(126, s)},310 L${mx(128, s)},322 L${mx(110, s)},322 Z`} {...o} fill={LINE} />
        </g>
      ))}
      <path d={TORSO} {...o} />
      <path d="M93,50 L107,50 L109,64 L91,64 Z" {...o} />
      <ellipse cx={100} cy={32} rx={16.5} ry={20.5} {...o} />
      {/* A few light guide lines so the figure reads as front or back. */}
      {view === 'front' ? (
        <g {...g}>
          <path d="M80,100 Q100,108 120,100" />
          <line x1={100} y1={108} x2={100} y2={156} />
          <path d="M108,252 q9,4 18,0 M74,252 q9,4 18,0" />
        </g>
      ) : (
        <g {...g}>
          <line x1={100} y1={70} x2={100} y2={176} />
          <path d="M84,84 Q78,98 86,110 M116,84 Q122,98 114,110" />
          <path d="M100,176 L100,190" />
          <path d="M108,258 q9,-4 18,0 M74,258 q9,-4 18,0" />
        </g>
      )}
    </g>
  )
}

export default function MuscleMap({ view = 'front', selected, onSelect, interactive = true, className = '' }) {
  return (
    <svg viewBox="40 6 120 322" className={className} role={interactive ? 'group' : 'img'} aria-label={`Body map, ${view} view`}>
      <Body view={view} />
      {Object.entries(ZONES[view]).map(([id, shapes]) => {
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
        // Unselected zones stay invisible (but still tappable); the active one is filled in.
        return (
          <g
            key={id}
            {...props}
            fill={z.color}
            fillOpacity={on ? 0.88 : 0}
            stroke={on ? LINE : 'none'}
            strokeWidth={1.6}
            className={on ? 'zone-pulse' : undefined}
          >
            {shapes.map((d, i) => (
              <Shape key={i} d={d} />
            ))}
          </g>
        )
      })}
    </svg>
  )
}
