import { useId } from 'react'
import { SERPENT_MONTHS, monthLabel } from '../lib/serpent'
import { LizardShape, SilhouetteFilter } from './Creatures'
import MovementThumb from './MovementThumb'

// The Serpent Trail drawing. Each month is one long straight stretch of snake; months are
// joined by rounded bends down the side. Under each stretch is that month's movement picture.
// The lizard waits at the end of its month; a dinosaur badge sits on the bend that ends each season.
// Months that haven't arrived are fogged. Next month shows its movement as a silhouette teaser.
const W = 400
const L = 70 // left end of a stretch
const RX = 330 // right end of a stretch
const BEND = 36 // how far a bend pokes out past the stretch
const ROW = 210 // space between months
const TOP = 70
const BODY = 30
const PIC = 92 // movement picture size

const rowY = (i) => TOP + i * ROW
const ends = (i) => (i % 2 === 0 ? [L, RX] : [RX, L])

// One month's stretch (from → to as fractions), plus the bend down to the next month.
function segment(i, from = 0, to = 1, withBend = true) {
  const [sx, ex] = ends(i)
  const y = rowY(i)
  const a = sx + (ex - sx) * from
  const b = sx + (ex - sx) * to
  let d = `M${a},${y} L${b},${y}`
  if (withBend && to === 1 && i < SERPENT_MONTHS.length - 1) {
    const o = ex === RX ? BEND : -BEND
    const sweep = ex === RX ? 1 : 0
    const y2 = y + ROW
    d += ` A${BEND} ${BEND} 0 0 ${sweep} ${ex + o},${y + BEND} L${ex + o},${y2 - BEND} A${BEND} ${BEND} 0 0 ${sweep} ${ex},${y2}`
  }
  return d
}

