// Pose library for MovementIllustration, keyed by drill id (see curriculum.json "drills").
// Angles: 0 = right/forward, 90 = down, -90 = up, 180 = left/back. Side views face right;
// R = near limbs (dark), L = far limbs (light). `front: true` = facing the viewer.
// A pose may have `frames` (shown in a loop to show the motion), `arrows`, `props`, `lift`.
//
// Arrow refs are [joint, dx, dy] in figure space. Joints: H hip, M mid-spine, S shoulder,
// N neck, Hd head, EL/ER elbows, WL/WR hands, KL/KR knees, AL/AR ankles, FL/FR toes.

const standSide = { torso: -90, armL: [96, 92], armR: [84, 88], legL: [92, 92], legR: [88, 88] }
const standFront = { front: true, torso: -90, armL: [102, 96], armR: [78, 84], legL: [96, 92], legR: [84, 88] }
const quad = { torso: -15, head: 5, armL: [92, 92], armR: [89, 89], legL: [92, 180], legR: [89, 180], footL: 180, footR: 180 }
const plank = { torso: -19, head: -10, armL: [92, 92], armR: [89, 89], legL: [161, 161], legR: [161, 161], footL: 100, footR: 100 }
const supineFlat = { torso: 180, head: 180, armL: [2, 2], armR: [-2, 2], pointed: true }
const dish = { torso: 198, head: 205, armL: [195, 195], armR: [192, 192], legL: [-13, -13], legR: [-11, -11], pointed: true }
const tuckBack = { torso: 205, bend: 6, head: 235, armL: [-12, 12], armR: [-8, 15], legL: [-112, 52], legR: [-115, 50], pointed: true }
const prone = { torso: -4, head: 0, armL: [12, 170], armR: [10, 175], legL: [180, 180], legR: [178, 178], pointed: true }
const catPose = { ...quad, torso: -13, bend: 9, head: 55 }
const cowPose = { ...quad, torso: -17, bend: -8, head: -45 }
const downDog = { torso: 40, head: 70, armL: [40, 40], armR: [38, 38], legL: [124, 124], legR: [122, 122], footL: 8, footR: 8 }

// Motorcycle / stuck landing: knees bent well forward, hips back, arms reaching forward.
const landed = { torso: -58, head: -66, armL: [-4, 0], armR: [2, 6], legL: [38, 118], legR: [42, 121], footL: 0, footR: 0 }
// Trampoline bases (upright only).
const reachSide = { ...standSide, armL: [-97, -97], armR: [-85, -85], pointed: true }
const reachFront = { ...standFront, armL: [-104, -100], armR: [-76, -80], pointed: true }
const landedFront = { ...standFront, armL: [112, 86], armR: [68, 94], legL: [104, 78], legR: [76, 102] }
const seat = { torso: -102, head: -94, armL: [102, 96], armR: [98, 92], legL: [-2, -2], legR: [1, 1], pointed: true }
const kneel = { torso: -88, head: -86, armL: [8, 2], armR: [4, -2], legL: [92, 180], legR: [88, 180], footL: 180, footR: 180 }
const jumpUp = { t: 'line', a: ['H', -28, 24], b: ['H', -28, -14] }
const tramp = (def) => ({ surface: 'tramp', ...def })

const up = (j, dx = 0, from = 4, to = -12) => ({ t: 'line', a: [j, dx, from], b: [j, dx, to] })
const updown = (j, dx = 0, from = 4, to = -12) => ({ t: 'line', a: [j, dx, from], b: [j, dx, to], both: true })

