import { useState } from 'react';
import { ChartMetric, DailyGoals, WeeklyDayPoint } from '../types/fitness';

interface WeeklyActivityChartProps {
  data: WeeklyDayPoint[];
  metric: ChartMetric;
  goals: DailyGoals;
  onMetricChange: (metric: ChartMetric) => void;
  compact?: boolean;
}

const METRIC_META: Record<
  ChartMetric,
  { label: string; subtitle: string; unit: string; colorClass: string; activeTextClass: string }
> = {
  steps: {
    label: 'Steps',
    subtitle: 'Daily steps across the last 7 days',
    unit: 'steps',
    colorClass: 'bg-accent-green',
    activeTextClass: 'text-electric-blue dark:text-dark-primary',
  },
  calories: {
    label: 'Calories',
    subtitle: 'Daily calories burned across the last 7 days',
    unit: 'kcal',
    colorClass: 'bg-accent-orange',
    activeTextClass: 'text-electric-blue dark:text-dark-primary',
  },
  duration: {
    label: 'Minutes',
    subtitle: 'Daily workout minutes across the last 7 days',
    unit: 'min',
    colorClass: 'bg-electric-blue',
    activeTextClass: 'text-electric-blue dark:text-dark-primary',
  },
};

export function WeeklyActivityChart({
  data,
  metric,
  goals,
  onMetricChange,
  compact = false,
}: WeeklyActivityChartProps) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const meta = METRIC_META[metric];

  const targetVal =
    metric === 'steps' ? goals.steps : metric === 'calories' ? goals.calories : goals.duration;
  const maxVal = Math.max(1, targetVal, ...data.map((d) => d[metric]));
  const sum = data.reduce((acc, d) => acc + d[metric], 0);
  const avg = Math.round(sum / Math.max(1, data.length));
  const targetPct = Math.min(100, Math.round((targetVal / maxVal) * 100));

  const formatVal = (val: number) =>
    metric === 'steps' ? (val >= 1000 ? `${(val / 1000).toFixed(1)}k` : String(val)) : String(val);

  if (compact) {
    return (
      <article className="rounded-lg bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant p-4 flex flex-col gap-4">
        <header className="flex items-center justify-between gap-2">
          <h2 className="font-headline text-[18px] leading-[24px] font-bold text-light-on-surface dark:text-dark-on-surface">
            Weekly Steps
          </h2>
          <span className="text-[12px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
            Avg {avg >= 1000 ? `${(avg / 1000).toFixed(1)}k` : avg}
          </span>
        </header>
        <div className="grid grid-cols-7 gap-1 items-end h-32 pt-2 border-b border-light-outline-variant dark:border-dark-outline-variant pb-1">
          {data.map((d, idx) => {
            const val = d.steps;
            const heightPct = Math.max(10, Math.round((val / maxVal) * 100));
            const isToday = idx === data.length - 1;
            return (
              <div key={d.day} className="flex flex-col items-center justify-end h-full gap-1">
                <div
                  className={`w-5 rounded-t-sm transition-[height] duration-300 ${
                    isToday ? 'bg-electric-blue opacity-100' : 'bg-accent-green opacity-75'
                  }`}
                  style={{ height: `${heightPct}%` }}
                  title={`${d.day}: ${val.toLocaleString()} steps`}
                />
                <span
                  className={`text-[12px] font-medium ${
                    isToday
                      ? 'text-electric-blue dark:text-dark-primary'
                      : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                  }`}
                >
                  {d.shortLabel}
                </span>
              </div>
            );
          })}
        </div>
      </article>
    );
  }

  return (
    <article className="lg:col-span-7 rounded-lg bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant p-6 flex flex-col justify-between gap-6">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-headline text-[18px] leading-[24px] font-bold tracking-[-0.1px] text-light-on-surface dark:text-dark-on-surface">
            Weekly Activity Graph
          </h2>
          <p className="text-[14px] leading-[20px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
            {meta.subtitle}
          </p>
        </div>

        <div
          className="inline-flex rounded-md bg-light-surface-container-low dark:bg-dark-surface-container p-1 gap-1"
          role="tablist"
          aria-label="Chart metric"
        >
          {(['steps', 'calories', 'duration'] as ChartMetric[]).map((m) => {
            const active = metric === m;
            return (
              <button
                key={m}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onMetricChange(m)}
                className={`px-4 py-1.5 rounded-sm text-[12px] font-semibold whitespace-nowrap shrink-0 transition-colors ${
                  active
                    ? 'bg-light-surface dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface shadow-sm'
                    : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
                }`}
              >
                {METRIC_META[m].label}
              </button>
            );
          })}
        </div>
      </header>

      <div className="relative h-60 pt-6">
        {/* Target dashed line */}
        <div
          className="absolute inset-x-0 border-t border-dashed border-light-outline-variant dark:border-dark-outline-variant pointer-events-none flex justify-end"
          style={{ bottom: `calc(24px + ${targetPct * 0.78}%)` }}
        >
          <span className="-mt-5 px-1.5 text-[11px] font-mono text-light-on-surface-variant dark:text-dark-on-surface-variant bg-light-surface dark:bg-dark-surface">
            Goal {formatVal(targetVal)}
          </span>
        </div>

        <div className="grid grid-cols-7 gap-2 sm:gap-4 items-end h-full border-b border-light-outline-variant dark:border-dark-outline-variant pb-2">
          {data.map((d, idx) => {
            const val = d[metric];
            const heightPct = Math.max(8, Math.round((val / maxVal) * 100));
            const isToday = idx === data.length - 1;
            const isHovered = hoveredIdx === idx;
            return (
              <div
                key={d.day}
                onMouseEnter={() => setHoveredIdx(idx)}
                onMouseLeave={() => setHoveredIdx(null)}
                className="relative flex flex-col items-center justify-end h-full gap-1.5 cursor-default"
              >
                <span
                  className={`font-mono text-[12px] font-semibold tabular-nums transition-opacity ${
                    isHovered || isToday
                      ? 'text-light-on-surface dark:text-dark-on-surface'
                      : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                  }`}
                >
                  {formatVal(val)}
                </span>
                <div className="w-full flex-1 flex items-end justify-center max-w-[40px]">
                  <div
                    className={`w-full rounded-t-md transition-[height,opacity] duration-300 ${meta.colorClass} ${
                      isToday || isHovered ? 'opacity-100' : 'opacity-75'
                    }`}
                    style={{ height: `${heightPct}%` }}
                  />
                </div>
                <span
                  className={`text-[12px] font-semibold ${
                    isToday
                      ? meta.activeTextClass
                      : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                  }`}
                >
                  {isToday ? 'Today' : d.day}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      <footer className="flex flex-wrap items-center justify-between gap-2 text-light-on-surface-variant dark:text-dark-on-surface-variant">
        <span className="text-[14px] tabular-nums">
          7-day average: <strong className="font-semibold text-light-on-surface dark:text-dark-on-surface">{avg.toLocaleString()} {meta.unit}</strong>
        </span>
        <span className="text-[12px] font-medium tabular-nums">
          Target line: {targetVal.toLocaleString()} {meta.unit}
        </span>
      </footer>
    </article>
  );
}
