import { useEffect, useMemo, useState } from 'react'
import { FLOOR, VIEW, placement, pt, solvePose } from '../lib/figure'
import { getPose } from '../data/poses'

const NEAR = '#1e293b'
const FAR = '#94a3b8'
const ARROW = '#f59e0b'

const rad = (d) => (d * Math.PI) / 180
const polar = (c, r, a) => [c[0] + r * Math.cos(rad(a)), c[1] + r * Math.sin(rad(a))]

function head(tip, angle, size = 7) {
  const back = polar(tip, size, angle + 180)
  const l = polar(back, size * 0.6, angle + 90)
  const r = polar(back, size * 0.6, angle - 90)
  return `M${tip[0]},${tip[1]} L${l[0]},${l[1]} L${r[0]},${r[1]} Z`
}

function Arrow({ a, j }) {
  const common = { stroke: ARROW, strokeWidth: 3.2, fill: 'none', strokeLinecap: 'round' }
  if (a.t === 'line') {
    const p = pt(j, a.a)
    const q = pt(j, a.b)
    const ang = (Math.atan2(q[1] - p[1], q[0] - p[0]) * 180) / Math.PI
    return (
      <g>
        <line x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} {...common} />
        <path d={head(q, ang)} fill={ARROW} />
        {a.both && <path d={head(p, ang + 180)} fill={ARROW} />}
      </g>
    )
  }
  // arc / spin
  const c = pt(j, a.c)
  const s = a.t === 'spin' ? -40 : a.s
  const e = a.t === 'spin' ? 250 : a.e
  const p = polar(c, a.r, s)
  const q = polar(c, a.r, e)
  const sweep = e > s ? 1 : 0
  const large = Math.abs(e - s) > 180 ? 1 : 0
  return (
    <g>
      <path d={`M${p[0]},${p[1]} A${a.r},${a.r} 0 ${large} ${sweep} ${q[0]},${q[1]}`} {...common} />
      <path d={head(q, sweep ? e + 90 : e - 90, 6.5)} fill={ARROW} />
      {a.both && <path d={head(p, sweep ? s - 90 : s + 90, 6.5)} fill={ARROW} />}
    </g>
  )
}

function Seg({ a, b, color, w }) {
  return <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={color} strokeWidth={w} strokeLinecap="round" />
}

function Limbs({ j, side, color, arm }) {
  if (arm) {
    const [E, W] = side === 'L' ? [j.EL, j.WL] : [j.ER, j.WR]
    return (
      <g>
        <Seg a={j.S} b={E} color={color} w={8} />
        <Seg a={E} b={W} color={color} w={7.5} />
        <circle cx={W[0]} cy={W[1]} r={4.2} fill={color} />
      </g>
    )
  }
  const [K, A, F] = side === 'L' ? [j.KL, j.AL, j.FL] : [j.KR, j.AR, j.FR]
  return (
    <g>
      <Seg a={j.H} b={K} color={color} w={10} />
      <Seg a={K} b={A} color={color} w={9} />
      <Seg a={A} b={F} color={color} w={6.5} />
    </g>
  )
}

function Figure({ pose, color }) {
  const j = solvePose(pose)
  const { s, tx, ty } = placement(j, { lift: pose.lift ?? 0, shiftX: pose.shiftX ?? 0 })
  const far = pose.front ? NEAR : FAR
  const headAngle = (pose.head ?? pose.torso ?? -90) + (pose.rotate ?? 0)
  const eo = polar([0, 0], 4.2, headAngle + 90)
  const eye = [j.Hd[0] + (pose.mirror ? -eo[0] : eo[0]), j.Hd[1] + eo[1]]
  return (
    <g transform={`translate(${tx} ${ty}) scale(${s})`}>
      <Limbs j={j} side="L" color={far} arm />
      <Limbs j={j} side="L" color={far} />
      <path d={`M${j.H[0]},${j.H[1]} Q${j.C[0]},${j.C[1]} ${j.N[0]},${j.N[1]}`} stroke={color} strokeWidth={15} strokeLinecap="round" fill="none" />
      <Seg a={j.N} b={j.Hd} color={NEAR} w={6} />
      <circle cx={j.Hd[0]} cy={j.Hd[1]} r={10.5} fill={NEAR} />
      {!pose.front && <circle cx={eye[0]} cy={eye[1]} r={1.8} fill="#fff" />}
      <Limbs j={j} side="R" color={NEAR} />
      <Limbs j={j} side="R" color={NEAR} arm />
      {(pose.arrows || []).map((a, i) => (
        <Arrow key={i} a={a} j={j} />
      ))}
    </g>
  )
}