export const POSES = {
  // ---------- Wake-up / general warm-up ----------
  'jog-in-place': {
    frameMs: 380,
    frames: [
      { ...standSide, torso: -84, head: -86, armR: [122, 32], armL: [58, -32], legR: [18, 100], legL: [92, 92] },
      { ...standSide, torso: -84, head: -86, armL: [122, 32], armR: [58, -32], legL: [18, 100], legR: [92, 92] },
    ],
  },
  'jumping-jacks': {
    frameMs: 550,
    frames: [
      { ...standFront, armL: [100, 96], armR: [80, 84], legL: [94, 92], legR: [86, 88] },
      { ...standFront, armL: [-142, -132], armR: [-38, -48], legL: [114, 114], legR: [66, 66], lift: 8 },
    ],
  },
  'arm-circles': {
    ...standFront,
    armL: [180, 180],
    armR: [0, 0],
    arrows: [
      { t: 'spin', c: ['WL', 0, 0], r: 11 },
      { t: 'spin', c: ['WR', 0, 0], r: 11 },
    ],
  },
  'wrist-circles': {
    ...standFront,
    armL: [104, -28],
    armR: [76, -152],
    arrows: [{ t: 'spin', c: ['WL', 2, -3], r: 10 }],
  },
  'shoulder-shrugs': {
    frameMs: 700,
    frames: [standFront, { ...standFront, head: -90, lift: 0, shrug: 5 }],
    arrows: [updown('S', -13, 2, -14), updown('S', 13, 2, -14)],
  },
  'wrist-prep': {
    ...quad,
    arrows: [{ t: 'line', a: ['S', -14, -16], b: ['S', 14, -16], both: true }],
  },
  'cat-cow': {
    frameMs: 1300,
    frames: [catPose, cowPose],
    arrows: [updown('M', 0, -12, -26)],
  },
  'cat-cow-down-dog': {
    frameMs: 1300,
    frames: [catPose, cowPose, downDog],
  },
  'ankle-hops': {
    frameMs: 360,
    frames: [
      { ...standSide, footL: 62, footR: 62 },
      { ...standSide, footL: 80, footR: 80, lift: 12 },
    ],
    arrows: [updown('AR', 20, -2, -22)],
  },
  'calf-bounces': {
    frameMs: 360,
    frames: [
      { ...standSide, footL: 60, footR: 60 },
      { ...standSide, footL: 80, footR: 80, lift: 10 },
    ],
    arrows: [updown('AR', 20, -2, -22)],
  },
  'calf-raises': {
    frameMs: 900,
    frames: [standSide, { ...standSide, footL: 55, footR: 55 }],
    arrows: [up('AR', -10, 2, -14)],
  },
  'squat-hold': {
    ...standSide,
    torso: -60,
    head: -78,
    armL: [4, 4],
    armR: [0, 0],
    legL: [8, 110],
    legR: [5, 108],
    footL: 0,
    footR: 0,
  },
  'hip-circles': {
    ...standFront,
    armL: [128, 52],
    armR: [52, 128],
    arrows: [{ t: 'spin', c: ['H', 0, 2], r: 24 }],
  },
  'leg-swings': {
    ...standSide,
    armL: [170, 175],
    armR: [10, 5],
    legR: [32, 32],
    legL: [91, 91],
    arrows: [{ t: 'arc', c: ['H', 0, 0], r: 70, s: 122, e: 40, both: true }],
  },
  'calf-stretch': {
    // Leaning into a wall: front (far) knee bent, back (near) leg straight with the heel down.
    torso: -62,
    head: -58,
    armL: [-14, -10],
    armR: [-10, -6],
    legL: [62, 104],
    legR: [118, 118],
    footL: 0,
    footR: 0,
    props: [{ t: 'wall', side: 'right' }],
    arrows: [{ t: 'line', a: ['AR', -2, -24], b: ['AR', -2, -6] }],
  },

  // ---------- Shapes, core & balance ----------
  'hollow-rocks': {
    frameMs: 650,
    frames: [
      { ...dish, rotate: 7 },
      { ...dish, rotate: -7 },
    ],
  },
  'coconut-rock': {
    frameMs: 1100,
    frames: [
      { ...tuckBack, rotate: 10 },
      { ...tuckBack, rotate: -8 },
      dish,
    ],
  },
  'tuck-rocks': {
    frameMs: 700,
    frames: [
      { ...tuckBack, rotate: 12 },
      { ...tuckBack, rotate: -12 },
    ],
  },
  'quadruped-pulses': {
    ...quad,
    armR: [-4, -2],
    legL: [180, 180],
    footL: 180,
    arrows: [updown('WR', 0, 6, -10), updown('AL', 0, 6, -10)],
  },
  'front-support-prep': {
    frameMs: 1600,
    frames: [plank, { ...plank, torso: -14, armL: [125, 55], armR: [122, 58], legL: [120, -170], legR: [118, -168], footL: -170, footR: -168 }],
  },
  'landing-stance': {
    // Quick hop, then a long stuck landing: deep knee bend, arms reaching forward.
    frameMs: [550, 1800],
    frames: [{ ...standSide, armL: [-100, -100], armR: [-84, -84], pointed: true, lift: 14 }, landed],
  },
  'plank-shoulder-taps': {
    frameMs: 800,
    frames: [plank, { ...plank, armR: [110, -80] }],
  },
  'shoulder-push': {
    ...plank,
    arrows: [updown('S', -8, -4, -20)],
  },
  'bear-plank': {
    ...quad,
    torso: 4,
    head: 20,
    armL: [92, 92],
    armR: [89, 89],
    legL: [96, 170],
    legR: [93, 168],
    footL: 92,
    footR: 92,
  },
  'superman-pulses': {
    frameMs: 650,
    frames: [
      { ...prone, torso: -5, head: -8, armL: [-6, -6], armR: [-4, -4], legL: [184, 184], legR: [183, 183] },
      { ...prone, torso: -11, head: -14, armL: [-13, -13], armR: [-11, -11], legL: [191, 191], legR: [190, 190] },
    ],
  },
  'line-hops': {
    frameMs: 450,
    frames: [
      { ...standFront, armL: [110, 100], armR: [70, 80], lift: 10, shiftX: -16 },
      { ...standFront, armL: [110, 100], armR: [70, 80], lift: 10, shiftX: 16 },
    ],
    props: [{ t: 'floorline' }],
  },
  'glute-bridge': {
    frameMs: 1200,
    frames: [
      { ...supineFlat, armL: [2, 2], armR: [-2, 2], legL: [-52, 60], legR: [-48, 62], pointed: false, footL: 0, footR: 0 },
      { ...supineFlat, torso: 143, head: 176, armL: [4, 4], armR: [0, 2], legL: [-12, 100], legR: [-8, 102], pointed: false, footL: 0, footR: 0 },
    ],
    arrows: [up('H', 0, -10, -26)],
  },

  // ---------- Wrists, shoulders & spine ----------
  'wall-angels': {
    frameMs: 1100,
    frames: [
      { ...standFront, armL: [180, -90], armR: [0, -90] },
      { ...standFront, armL: [-132, -124], armR: [-48, -56] },
    ],
    props: [{ t: 'wall', side: 'back' }],
  },
  'puppy-stretch': {
    torso: 33,
    head: 50,
    armL: [10, 2],
    armR: [8, 0],
    legL: [91, 180],
    legR: [89, 180],
    footL: 180,
    footR: 180,
    arrows: [{ t: 'line', a: ['S', -2, -22], b: ['S', 10, -10] }],
  },
  'seal-stretch': {
    ...prone,
    torso: -32,
    head: -45,
    armL: [92, 2],
    armR: [90, 0],
    legL: [182, 182],
    legR: [181, 181],
  },
  'chin-tuck': {
    frameMs: 1000,
    frames: [
      { torso: -90, head: -90, armL: [70, 10], armR: [66, 8], legL: [12, 170], legR: [8, 172], footL: 180, footR: 180 },
      { torso: -90, head: -50, armL: [70, 10], armR: [66, 8], legL: [12, 170], legR: [8, 172], footL: 180, footR: 180 },
    ],
  },
  'neck-tilts': {
    frameMs: 1300,
    frames: [
      { ...standFront, head: -62 },
      { ...standFront, head: -118 },
    ],
    arrows: [{ t: 'arc', c: ['N', 0, 0], r: 26, s: -128, e: -52, both: true }],
  },

  // ---------- Stretches & cool-down ----------
  'pike-stretch': {
    torso: -42,
    head: -30,
    armL: [12, 10],
    armR: [8, 6],
    legL: [0, 0],
    legR: [-1, -1],
    pointed: true,
    arrows: [{ t: 'line', a: ['WR', -18, -12], b: ['WR', 4, -12] }],
  },
  'straddle-stretch': {
    front: true,
    torso: -90,
    head: -90,
    armL: [112, 104],
    armR: [68, 76],
    legL: [178, 178],
    legR: [2, 2],
    footL: -90,
    footR: -90,
  },
  'adductor-lean': {
    front: true,
    torso: -90,
    bend: 0,
    head: -82,
    armL: [116, 100],
    armR: [64, 80],
    legL: [176, 176],
    legR: [4, 4],
    footL: -90,
    footR: -90,
    arrows: [{ t: 'line', a: ['N', 22, -28], b: ['N', 22, -12] }],
  },
  'butterfly-stretch': {
    front: true,
    torso: -90,
    head: -90,
    armL: [106, 82],
    armR: [74, 98],
    legL: [192, 16],
    legR: [-12, 164],
    footL: 90,
    footR: 90,
    arrows: [updown('KL', -2, -6, -18), updown('KR', 2, -6, -18)],
  },
  'lunge-stretch': {
    torso: -90,
    head: -90,
    armL: [-96, -96],
    armR: [-84, -84],
    legR: [0, 90],
    legL: [126, 180],
    footR: 0,
    footL: 180,
  },
  'seated-hamstring': {
    torso: -44,
    head: -32,
    armL: [12, 10],
    armR: [8, 6],
    legR: [0, 0],
    legL: [2, 178],
    footR: -90,
    footL: 180,
    arrows: [{ t: 'line', a: ['WR', -18, -12], b: ['WR', 4, -12] }],
  },
  'prone-quad': {
    ...prone,
    torso: -10,
    head: 0,
    armL: [28, 168],
    armR: [196, 196],
    legL: [180, 180],
    legR: [180, -45],
    footR: -45,
  },
  'shoulder-opener': {
    ...standSide,
    torso: -95,
    head: -100,
    armL: [124, 120],
    armR: [120, 116],
    arrows: [up('N', 12, 12, -4)],
  },
  'childs-pose': {
    torso: -5,
    bend: 10,
    head: 22,
    armL: [16, 6],
    armR: [14, 4],
    legL: [12, 180],
    legR: [10, 180],
    footL: 180,
    footR: 180,
  },
  'belly-breaths': {
    frameMs: 2000,
    frames: [
      { ...supineFlat, bend: -2, armR: [-35, 20], legL: [-52, 58], legR: [-48, 60], pointed: false, footL: 0, footR: 0 },
      { ...supineFlat, bend: -6, armR: [-40, 16], legL: [-52, 58], legR: [-48, 60], pointed: false, footL: 0, footR: 0 },
    ],
    arrows: [updown('M', 0, -14, -26)],
  },
  'figure-four': {
    ...supineFlat,
    armL: [-22, -20],
    armR: [-20, -18],
    legL: [-95, -5],
    legR: [-40, -157],
    pointed: false,
    footL: -95,
    footR: -60,
  },

  // ---------- Trampoline (upright only: no flips, no inversions) ----------
  'tramp-straight-bounce': tramp({
    frameMs: [650, 450],
    frames: [
      { ...reachSide, lift: 30, arrows: [jumpUp] },
      { ...standSide, torso: -86, armL: [64, 84], armR: [56, 76], legL: [78, 102], legR: [76, 104] },
    ],
  }),
  'tramp-center-bounces': tramp({
    props: [{ t: 'cross' }],
    frameMs: [600, 450],
    frames: [
      { ...standFront, pointed: true, lift: 26 },
      landedFront,
    ],
  }),
  'tramp-motorcycle-stop': tramp(landed),
  'tramp-tuck-jump': tramp({
    frameMs: [450, 700, 650],
    frames: [
      { ...reachSide, lift: 10 },
      { torso: -84, head: -80, armL: [74, 34], armR: [70, 30], legL: [-38, 98], legR: [-35, 95], pointed: true, lift: 40, arrows: [jumpUp] },
      landed,
    ],
  }),
  'tramp-straddle-jump': tramp({
    frameMs: [450, 750, 650],
    frames: [
      { ...reachFront, lift: 10 },
      { front: true, torso: -90, armL: [160, 158], armR: [20, 22], legL: [158, 158], legR: [22, 22], pointed: true, lift: 44 },
      landedFront,
    ],
  }),
  'tramp-pike-jump': tramp({
    frameMs: [450, 750, 650],
    frames: [
      { ...reachSide, lift: 10 },
      { torso: -68, head: -55, armL: [26, 26], armR: [30, 30], legL: [-3, -3], legR: [1, 1], pointed: true, lift: 46, arrows: [jumpUp] },
      landed,
    ],
  }),
  'tramp-star-jump': tramp({
    frameMs: [450, 750, 650],
    frames: [
      { ...standFront, lift: 8 },
      { front: true, torso: -90, armL: [-142, -142], armR: [-38, -38], legL: [118, 118], legR: [62, 62], pointed: true, lift: 38 },
      landedFront,
    ],
  }),
  'tramp-half-turn': tramp({
    frameMs: [600, 500, 700],
    arrows: [{ t: 'spin', c: ['M', 0, 0], r: 26 }],
    frames: [
      { ...reachSide, lift: 26 },
      { ...reachFront, lift: 32 },
      { ...reachSide, mirror: true, lift: 26 },
    ],
  }),
  'tramp-full-turn': tramp({
    frameMs: 420,
    arrows: [{ t: 'spin', c: ['M', 0, 0], r: 26 }],
    frames: [
      { ...reachSide, lift: 26 },
      { ...reachFront, lift: 32 },
      { ...reachSide, mirror: true, lift: 32 },
      { ...reachFront, lift: 26 },
    ],
  }),
  'tramp-seat-drop': tramp({
    frameMs: [600, 1200],
    frames: [{ ...reachSide, lift: 24 }, seat],
  }),
  'tramp-knee-drop': tramp({
    frameMs: [600, 1200],
    frames: [{ ...reachSide, lift: 20 }, kneel],
  }),
  'tramp-swivel-hips': tramp({
    frameMs: [900, 650, 900],
    frames: [
      seat,
      { ...reachFront, lift: 26, arrows: [{ t: 'spin', c: ['M', 0, 0], r: 26 }] },
      { ...seat, mirror: true },
    ],
  }),
}

