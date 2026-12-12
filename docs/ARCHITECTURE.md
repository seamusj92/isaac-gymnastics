# Isaac's Gymnastics: architecture

## Stack
Vite 8 + React 19, Tailwind CSS v4 (`@tailwindcss/vite`), lucide-react icons, canvas-confetti, vite-plugin-pwa (auto-updating service worker + manifest). No backend: everything is local-first in `localStorage`.

## src/ layout
```
src/
  main.jsx                 React entry
  App.jsx                  Shell: header, tab screens, bottom nav, skill detail overlay, toast
  index.css                Tailwind import + theme
  data/
    curriculum.json        The whole 2-year program (edit content here, not in code)
  lib/
    curriculum.js          Sorted phases/skills, lookups, drill helpers
    progress.js            Derived state: status, prereqs, phase/belt, streak, focus picks
    storage.js             Versioned localStorage blob, export/import, defaults
    celebrate.js           Confetti for mastery and belt upgrades
  state/
    progress-context.js    Context + useProgress() hook
    ProgressProvider.jsx   State, actions (setStatus, logPractice, import, reset), toasts
  components/
    ProfileHeader.jsx      Name, age, belt, phase, streak, mastery stats
    BottomNav.jsx          Today / Roadmap / Practice / Me
    SkillRow.jsx           Skill list item + StatusPill
    SkillDetail.jsx        Status, practice log, Body Prep, mastery, cues, safety, prereqs
    Toast.jsx
  screens/
    HomeScreen.jsx         Phase mission, start practice, today's focus skills
    RoadmapScreen.jsx      4 phase accordions with progress
    PracticeScreen.jsx     Today's plan (Step 2 turns this into the timer flow)
    MeScreen.jsx           Profile edit, history, export/import, reset
```

