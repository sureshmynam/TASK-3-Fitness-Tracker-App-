import { DailyGoals } from '../types/fitness';

interface GoalRingsProps {
  totalSteps: number;
  totalCalories: number;
  totalDuration: number;
  goals: DailyGoals;
}

const OUTER_CIRC = 2 * Math.PI * 76; // 477.52
const MIDDLE_CIRC = 2 * Math.PI * 58; // 364.42
const INNER_CIRC = 2 * Math.PI * 40; // 251.33

export function GoalRings({
  totalSteps,
  totalCalories,
  totalDuration,
  goals,
}: GoalRingsProps) {
  const stepsPct = Math.min(100, Math.round((totalSteps / Math.max(1, goals.steps)) * 100));
  const calPct = Math.min(100, Math.round((totalCalories / Math.max(1, goals.calories)) * 100));
  const durPct = Math.min(100, Math.round((totalDuration / Math.max(1, goals.duration)) * 100));
  const overallPct = Math.round((stepsPct + calPct + durPct) / 3);

  return (
    <article className="lg:col-span-5 rounded-lg bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant p-6 flex flex-col justify-between gap-6">
      <header className="flex items-center justify-between gap-2">
        <div>
          <h2 className="font-headline text-[18px] leading-[24px] font-bold tracking-[-0.1px] text-light-on-surface dark:text-dark-on-surface">
            Daily Goal Completion
          </h2>
          <p className="text-[14px] leading-[20px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Steps, calories, and workout targets
          </p>
        </div>
        <span className="font-headline text-[18px] font-bold text-electric-blue dark:text-dark-primary tabular-nums">
          {overallPct}%
        </span>
      </header>

      <div className="flex items-center justify-center py-2">
        <div className="relative w-48 h-48 flex items-center justify-center">
          <svg
            viewBox="0 0 180 180"
            className="w-full h-full"
            role="img"
            aria-label={`Daily goal completion rings: ${overallPct}% overall`}
          >
            {/* Outer Track: Steps (Green) */}
            <circle
              cx="90"
              cy="90"
              r="76"
              fill="none"
              stroke="currentColor"
              strokeWidth="12"
              className="text-light-surface-container dark:text-dark-surface-container"
            />
            <circle
              cx="90"
              cy="90"
              r="76"
              fill="none"
              stroke="#047857"
              strokeWidth="12"
              strokeLinecap="round"
              strokeDasharray={OUTER_CIRC}
              strokeDashoffset={OUTER_CIRC * (1 - stepsPct / 100)}
              className="ring-progress"
            />

            {/* Middle Track: Calories (Orange) */}
            <circle
              cx="90"
              cy="90"
              r="58"
              fill="none"
              stroke="currentColor"
              strokeWidth="12"
              className="text-light-surface-container dark:text-dark-surface-container"
            />
            <circle
              cx="90"
              cy="90"
              r="58"
              fill="none"
              stroke="#C2410C"
              strokeWidth="12"
              strokeLinecap="round"
              strokeDasharray={MIDDLE_CIRC}
              strokeDashoffset={MIDDLE_CIRC * (1 - calPct / 100)}
              className="ring-progress"
            />

            {/* Inner Track: Workout Duration (Electric Blue) */}
            <circle
              cx="90"
              cy="90"
              r="40"
              fill="none"
              stroke="currentColor"
              strokeWidth="12"
              className="text-light-surface-container dark:text-dark-surface-container"
            />
            <circle
              cx="90"
              cy="90"
              r="40"
              fill="none"
              stroke="#2563EB"
              strokeWidth="12"
              strokeLinecap="round"
              strokeDasharray={INNER_CIRC}
              strokeDashoffset={INNER_CIRC * (1 - durPct / 100)}
              className="ring-progress"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
            <span className="font-headline text-[22px] leading-[28px] font-bold text-light-on-surface dark:text-dark-on-surface tabular-nums">
              {overallPct}%
            </span>
            <span className="text-[12px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Complete
            </span>
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-4">
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[12px] font-semibold tracking-[0.25px] text-light-on-surface dark:text-dark-on-surface flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-accent-green inline-block" aria-hidden="true" />
              Steps Goal ({goals.steps.toLocaleString()})
            </span>
            <span className="font-mono text-[13px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
              {totalSteps.toLocaleString()} / {goals.steps.toLocaleString()}
            </span>
          </div>
          <div className="w-full h-2.5 rounded-full bg-light-surface-container dark:bg-dark-surface-container overflow-hidden">
            <div
              className="h-full rounded-full bg-accent-green transition-[width] duration-300"
              style={{ width: `${stepsPct}%` }}
            />
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[12px] font-semibold tracking-[0.25px] text-light-on-surface dark:text-dark-on-surface flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-accent-orange inline-block" aria-hidden="true" />
              Calorie Burn Goal ({goals.calories.toLocaleString()} kcal)
            </span>
            <span className="font-mono text-[13px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
              {totalCalories.toLocaleString()} / {goals.calories.toLocaleString()} kcal
            </span>
          </div>
          <div className="w-full h-2.5 rounded-full bg-light-surface-container dark:bg-dark-surface-container overflow-hidden">
            <div
              className="h-full rounded-full bg-accent-orange transition-[width] duration-300"
              style={{ width: `${calPct}%` }}
            />
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[12px] font-semibold tracking-[0.25px] text-light-on-surface dark:text-dark-on-surface flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-electric-blue inline-block" aria-hidden="true" />
              Workout Duration ({goals.duration} min)
            </span>
            <span className="font-mono text-[13px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
              {totalDuration} / {goals.duration} min
            </span>
          </div>
          <div className="w-full h-2.5 rounded-full bg-light-surface-container dark:bg-dark-surface-container overflow-hidden">
            <div
              className="h-full rounded-full bg-electric-blue transition-[width] duration-300"
              style={{ width: `${durPct}%` }}
            />
          </div>
        </div>
      </div>
    </article>
  );
}
