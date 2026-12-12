import { ChevronRight } from "lucide-react";
import { useProgress } from "../state/progress-context";
import { journeySummary } from "../lib/journey";
import { weekSummary } from "../lib/rewards";
import { practicedToday } from "../lib/progress";
import { todayKey } from "../lib/storage";
import { useTrailTheme } from "../theme/trail";
import { LizardIcon } from "./Creatures";

// Today's "You are here" card: a mini trail of this phase, the next stop, and what
// today's practice adds. Taps through to the full Journey.
export default function JourneyCard({ onOpen }) {
  const { state } = useProgress();
  const theme = useTrailTheme();
  const {
    phase,
    phaseStops,
    belt,
    here,
    monthLizard: liz,
  } = journeySummary(state);
  const done = phaseStops.filter((s) => s.state === "done").length;
  const scoredToday = weekSummary(state.rewards).sessionDays.has(todayKey());
  const practised = practicedToday(state);
  const s = state.rewards.settings;
  const todayLine = practised
    ? scoredToday
      ? "Practice done today. You moved forward! 🎉"
      : "Practice done today. Great work!"
    : liz.reached
      ? "Finish a routine today to keep your streak going"
      : `Finish a routine today: +${s.sessionPts} pts toward the ${liz.name}`;

  return (
    <div className="surface rounded-3xl p-4 md:p-5">
      <button
        onClick={() => onOpen("trail")}
        className="group block w-full text-left active:scale-[0.99]"
        aria-label="Open my skills trail"
      >
        <div className="flex items-center gap-3">
          <span
            className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl text-2xl"
            style={{ backgroundColor: `${phase.color}26` }}
          >
            {here ? here.skill.emoji : phase.emoji}
          </span>
          <div className="min-w-0 flex-1">
            <div className="eyebrow text-indigo-600">{theme.words.here}</div>
            <div className="truncate text-lg font-black leading-tight text-slate-900">
              {here ? here.skill.name : phase.title}
            </div>
            <div className="truncate text-xs font-semibold text-slate-500">
              Phase {phase.order} · {phase.title}
            </div>
          </div>
          <ChevronRight
            size={20}
            className="shrink-0 text-slate-300 transition-transform group-hover:translate-x-0.5"
          />
        </div>

        {/* Mini trail: one dot per skill in this phase, ending at the belt camp. */}
        <div
          className="mt-4 flex items-center"
          aria-label={`${done} of ${phaseStops.length} skills done in this phase`}
        >
          {phaseStops.map((st, i) => {
            const isHere = here && st.id === here.id;
            const lit = st.state === "done" || isHere;
            return (
              <div key={st.id} className="flex flex-1 items-center">
                {i > 0 && (
                  <span
                    className="h-1 flex-1 rounded-full"
                    style={{
                      backgroundColor:
                        phaseStops[i - 1].state === "done"
                          ? theme.path.done
                          : theme.path.todo,
                    }}
                  />
                )}
                <span
                  className={`shrink-0 rounded-full ${isHere ? "trail-here h-4 w-4" : "h-2.5 w-2.5"}`}
                  style={{
                    backgroundColor: lit ? theme.node.done.bg : "#fff",
                    boxShadow: `0 0 0 2px ${lit ? theme.node.done.ring : theme.node.locked.ring}`,
                  }}
                />
              </div>
            );
          })}
          <span
            className="mx-1 h-1 w-3 rounded-full"
            style={{ backgroundColor: theme.path.todo }}
          />
          <span
            className="grid h-7 w-7 shrink-0 place-items-center rounded-full text-sm ring-2"
            style={{
              backgroundColor: belt.state === "done" ? belt.belt.color : "#fff",
              "--tw-ring-color": belt.belt.color,
            }}
            title={belt.belt.name}
          >
            {theme.icons.belt}
          </span>
        </div>
      </button>
      <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
        <button
          onClick={() => onOpen("trail")}
          className="rounded-2xl bg-slate-50 px-3 py-2 text-left ring-1 ring-slate-200/60 active:scale-[0.98]"
        >
          <div className="font-bold text-slate-400">{theme.words.next}</div>
          <div className="truncate font-extrabold text-slate-800">
            {belt.state === "done"
              ? `${belt.belt.name} earned!`
              : `${belt.belt.name} · ${belt.remaining} to go`}
          </div>
        </button>
        <button
          onClick={() => onOpen("serpent")}
          className="flex items-center gap-2 rounded-2xl px-2.5 py-2 text-left ring-1 active:scale-[0.98]"
          style={{
            backgroundColor: `${liz.color}14`,
            "--tw-ring-color": `${liz.color}40`,
          }}
        >
          <LizardIcon color={liz.color} size={26} className="shrink-0" />
          <span className="min-w-0">
            <span className="block truncate font-bold text-slate-500">
              {liz.name}
            </span>
            <span className="block truncate font-extrabold text-slate-800">
              {liz.reached
                ? liz.redeemed
                  ? "Caught! ✅"
                  : "Reached! 🎉"
                : `${liz.goal - liz.pts} pts to go`}
            </span>
          </span>
        </button>
      </div>
      <p className="mt-2.5 text-[13px] font-semibold text-slate-600">
        {todayLine}
      </p>
    </div>
  );
}