Step 2 added: `components/BlockPlayer.jsx` (guided timer: get-ready → move → transition → block complete), `components/RoutineCards.jsx`, `components/BlockIcon.jsx`, `components/ui.jsx`, `lib/routine.js` (builds timed steps from blocks or a skill's prep), `lib/cues.js` (beeps + screen wake lock).

Movement visuals: `components/MovementIllustration.jsx` draws each drill from `data/poses.js` (angle-based poses, solved by `lib/figure.js`, with arrows and multi-frame motion). Add `"videoSrc": "/videos/<drill-id>.mp4"` to a drill in curriculum.json (file in `public/videos/`) and the player shows that looping video instead, falling back to the drawing if it fails. Open the app at `/#poses` to see every drawing.

Trampoline, shuffle and custom routines: the Practice tab has Floor | Trampoline | My routines.
- `components/TrampolineSection.jsx`: 4-item safety check (must be ticked before Start unlocks), 4 workouts, Shuffle Trampoline Challenge. Player shows a persistent safety banner for `kind: 'trampoline'` segments.
- `components/CustomRoutines.jsx`: routine builder (floor drills only, grouped by type), Randomize (warm-ups stay first, cool-downs last), random lineup.
- `lib/routine.js`: `trampolineSegment`, `shuffleTrampolineSegment` (~3 min, motorcycle stop after every 1–2 moves), `customSegment`, `randomizeLineup`, `randomLineup`, and `blockSegment(id, { shuffle })` for "Mix up the moves" (moves shuffle inside a block, block order never changes, `pinFirst` keeps the first move first).
- Drills with `"instant": true` (the motorcycle stop) start with no transition; drills with `"callout"` are spoken as they start.

Stretch & Muscle Map: `components/MuscleMap.jsx` (flat front/back vector character with tappable zones), `components/MuscleExplorer.jsx` (full-screen explorer: Front/Back toggle, zone card with what the area helps with, 1–2 stretches with cues and Left/Right reminders, Start Stretch Timer), `components/MuscleMapCard.jsx` (small entry card on Today, Practice > Floor and Me). `stretchSegment(zoneId)` in `lib/routine.js` runs the zone's stretches in the BlockPlayer (`kind: 'stretch'`).

Install: `lib/install.js` captures `beforeinstallprompt` at startup (imported in main.jsx) and exposes `useInstall()` ({ installed, ios, canPrompt, promptInstall }). `components/InstallPrompt.jsx` has the Me-tab card (1-tap install on Android/Chromium, 2-step Share → Add to Home Screen guide on iOS, menu hint elsewhere) and a dismissible pill at the bottom of Today (`settings.installPillDismissed`). Both hide when running standalone. PNG icons live in `public/` (pwa-192x192, pwa-512x512, maskable-icon-512x512, apple-touch-icon). Installing on a phone needs the built app served over HTTPS.

Points History: `rewards.ledger` logs every point change (auto or parent, reason + optional note). Parents never delete entries; Undo sets `voidedAt` so the entry stops counting but stays visible. `components/PointsHistory.jsx` is the parent list (filters, Undo); the Rewards tab shows "My recent points". Old `{pts, at, label}` entries are migrated on load.

Points & rewards: `lib/rewards.js` (chores +10 once a day; +25 for the first timed session a day, up to 3 days a week; +30 weekly bonus; parent adjustments; Weekly Treats are thresholds on this week's points and never spend anything). `screens/RewardsScreen.jsx` (Rewards tab), `components/RewardsRow.jsx` (one line on Today), `components/ParentGate.jsx` (4-digit PIN; also guards skill check-ins and reset), `components/ParentPanel.jsx` (confirm week, adjust points, redeem, edit treats and rules, history, change PIN, preview future months).

Serpent Trail (Dec 2026 – Dec 2027): `lib/serpent.js` lists 13 monthly lizards (name + colour) and 5 dinosaur seasons (Dec–Feb, Mar–May, Jun–Aug, Sep–Nov, and a Dec 2027 finale). A lizard is reached with `settings.smallLizard` points earned in its month. Each month has a focus movement (`focus`) shown as a picture on the trail (`components/MovementThumb.jsx`, using `SKILL_POSE` in `data/poses.js`). A dinosaur is the bigger prize (`settings.bigPrizeName` / `bigPrizePrice`, default $20–$30): it is won by mastering the season's movement goal (default `goal`, parent override in `rewards.seasonGoals`) or when a parent confirms it (`rewards.goalConfirmed`); no points needed. Future months are fogged by date unless `settings.previewFutureMonths` is on. Redemptions live in `rewards.lizards` as `m:YYYY-MM` / `d:<season id>`; old Small/Big Lizard redemptions migrate to Dec 2026 / the first season. `components/SerpentTrail.jsx` draws the snake (SVG), `screens/SerpentScreen.jsx` is the default Journey view, `components/SerpentMini.jsx` is the compact card, `components/Creatures.jsx` has the colourable lizard.

Journey: `lib/journey.js` turns curriculum + progress into ordered stops (phase, skills, belt camp) with done / current / open / locked. `screens/JourneyScreen.jsx` is the skills trail; `screens/RoadmapScreen.jsx` switches Serpent / Skills / List; `components/JourneyCard.jsx` is the "You are here" card on Today.

Themes: every trail colour, icon and word is in `theme/trail.js` (`classic` today, picked by `settings.trailTheme`), so a Prehistoric theme is a new entry there. Shared styles: `.surface` (card) and `.eyebrow` (label) in `index.css`; the `short:` variant slims chrome on sideways phones.

Planned: Streak Shield logic in `lib/progress.js`.

## curriculum.json schema
```jsonc
{
  "version": 1,
  "title": "string",
  "ageRange": [8, 10],
  "disclaimer": "string",
  "belts":  [{ "id", "name", "color": "#hex", "afterPhase": 0-4 }],   // earned when phases 1..N are all mastered
  "phases": [{ "id": "p1", "order": 1, "title", "months": [1, 6], "emoji", "color": "#hex", "goal" }],
  "drills": {                                    // keyed by drill id, reused across skills
    "<drillId>": {
      "name", "type": "warmup" | "mobility" | "activation" | "cooldown" | "trampoline",
      "durationSec"?: number, "reps"?: number,   // one of the two
      "description", "cue"
    }
  },
  "timing": { "prestartSec": 5, "transitionSec": 10, "switchSidesSec": 5 },
  "blocks": [{                                   // guided player blocks (Step 2)
    "id", "title", "short", "icon": "Zap|Target|Wind", "color", "minutes",
    "description", "safety", "drills": ["<drillId>"]
  }],
  // drills may also carry "sides": true (played left then right), "cues": ["short cue"],
  // and "videoSrc": "/videos/<id>.mp4" (optional looping demo; the SVG pose is the fallback)
  // drills may also carry "callout": "spoken at start", "instant": true (no transition before it), "safety": "string"
  "trampoline": {                                // upright only: no flips, somersaults or inversions
    "safety": ["string"], "note": "string", "transitionSec": 8,
    "workouts": [{ "id", "title", "short", "icon", "color", "description", "drills": [{ "id": "<drillId>", "sec": 15 }] }],
    "shufflePool": ["<drillId>"]                 // moves the Shuffle Challenge picks from
  },
  "muscleZones": {                               // Stretch & Muscle Map
    "note": "string",
    "zones": [{ "id", "name", "emoji", "color", "views": ["front"|"back"], "helps", "usedIn": ["string"], "stretches": ["<drillId>"], "safety" }]
  },
  // blocks may set "pinFirst": true so "Mix up the moves" keeps their first move first
  "sessionTemplate": {
    "generalWarmup": ["<drillId>"], "cooldown": ["<drillId>"],
    "focusSkillCount": 3, "targetMinutes": [10, 15]
  },
  "skills": [{
    "id", "phaseId", "order", "name", "category", "emoji", "summary",
    "prerequisites": ["<skillId>"],
    "masteryCriteria": ["string"],
    "formCues": ["string"],
    "safetyNotes": ["string"],
    "prep": ["<drillId>"],                       // "Body Prep for This Move"
    "requiresParentCheck": boolean               // grown-up confirms before Mastered
  }]
}
```

## Saved progress (localStorage `isaac-gymnastics:v1`)
```jsonc
{
  "schemaVersion": 1,
  "profile": { "name", "age", "startDate": "YYYY-MM-DD" },
  "skills": { "<skillId>": { "status": "not_started|learning|practicing|mastered", "practiceCount", "lastPracticed", "masteredAt" } },
  "sessions": [{ "id", "date": "YYYY-MM-DD", "at": "ISO", "type": "skill|block|prep|trampoline|custom|stretch", "title"?, "blockIds": [], "skillIds": [], "durationSec" }],
  "customRoutines": [{ "id", "name", "drillIds": [], "createdAt", "updatedAt" }],
  "rewards": {
    "settings": { "choreDailyPts": 10, "sessionPts": 25, "sessionsPerWeek": 3, "weeklyBonusPts": 30, "bonusChoreDays": 5, "smallLizard": 500, "bigLizard": 1500 },
    "treats": [{ "id", "name", "emoji", "price": "$0.50", "cost": 90 }],
    "ledger": [{ "id", "delta": "+/- points", "reason", "note"?, "timestamp", "source": "auto|parent", "kind": "chore|session|bonus|adjust|treat|lizard|confirm", "date", "week": "YYYY-MM-DD (Monday)", "ref"?, "voidedAt"? }],
    "confirmedWeeks": { "<weekKey>": { "at", "total" } },
    "lizards": { "m:YYYY-MM | d:<season>": "ISO date redeemed" }
  },
  "settings": { "parentPin": null, "audioMode": "voice|beeps|off", "shuffleBlocks": false, "installPillDismissed": false, "trailTheme": "classic", "previewFutureMonths": false }
}
```
Export wraps this as `{ app: "isaac-gymnastics", exportedAt, data }`.