// ---------- Skill poses (for Journey milestones) ----------
// Floor versions of the trampoline jumps, plus a few skill shapes. Upright and roll-only.
const floor = (def) => ({ ...def, surface: 'floor' })
Object.assign(POSES, {
  'skill-star-shape': { front: true, torso: -90, head: -90, armL: [-142, -142], armR: [-38, -38], legL: [112, 112], legR: [68, 68], pointed: true },
  'skill-straight-jump': floor(POSES['tramp-straight-bounce']),
  'skill-tuck-jump': floor(POSES['tramp-tuck-jump']),
  'skill-star-jump': floor(POSES['tramp-star-jump']),
  'skill-half-turn': floor(POSES['tramp-half-turn']),
  'skill-forward-roll': {
    // Squat with hands down, tuck and roll over the rounded back, finish in a squat.
    frameMs: [900, 650, 650, 1100],
    frames: [
      { ...POSES['squat-hold'], armL: [70, 80], armR: [66, 76], head: -40 },
      { ...tuckBack, rotate: -70, arrows: [{ t: 'arc', c: ['M', 0, 0], r: 34, s: -150, e: -10 }] },
      { ...tuckBack, rotate: 10 },
      { ...POSES['squat-hold'], armL: [-10, -10], armR: [-14, -14] },
    ],
  },
  'skill-bunny-hop': {
    // Hands on the mat, small hop of the feet with bent knees (hips stay low).
    frameMs: [800, 700],
    frames: [
      { ...quad, torso: 18, head: 62, legL: [60, 150], legR: [57, 148], footL: 150, footR: 150 },
      { ...quad, torso: 40, head: 80, armL: [92, 92], armR: [90, 90], legL: [-30, 60], legR: [-33, 57], footL: 60, footR: 60, arrows: [up('H', 0, 10, -14)] },
    ],
  },
})

// Which picture shows each skill on the Journey (null = use the skill's emoji).
export const SKILL_POSE = {
  'dish-hold': 'hollow-rocks',
  'arch-hold': 'superman-pulses',
  'tuck-hold': 'tuck-rocks',
  'star-shape': 'skill-star-shape',
  'pike-sit': 'pike-stretch',
  'straddle-sit': 'straddle-stretch',
  'front-support': 'front-support-prep',
  'rear-support': 'glute-bridge',
  'motorcycle-landing': 'landing-stance',
  'egg-roll': 'tuck-rocks',
  'rock-and-roll': 'coconut-rock',
  'forward-roll-incline': 'skill-forward-roll',
  'forward-roll': 'skill-forward-roll',
  'bear-walk': 'bear-plank',
  'straight-jump': 'skill-straight-jump',
  'tuck-star-jump': 'skill-tuck-jump',
  'half-turn-jump': 'skill-half-turn',
  'lunge-lever': 'lunge-stretch',
  'down-dog-push': 'shoulder-push',
  'bunny-hop': 'skill-bunny-hop',
}

export function getPose(id) {
  return POSES[id] || null
}

export function frameCount(id) {
  return POSES[id]?.frames?.length || 1
}
