// Forward-kinematics stick figure used by MovementIllustration.
// A pose is described with segment ANGLES (degrees, SVG convention: 0 = right/forward,
// 90 = down, -90 = up, 180 = left/back). Side-view figures face right, so the "near"
// limbs are R and the "far" limbs are L. The figure is then grounded on the mat and
// centred automatically, so a pose never needs absolute coordinates.

export const VIEW = 200
export const FLOOR = 150

const LEN = { torso: 42, head: 13, headR: 10.5, upper: 21, fore: 19, thigh: 29, shin: 29, foot: 9 }

const rad = (d) => (d * Math.PI) / 180
const dir = (a) => [Math.cos(rad(a)), Math.sin(rad(a))]
const add = (p, a, len) => {
  const [dx, dy] = dir(a)
  return [p[0] + dx * len, p[1] + dy * len]
}

export function solvePose(pose) {
  const H = [0, 0]
  const torso = pose.torso ?? -90
  const bend = pose.bend ?? 0
  const N = add(H, torso, LEN.torso)
  const S = add(H, torso, LEN.torso - 3 + (pose.shrug ?? 0))
  const mid = [(H[0] + N[0]) / 2, (H[1] + N[1]) / 2]
  const C = add(mid, torso - 90, bend) // spine curve control point (positive = rounded back)
  const Hd = add(N, pose.head ?? torso, LEN.head)

  const limb = (root, a, l1, l2) => {
    const J1 = add(root, a[0], l1)
    const J2 = add(J1, a[1], l2)
    return [J1, J2]
  }
  const [EL, WL] = limb(S, pose.armL ?? [95, 95], LEN.upper, LEN.fore)
  const [ER, WR] = limb(S, pose.armR ?? [85, 85], LEN.upper, LEN.fore)
  const legL = pose.legL ?? [92, 92]
  const legR = pose.legR ?? [88, 88]
  const [KL, AL] = limb(H, legL, LEN.thigh, LEN.shin)
  const [KR, AR] = limb(H, legR, LEN.thigh, LEN.shin)

  const footAngle = (side, leg) => {
    const o = side === 'L' ? pose.footL : pose.footR
    if (o != null) return o
    if (pose.pointed) return leg[1]
    if (pose.front) return side === 'L' ? 180 : 0
    return leg[1] - 90
  }
  const FL = add(AL, footAngle('L', legL), LEN.foot)
  const FR = add(AR, footAngle('R', legR), LEN.foot)

  const joints = { H, N, S, C, Hd, EL, WL, ER, WR, KL, AL, KR, AR, FL, FR, M: mid }
  if (pose.rotate) {
    // Rotate the whole body around the hip (used for rocking motions).
    const [c, sn] = dir(pose.rotate)
    for (const k of Object.keys(joints)) {
      const [x, y] = joints[k]
      joints[k] = [x * c - y * sn, x * sn + y * c]
    }
  }
  if (pose.mirror) {
    // Face left instead of right (e.g. the second half of swivel hips).
    for (const k of Object.keys(joints)) joints[k] = [-joints[k][0], joints[k][1]]
  }
  return joints
}

// Bounding box incl. stroke thickness, used for grounding and centring.
export function bounds(j) {
  const pts = Object.entries(j).filter(([k]) => k !== 'C')
  let minX = Infinity
  let maxX = -Infinity
  let minY = Infinity
  let maxY = -Infinity
  for (const [k, [x, y]] of pts) {
    const r = k === 'Hd' ? LEN.headR + 1 : 4
    minX = Math.min(minX, x - r)
    maxX = Math.max(maxX, x + r)
    minY = Math.min(minY, y - r)
    maxY = Math.max(maxY, y + r)
  }
  return { minX, maxX, minY, maxY, w: maxX - minX, h: maxY - minY }
}

// Returns an SVG transform that puts the lowest point on the mat, centred, scaled to fit.
export function placement(j, { lift = 0, maxW = 158, maxH = 122, shiftX = 0 } = {}) {
  const b = bounds(j)
  // Fill the circle: small poses scale up a little, big ones scale down to fit.
  // Airborne (lifted) poses shrink a little so the head never leaves the top of the circle.
  const s = Math.min(1.3, maxW / b.w, maxH / b.h, (FLOOR - 10 - lift) / b.h)
  const cx = (b.minX + b.maxX) / 2
  const tx = VIEW / 2 + shiftX - cx * s
  const ty = FLOOR - lift - b.maxY * s
  return { s, tx, ty, b }
}

export function pt(j, ref) {
  // ref: [jointName, dx, dy] or [x, y] in figure space
  if (typeof ref[0] === 'string') {
    const p = j[ref[0]]
    return [p[0] + (ref[1] ?? 0), p[1] + (ref[2] ?? 0)]
  }
  return ref
}

export const LIMB = LEN