function Props({ props, frame }) {
  return (props || []).map((p, i) => {
    if (p.t === 'wall') {
      if (p.side === 'back') return <rect key={i} x={46} y={26} width={108} height={FLOOR - 24} rx={6} fill="#e2e8f0" />
      const j = solvePose(frame)
      const { s, tx, b } = placement(j, { lift: frame.lift ?? 0 })
      const x = p.side === 'right' ? tx + b.maxX * s + 4 : tx + b.minX * s - 14
      return <rect key={i} x={x} y={36} width={10} height={FLOOR - 34} rx={3} fill="#cbd5e1" />
    }
    if (p.t === 'cross') return <rect key={i} x={90} y={FLOOR + 1} width={20} height={4.5} rx={2} fill="#ef4444" />
    if (p.t === 'floorline') return <line key={i} x1={100} y1={FLOOR - 2} x2={100} y2={FLOOR + 11} stroke="#64748b" strokeWidth={3} strokeDasharray="3 3" />
    return null
  })
}

// Trampoline bed (instead of the floor mat): dark bed, springs and padded frame.
function Trampoline() {
  const y = FLOOR + 1
  return (
    <g>
      <rect x={12} y={y + 9} width={176} height={7} rx={3.5} fill="#0ea5e9" />
      <line x1={34} y1={y + 16} x2={30} y2={y + 40} stroke="#64748b" strokeWidth={4} strokeLinecap="round" />
      <line x1={166} y1={y + 16} x2={170} y2={y + 40} stroke="#64748b" strokeWidth={4} strokeLinecap="round" />
      {[30, 42, 54, 66, 78, 90, 102, 114, 126, 138, 150, 162, 172].map((x) => (
        <line key={x} x1={x} y1={y + 3} x2={x} y2={y + 10} stroke="#94a3b8" strokeWidth={1.6} />
      ))}
      <rect x={24} y={y} width={152} height={4.5} rx={2.25} fill="#1e293b" />
    </g>
  )
}

function Surface({ def }) {
  if (def.surface === 'tramp') return <Trampoline />
  return <rect x={16} y={FLOOR + 1} width={168} height={10} rx={5} fill="#dbe3ee" />
}

const reducedMotion = () => typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

export default function MovementIllustration({ id, color = '#6366f1', animate = true, frameIndex, className = '' }) {
  const def = getPose(id)
  const frames = useMemo(() => {
    if (!def) return []
    const base = { ...def }
    delete base.frames
    return (def.frames || [def]).map((f) => ({ ...base, ...f, arrows: f.arrows || def.arrows }))
  }, [def])
  const [idx, setIdx] = useState(0)

  // frameMs may be one number or one per frame (e.g. a quick jump, then a long stuck landing).
  useEffect(() => {
    if (!animate || frameIndex != null || frames.length < 2 || reducedMotion()) return
    const ms = Array.isArray(def.frameMs) ? def.frameMs[idx % frames.length] : (def.frameMs ?? 1100)
    const t = setTimeout(() => setIdx((i) => (i + 1) % frames.length), ms)
    return () => clearTimeout(t)
  }, [animate, frameIndex, frames.length, def, idx])

  if (!def) return null
  const shown = frameIndex != null ? frameIndex % frames.length : idx % frames.length

  return (
    <svg viewBox={`0 0 ${VIEW} ${VIEW}`} className={className} role="img" aria-label={`Illustration: ${id.replace(/-/g, ' ')}`}>
      <Surface def={def} />
      <Props props={def.props} frame={frames[0]} />
      {frames.map((f, i) => (
        <g key={i} style={{ opacity: i === shown ? 1 : 0, transition: 'opacity 220ms ease' }}>
          <Figure pose={f} color={color} />
        </g>
      ))}
    </svg>
  )
}

// Looping demo video if one exists for the movement, otherwise the illustration.
export function MovementVisual({ id, videoSrc, color, animate, className = '' }) {
  const [failed, setFailed] = useState(false)
  if (videoSrc && !failed) {
    return (
      <video
        key={videoSrc}
        src={videoSrc}
        className={`h-full w-full object-cover ${className}`}
        autoPlay
        loop
        muted
        playsInline
        onError={() => setFailed(true)}
      />
    )
  }
  return <MovementIllustration id={id} color={color} animate={animate} className={`h-full w-full ${className}`} />
}