export default function SerpentTrail({ prizes, frac, theme, preview, selectedId, onSelect, onOpenSkill, skills = {} }) {
  const uid = useId().replace(/:/g, '')
  const fogId = `fog-${uid}`
  const t = theme.serpent
  const { months, seasons, current } = prizes
  const cur = current.index
  const H = rowY(SERPENT_MONTHS.length - 1) + 160
  const hidden = (m) => !m.open && !preview

  // Head: crawls toward this month's lizard as the days pass.
  const [hsx, hex] = ends(cur)
  const hf = 0.06 + Math.min(1, Math.max(0, frac)) * 0.62
  const headX = hsx + (hex - hsx) * hf
  const headY = rowY(cur)
  const dir = hex > hsx ? 1 : -1

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="block h-auto w-full select-none" role="img" aria-label={`Serpent Trail: you are in ${monthLabel(current.key)}`}>
      <defs>
        <SilhouetteFilter id={fogId} color={t.fog} />
      </defs>

      {/* Season bands */}
      {seasons.map((s) => {
        const first = SERPENT_MONTHS.findIndex((m) => m.key === s.months[0])
        return (
          <rect
            key={s.id}
            x="4"
            y={rowY(first) - TOP + 10}
            width={W - 8}
            height={s.months.length * ROW - 20}
            rx="30"
            fill={s.open || preview ? s.color : t.fog}
            opacity={s.isNow ? 0.1 : 0.05}
          />
        )
      })}

      {/* Tail */}
      <path d={`M${L},${rowY(0) - BODY / 2} L${L - 44},${rowY(0)} L${L},${rowY(0) + BODY / 2} Z`} fill={months[0].color} />

      {/* Body */}
      {months.map((m, i) => {
        const fog = hidden(m)
        const color = fog ? t.fog : m.color
        const last = i === SERPENT_MONTHS.length - 1
        return (
          <g key={m.key} onClick={() => onSelect(m.id)} className="cursor-pointer">
            {i === cur ? (
              <>
                <path d={segment(i)} fill="none" stroke={color} strokeOpacity="0.28" strokeWidth={BODY} strokeLinecap={last ? 'round' : 'butt'} />
                <path d={segment(i, 0, hf, false)} fill="none" stroke={color} strokeWidth={BODY} />
              </>
            ) : (
              <path d={segment(i)} fill="none" stroke={color} strokeOpacity={fog || m.open ? 1 : 0.4} strokeWidth={BODY} strokeLinecap={last ? 'round' : 'butt'} />
            )}
            <path d={segment(i)} fill="none" stroke={fog ? 'rgb(255 255 255 / 0.06)' : t.scales} strokeWidth={BODY - 10} strokeDasharray="3 10" pointerEvents="none" />
          </g>
        )
      })}

      {/* Each month: label, lizard, movement picture */}
      {months.map((m, i) => {
        const fog = hidden(m)
        const teaser = fog && i === cur + 1 // next month: show the movement as a silhouette
        const y = rowY(i)
        const [sx, ex] = ends(i)
        const sel = selectedId === m.id
        const lx = ex === RX ? RX - 34 : L + 34 // lizard waits near the end of the stretch
        const px = sx === L ? L - 8 : RX + 8 - PIC // picture under the start of the stretch
        const move = m.focusSkill
        const mastered = skills[move.id]?.status === 'mastered'
        return (
          <g key={`l-${m.key}`}>
            <g onClick={() => onSelect(m.id)} className="cursor-pointer">
              <text x={sx === L ? L : RX} y={y - 30} textAnchor={sx === L ? 'start' : 'end'} fontSize="15" fontWeight="900" letterSpacing="0.05em" fill={fog ? t.fogText : '#0f172a'}>
                {monthLabel(m.key, 'short').toUpperCase()}
              </text>
              <g transform={`translate(${lx} ${y})`}>
                <circle r={sel ? 28 : 26} fill="#fff" stroke={fog ? t.fog : m.color} strokeWidth={sel ? 6 : 4} />
                {m.reached && !fog && <circle r="26" fill={m.color} opacity="0.15" />}
                <g transform="scale(0.95) translate(0 -1)" filter={fog ? `url(#${fogId})` : undefined}>
                  <LizardShape color={m.color} />
                </g>
              </g>
              <text x={lx} y={y - 38} fontSize="13" fontWeight="800" textAnchor="middle" fill={fog ? t.fogText : m.reached ? '#047857' : '#475569'}>
                {fog ? '' : m.reached ? (m.redeemed ? 'Caught ✓' : 'Caught! 🎉') : `${m.pts}/${m.goal}`}
              </text>
              <text x={lx} y={y + 46} fontSize="13" fontWeight="800" textAnchor="middle" fill={fog ? t.fogText : m.color}>
                {fog ? '? ? ?' : m.name}
              </text>
            </g>

            {/* Movement of the month */}
            {(!fog || teaser) && (
              <g onClick={() => !fog && onOpenSkill?.(move.id)} className={fog ? '' : 'cursor-pointer'}>
                <foreignObject x={px} y={y + 26} width={PIC} height={PIC}>
                  <div className="h-full w-full overflow-hidden rounded-2xl" style={{ backgroundColor: fog ? '#e2e8f0' : '#fff', boxShadow: `inset 0 0 0 3px ${fog ? t.fog : m.color}66` }}>
                    <div className="h-full w-full" style={fog ? { filter: 'brightness(0)', opacity: 0.75 } : undefined}>
                      <MovementThumb skill={move} color={m.color} animate={i === cur} className="h-full w-full" />
                    </div>
                  </div>
                </foreignObject>
                {mastered && !fog && (
                  <g transform={`translate(${px + PIC - 6} ${y + 32})`}>
                    <circle r="11" fill="#10b981" stroke="#fff" strokeWidth="2.5" />
                    <path d="M-4.5 0 L-1.2 3.2 L4.5 -3" stroke="#fff" strokeWidth="2.5" fill="none" strokeLinecap="round" />
                  </g>
                )}
                <text x={px + PIC / 2} y={y + 26 + PIC + 20} fontSize="13" fontWeight="800" textAnchor="middle" fill={fog ? t.fogText : '#1e293b'}>
                  {fog ? 'Coming next…' : move.name.length > 22 ? `${move.name.slice(0, 21)}…` : move.name}
                </text>
              </g>
            )}
          </g>
        )
      })}

      {/* Dinosaur badges on the bend that ends each season (the finale sits at the very end) */}
      {seasons.map((s) => {
        const last = SERPENT_MONTHS.findIndex((m) => m.key === s.months[s.months.length - 1])
        const fog = !s.open && !preview
        const finale = last === SERPENT_MONTHS.length - 1
        const [, ex] = ends(last)
        const x = finale ? (ex === RX ? RX + 34 : L - 34) : ex === RX ? RX + BEND : L - BEND
        const y = finale ? rowY(last) + 64 : rowY(last) + ROW / 2
        const sel = selectedId === s.id
        return (
          <g key={s.id} transform={`translate(${x} ${y})`} onClick={() => onSelect(s.id)} className="cursor-pointer">
            {s.isNow && <circle r="36" fill={s.color} opacity="0.22" className="trail-here" />}
            <circle r={sel ? 31 : 29} fill={fog ? '#334155' : '#fff'} stroke={fog ? t.fog : s.color} strokeWidth={sel ? 6 : 5} />
            <text y="11" fontSize="31" textAnchor="middle" filter={fog ? `url(#${fogId})` : undefined}>
              {s.emoji}
            </text>
            {!fog && (
              <g transform={finale ? 'translate(0 44)' : `translate(${ex === RX ? -68 : 68} 0)`}>
                <rect x="-30" y="-12" width="60" height="22" rx="11" fill={s.reached ? '#10b981' : '#0f172a'} />
                <text y="4" fontSize="11.5" fontWeight="900" textAnchor="middle" fill="#fff">
                  {s.redeemed ? 'Won ✓' : s.reached ? 'Won!' : s.prizePrice}
                </text>
              </g>
            )}
          </g>
        )
      })}

      {/* Head */}
      <g transform={`translate(${headX} ${headY}) scale(${dir} 1)`} pointerEvents="none">
        <path d="M22 0 L33 0 M33 0 L38 -4.5 M33 0 L38 4.5" stroke={t.tongue} strokeWidth="2.4" strokeLinecap="round" />
        <ellipse cx="6" cy="0" rx="22" ry="18" fill={months[cur].color} stroke="#fff" strokeWidth="3" />
        <circle cx="13" cy="-8" r="5" fill={t.headEye} />
        <circle cx="13" cy="8" r="5" fill={t.headEye} />
        <circle cx="14.5" cy="-8" r="2.4" fill="#0f172a" />
        <circle cx="14.5" cy="8" r="2.4" fill="#0f172a" />
      </g>
    </svg>
  )
}
