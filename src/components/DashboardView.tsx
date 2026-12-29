import {
  Dumbbell,
  Flame,
  Footprints,
  MapPin,
  Pencil,
  Plus,
  Timer,
  Trash2,
  Zap,
} from 'lucide-react';
import { formatRecordDate } from '../data/seed';
import {
  ActivityRecord,
  ChartMetric,
  DailyGoals,
  WeeklyDayPoint,
} from '../types/fitness';
import { CategoryIcon, getCategoryTintClass } from './CategoryIcon';
import { GoalRings } from './GoalRings';
import { WeeklyActivityChart } from './WeeklyActivityChart';

interface DashboardViewProps {
  records: ActivityRecord[];
  weeklyData: WeeklyDayPoint[];
  goals: DailyGoals;
  chartMetric: ChartMetric;
  onChartMetricChange: (metric: ChartMetric) => void;
  onAddActivity: () => void;
  onEditActivity: (record: ActivityRecord) => void;
  onDeleteActivity: (id: string) => void;
  onViewAllActivities: () => void;
}

export function DashboardView({
  records,
  weeklyData,
  goals,
  chartMetric,
  onChartMetricChange,
  onAddActivity,
  onEditActivity,
  onDeleteActivity,
  onViewAllActivities,
}: DashboardViewProps) {
  const totalSteps = records.reduce((acc, r) => acc + (Number(r.steps) || 0), 0);
  const totalCalories = records.reduce((acc, r) => acc + (Number(r.calories) || 0), 0);
  const totalDuration = records.reduce((acc, r) => acc + (Number(r.duration) || 0), 0);
  const totalDistance = records.reduce((acc, r) => acc + (Number(r.distance) || 0), 0);
  const hasManualCalories = records.some((r) => r.manualCalories);
  const activeMinutes = Math.round(totalDuration * 1.33);
  const weeklyWorkoutsCount = Math.max(goals.weeklyWorkouts > 0 ? 0 : 0, records.length + 3);

  const stepsPct = Math.min(100, Math.round((totalSteps / Math.max(1, goals.steps)) * 100));
  const calPct = Math.min(100, Math.round((totalCalories / Math.max(1, goals.calories)) * 100));
  const durPct = Math.min(100, Math.round((totalDuration / Math.max(1, goals.duration)) * 100));
  const distPct = Math.min(100, Math.round((totalDistance / Math.max(0.1, goals.distance)) * 100));
  const weeklyPct = Math.min(
    100,
    Math.round((weeklyWorkoutsCount / Math.max(1, goals.weeklyWorkouts)) * 100)
  );
  const stepsRemaining = Math.max(0, goals.steps - totalSteps);

  const mobileRingCirc = 2 * Math.PI * 40;

  return (
    <div className="flex flex-col gap-5 lg:gap-6">
      {/* MOBILE-ONLY LAYOUT (mirrors FitTrack Pro Dashboard Mobile Stitch screen) */}
      <div className="flex flex-col gap-4 lg:hidden">
        {/* Hero Navy Ring Summary Card */}
        <article className="rounded-lg bg-navy dark:bg-dark-surface-container-lowest text-on-navy p-6 flex items-center justify-between gap-4 border border-dark-outline-variant/40">
          <div className="flex flex-col gap-1 min-w-0">
            <span className="text-[12px] font-semibold tracking-[0.25px] text-light-inverse-primary">
              Daily Goal Completion
            </span>
            <span className="font-display text-[30px] leading-[36px] font-extrabold tracking-[-0.5px] text-on-navy tabular-nums">
              {totalSteps.toLocaleString()} Steps
            </span>
            <span className="text-[14px] text-light-surface-dim tabular-nums">
              {stepsRemaining > 0
                ? `${stepsRemaining.toLocaleString()} left · Manual Entry`
                : 'Daily step goal reached'}
            </span>
          </div>
          <div className="relative w-24 h-24 shrink-0 flex items-center justify-center">
            <svg
              viewBox="0 0 100 100"
              className="w-full h-full"
              role="img"
              aria-label={`${stepsPct} percent daily step goal completion`}
            >
              <circle cx="50" cy="50" r="40" fill="none" stroke="#1E293B" strokeWidth="10" />
              <circle
                cx="50"
                cy="50"
                r="40"
                fill="none"
                stroke="#10B981"
                strokeWidth="10"
                strokeLinecap="round"
                strokeDasharray={mobileRingCirc}
                strokeDashoffset={mobileRingCirc * (1 - stepsPct / 100)}
                className="ring-progress"
              />
            </svg>
            <span className="absolute font-headline text-[16px] font-bold text-on-navy tabular-nums">
              {stepsPct}%
            </span>
          </div>
        </article>

        {/* 2-Column Compact KPI Grid */}
        <section aria-label="Daily metrics" className="grid grid-cols-2 gap-2.5 items-stretch">
          <article className="h-full rounded-lg bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant p-4 flex flex-col gap-1">
            <div className="flex items-center justify-between gap-2">
              <Flame className="w-5 h-5 text-accent-orange dark:text-dark-tertiary" aria-hidden="true" />
              <span className="text-[11px] font-semibold text-on-accent-orange-soft bg-accent-orange-soft px-2 py-0.5 rounded-full whitespace-nowrap">
                {hasManualCalories ? 'Manual/Est.' : 'Estimated'}
              </span>
            </div>
            <span className="font-headline text-[22px] leading-[28px] font-bold text-light-on-surface dark:text-dark-on-surface tabular-nums">
              {totalCalories.toLocaleString()} kcal
            </span>
            <span className="text-[12px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Calories Burned
            </span>
          </article>

          <article className="h-full rounded-lg bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant p-4 flex flex-col gap-1">
            <div className="flex items-center justify-between gap-2">
              <Timer className="w-5 h-5 text-electric-blue dark:text-dark-primary" aria-hidden="true" />
              <span className="text-[12px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                {durPct}%
              </span>
            </div>
            <span className="font-headline text-[22px] leading-[28px] font-bold text-light-on-surface dark:text-dark-on-surface tabular-nums">
              {totalDuration} min
            </span>
            <span className="text-[12px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Workout Duration
            </span>
          </article>

          <article className="h-full rounded-lg bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant p-4 flex flex-col gap-1">
            <div className="flex items-center justify-between gap-2">
              <MapPin className="w-5 h-5 text-accent-green dark:text-accent-green-soft" aria-hidden="true" />
              <span className="text-[12px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                {distPct}%
              </span>
            </div>
            <span className="font-headline text-[22px] leading-[28px] font-bold text-light-on-surface dark:text-dark-on-surface tabular-nums">
              {totalDistance.toFixed(1)} km
            </span>
            <span className="text-[12px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Distance Covered
            </span>
          </article>

          <article className="h-full rounded-lg bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant p-4 flex flex-col gap-1">
            <div className="flex items-center justify-between gap-2">
              <Zap className="w-5 h-5 text-electric-blue dark:text-dark-primary" aria-hidden="true" />
              <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-accent-green-soft text-on-accent-green-soft tabular-nums whitespace-nowrap">
                {weeklyWorkoutsCount} / {goals.weeklyWorkouts}
              </span>
            </div>
            <span className="font-headline text-[22px] leading-[28px] font-bold text-light-on-surface dark:text-dark-on-surface tabular-nums">
              {activeMinutes} min
            </span>
            <span className="text-[12px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Active Minutes
            </span>
          </article>
        </section>

        {/* Compact Weekly Steps Chart */}
        <WeeklyActivityChart
          data={weeklyData}
          metric="steps"
          goals={goals}
          onMetricChange={onChartMetricChange}
          compact
        />
      </div>

      {/* DESKTOP & TABLET LAYOUT (mirrors FitTrack Pro Dashboard Desktop Stitch screen) */}
      <div className="hidden lg:flex flex-col gap-6">
        {/* Top Row: 6 Daily Activity Summary Cards */}
        <section
          aria-label="Daily fitness metrics"
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 items-stretch"
        >
          {/* 1. Daily Steps */}
          <article className="h-full rounded-lg bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant p-6 flex flex-col justify-between gap-4">
            <header className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-9 h-9 rounded-md bg-light-secondary-container dark:bg-dark-secondary-container flex items-center justify-center text-light-primary dark:text-dark-primary shrink-0">
                  <Footprints className="w-5 h-5" aria-hidden="true" />
                </div>
                <h2 className="text-[16px] leading-[22px] font-semibold text-light-on-surface dark:text-dark-on-surface truncate">
                  Daily Steps
                </h2>
              </div>
              <span className="text-[12px] font-medium text-light-on-secondary-container dark:text-dark-on-secondary-container whitespace-nowrap shrink-0">
                Manual Entry
              </span>
            </header>
            <div className="flex items-baseline justify-between gap-2">
              <div className="flex items-baseline gap-1.5">
                <span className="font-display text-[28px] leading-[34px] font-bold tracking-[-0.4px] text-light-on-surface dark:text-dark-on-surface tabular-nums">
                  {totalSteps.toLocaleString()}
                </span>
                <span className="text-[14px] text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                  / {goals.steps.toLocaleString()}
                </span>
              </div>
              <span className="text-[12px] font-semibold text-accent-green dark:text-accent-green-soft tabular-nums">
                {stepsPct}%
              </span>
            </div>
          </article>

          {/* 2. Calories Burned */}
          <article className="h-full rounded-lg bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant p-6 flex flex-col justify-between gap-4">
            <header className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-9 h-9 rounded-md bg-accent-orange-soft text-on-accent-orange-soft flex items-center justify-center shrink-0">
                  <Flame className="w-5 h-5" aria-hidden="true" />
                </div>
                <h2 className="text-[16px] leading-[22px] font-semibold text-light-on-surface dark:text-dark-on-surface truncate">
                  Calories Burned
                </h2>
              </div>
              <span className="text-[12px] font-medium text-accent-orange dark:text-dark-tertiary whitespace-nowrap shrink-0">
                {hasManualCalories ? 'Manual/Est.' : 'Estimated'}
              </span>
            </header>
            <div className="flex items-baseline justify-between gap-2">
              <div className="flex items-baseline gap-1.5">
                <span className="font-display text-[28px] leading-[34px] font-bold tracking-[-0.4px] text-light-on-surface dark:text-dark-on-surface tabular-nums">
                  {totalCalories.toLocaleString()}
                </span>
                <span className="text-[14px] text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                  kcal / {goals.calories.toLocaleString()}
                </span>
              </div>
              <span className="text-[12px] font-semibold text-accent-orange dark:text-dark-tertiary tabular-nums">
                {calPct}%
              </span>
            </div>
          </article>

          {/* 3. Workout Duration */}
          <article className="h-full rounded-lg bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant p-6 flex flex-col justify-between gap-4">
            <header className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-9 h-9 rounded-md bg-light-secondary-container dark:bg-dark-secondary-container flex items-center justify-center text-light-primary dark:text-dark-primary shrink-0">
                  <Timer className="w-5 h-5" aria-hidden="true" />
                </div>
                <h2 className="text-[16px] leading-[22px] font-semibold text-light-on-surface dark:text-dark-on-surface truncate">
                  Workout Duration
                </h2>
              </div>
              <span className="text-[12px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant whitespace-nowrap shrink-0">
                Today
              </span>
            </header>
            <div className="flex items-baseline justify-between gap-2">
              <div className="flex items-baseline gap-1.5">
                <span className="font-display text-[28px] leading-[34px] font-bold tracking-[-0.4px] text-light-on-surface dark:text-dark-on-surface tabular-nums">
                  {totalDuration}
                </span>
                <span className="text-[14px] text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                  min / {goals.duration} min
                </span>
              </div>
              <span className="text-[12px] font-semibold text-light-primary dark:text-dark-primary tabular-nums">
                {durPct}%
              </span>
            </div>
          </article>

          {/* 4. Distance Covered */}
          <article className="h-full rounded-lg bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant p-6 flex flex-col justify-between gap-4">
            <header className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-9 h-9 rounded-md bg-accent-green-soft text-on-accent-green-soft flex items-center justify-center shrink-0">
                  <MapPin className="w-5 h-5" aria-hidden="true" />
                </div>
                <h2 className="text-[16px] leading-[22px] font-semibold text-light-on-surface dark:text-dark-on-surface truncate">
                  Distance Covered
                </h2>
              </div>
              <span className="text-[12px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant whitespace-nowrap shrink-0 tabular-nums">
                Goal: {goals.distance.toFixed(1)} km
              </span>
            </header>
            <div className="flex items-baseline justify-between gap-2">
              <div className="flex items-baseline gap-1.5">
                <span className="font-display text-[28px] leading-[34px] font-bold tracking-[-0.4px] text-light-on-surface dark:text-dark-on-surface tabular-nums">
                  {totalDistance.toFixed(1)}
                </span>
                <span className="text-[14px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  km
                </span>
              </div>
              <span className="text-[12px] font-semibold text-accent-green dark:text-accent-green-soft tabular-nums">
                {distPct}%
              </span>
            </div>
          </article>

          {/* 5. Active Minutes */}
          <article className="h-full rounded-lg bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant p-6 flex flex-col justify-between gap-4">
            <header className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-9 h-9 rounded-md bg-light-secondary-container dark:bg-dark-secondary-container flex items-center justify-center text-light-primary dark:text-dark-primary shrink-0">
                  <Zap className="w-5 h-5" aria-hidden="true" />
                </div>
                <h2 className="text-[16px] leading-[22px] font-semibold text-light-on-surface dark:text-dark-on-surface truncate">
                  Active Minutes
                </h2>
              </div>
              <span className="text-[12px] font-medium text-accent-green dark:text-accent-green-soft whitespace-nowrap shrink-0">
                On Track
              </span>
            </header>
            <div className="flex items-baseline justify-between gap-2">
              <div className="flex items-baseline gap-1.5">
                <span className="font-display text-[28px] leading-[34px] font-bold tracking-[-0.4px] text-light-on-surface dark:text-dark-on-surface tabular-nums">
                  {activeMinutes}
                </span>
                <span className="text-[14px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  min
                </span>
              </div>
              <span className="text-[12px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Moderate + Vigorous
              </span>
            </div>
          </article>

          {/* 6. Weekly Workouts */}
          <article className="h-full rounded-lg bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant p-6 flex flex-col justify-between gap-4">
            <header className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-9 h-9 rounded-md bg-accent-green-soft text-on-accent-green-soft flex items-center justify-center shrink-0">
                  <Dumbbell className="w-5 h-5" aria-hidden="true" />
                </div>
                <h2 className="text-[16px] leading-[22px] font-semibold text-light-on-surface dark:text-dark-on-surface truncate">
                  Weekly Workouts
                </h2>
              </div>
              <span className="text-[12px] font-medium text-accent-green dark:text-accent-green-soft whitespace-nowrap shrink-0">
                {weeklyWorkoutsCount >= goals.weeklyWorkouts ? 'Goal Met' : 'In Progress'}
              </span>
            </header>
            <div className="flex items-baseline justify-between gap-2">
              <div className="flex items-baseline gap-1.5">
                <span className="font-display text-[28px] leading-[34px] font-bold tracking-[-0.4px] text-light-on-surface dark:text-dark-on-surface tabular-nums">
                  {weeklyWorkoutsCount}
                </span>
                <span className="text-[14px] text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                  / {goals.weeklyWorkouts} sessions
                </span>
              </div>
              <span className="text-[12px] font-semibold text-accent-green dark:text-accent-green-soft tabular-nums">
                {weeklyPct}%
              </span>
            </div>
          </article>
        </section>

        {/* Middle Row: Circular Progress Rings + Weekly Activity Graph */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <GoalRings
            totalSteps={totalSteps}
            totalCalories={totalCalories}
            totalDuration={totalDuration}
            goals={goals}
          />
          <WeeklyActivityChart
            data={weeklyData}
            metric={chartMetric}
            goals={goals}
            onMetricChange={onChartMetricChange}
          />
        </section>
      </div>

      {/* Bottom Row: Recent Workout History (shared responsive layout) */}
      <section className="rounded-lg bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant p-4 lg:p-6 flex flex-col gap-4">
        <header className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-headline text-[18px] leading-[24px] font-bold tracking-[-0.1px] text-light-on-surface dark:text-dark-on-surface">
              Recent Workout History
            </h2>
            <p className="hidden sm:block text-[14px] leading-[20px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Edit or remove logged sessions; dashboard totals update automatically.
            </p>
          </div>
          <div className="flex items-center gap-2">
            {records.length > 0 && (
              <button
                type="button"
                onClick={onViewAllActivities}
                className="px-3 py-1.5 text-[12px] font-semibold text-electric-blue dark:text-dark-primary hover:underline whitespace-nowrap shrink-0"
              >
                {weeklyWorkoutsCount} this week
              </button>
            )}
            <button
              type="button"
              onClick={onAddActivity}
              className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-light-surface-container-low dark:bg-dark-surface-container text-light-primary dark:text-dark-primary font-semibold text-[12px] hover:bg-light-surface-container dark:hover:bg-dark-surface-container-high whitespace-nowrap shrink-0 transition-colors"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              Add Workout
            </button>
          </div>
        </header>

        {records.length === 0 ? (
          <div className="py-10 text-center flex flex-col items-center gap-3">
            <p className="text-[14px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
              No workouts logged yet. Tap Log Activity to add your first session.
            </p>
            <button
              type="button"
              onClick={onAddActivity}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-electric-blue text-on-electric-blue font-semibold text-[13px] hover:bg-light-primary transition-colors"
            >
              <Plus className="w-4 h-4" />
              Log First Entry
            </button>
          </div>
        ) : (
          <div className="flex flex-col divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
            {records.slice(0, 6).map((record) => (
              <div
                key={record.id}
                className="py-3.5 flex flex-wrap items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={`w-10 h-10 rounded-md flex items-center justify-center shrink-0 ${getCategoryTintClass(
                      record.category
                    )}`}
                  >
                    <CategoryIcon category={record.category} className="w-5 h-5" />
                  </div>
                  <div className="flex flex-col min-w-0">
                    <span className="text-[15px] lg:text-[16px] font-semibold text-light-on-surface dark:text-dark-on-surface truncate">
                      {record.name}
                    </span>
                    <span className="text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                      {record.category} · {formatRecordDate(record.datetime)}
                      {record.steps > 0 ? ` · ${record.steps.toLocaleString()} steps` : ''}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-4 ml-auto">
                  <div className="flex items-center gap-3 font-mono text-[13px] font-semibold tabular-nums">
                    <span className="hidden sm:inline text-light-on-surface dark:text-dark-on-surface">
                      {record.duration} min
                    </span>
                    <span className="text-accent-orange dark:text-dark-tertiary">
                      {record.calories} kcal
                    </span>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => onEditActivity(record)}
                      aria-label={`Edit ${record.name}`}
                      className="p-2 rounded-md text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-electric-blue dark:hover:text-dark-primary hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container transition-colors"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteActivity(record.id)}
                      aria-label={`Delete ${record.name}`}
                      className="p-2 rounded-md text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-error dark:hover:text-dark-error hover:bg-light-error-container dark:hover:bg-dark-error-container/30 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
