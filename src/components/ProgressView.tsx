import { useMemo, useState } from 'react';
import { Flame, Footprints, Medal, TrendingUp } from 'lucide-react';
import { THIRTY_DAY_TREND } from '../data/seed';
import { ActivityRecord, ChartMetric, DailyGoals, WeeklyDayPoint } from '../types/fitness';

interface ProgressViewProps {
  records: ActivityRecord[];
  weeklyData: WeeklyDayPoint[];
  goals: DailyGoals;
  streakDays: number;
}

export function ProgressView({
  records,
  weeklyData,
  goals,
  streakDays,
}: ProgressViewProps) {
  const [range, setRange] = useState<'7d' | '30d'>('7d');
  const [metric, setMetric] = useState<ChartMetric>('steps');

  const chartSeries = useMemo(() => {
    if (range === '7d') {
      return weeklyData.map((d) => ({
        label: d.day,
        value: d[metric],
      }));
    }
    return THIRTY_DAY_TREND.map((w) => ({
      label: w.label,
      value: w[metric],
    }));
  }, [range, metric, weeklyData]);

  const maxVal = Math.max(1, ...chartSeries.map((c) => c.value));
  const avgVal = Math.round(
    chartSeries.reduce((acc, c) => acc + c.value, 0) / Math.max(1, chartSeries.length)
  );

  const unit = metric === 'steps' ? 'steps' : metric === 'calories' ? 'kcal' : 'min';
  const barColor =
    metric === 'steps'
      ? 'bg-accent-green'
      : metric === 'calories'
      ? 'bg-accent-orange'
      : 'bg-electric-blue';

  const categoryBreakdown = useMemo(() => {
    const totals = new Map<string, number>();
    let grandTotal = 0;
    records.forEach((r) => {
      const next = (totals.get(r.category) ?? 0) + r.calories;
      totals.set(r.category, next);
      grandTotal += r.calories;
    });
    return Array.from(totals.entries())
      .map(([category, calories]) => ({
        category,
        calories,
        pct: grandTotal > 0 ? Math.round((calories / grandTotal) * 100) : 0,
      }))
      .sort((a, b) => b.calories - a.calories);
  }, [records]);

  const bestStepDay = weeklyData.reduce((best, d) => (d.steps > best.steps ? d : best), weeklyData[0]);
  const bestCalDay = weeklyData.reduce(
    (best, d) => (d.calories > best.calories ? d : best),
    weeklyData[0]
  );
  const longestSession = records.reduce(
    (best, r) => (r.duration > best ? r.duration : best),
    0
  );

  const daysHitGoal = weeklyData.filter((d) => d.steps >= goals.steps).length;

  return (
    <div className="flex flex-col gap-6">
      {/* Personal Records Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4 items-stretch">
        <article className="h-full rounded-lg bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant p-5 flex flex-col justify-between gap-2">
          <div className="flex items-center gap-2 text-accent-green dark:text-accent-green-soft">
            <Footprints className="w-4 h-4" aria-hidden="true" />
            <span className="text-[12px] font-semibold">Best Step Day</span>
          </div>
          <span className="font-display text-[26px] leading-[32px] font-bold text-light-on-surface dark:text-dark-on-surface tabular-nums">
            {bestStepDay.steps.toLocaleString()}
          </span>
          <span className="text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
            {bestStepDay.day} · 7-day peak
          </span>
        </article>

        <article className="h-full rounded-lg bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant p-5 flex flex-col justify-between gap-2">
          <div className="flex items-center gap-2 text-accent-orange dark:text-dark-tertiary">
            <Flame className="w-4 h-4" aria-hidden="true" />
            <span className="text-[12px] font-semibold">Peak Calorie Burn</span>
          </div>
          <span className="font-display text-[26px] leading-[32px] font-bold text-light-on-surface dark:text-dark-on-surface tabular-nums">
            {bestCalDay.calories.toLocaleString()} kcal
          </span>
          <span className="text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
            {bestCalDay.day} · 7-day peak
          </span>
        </article>

        <article className="h-full rounded-lg bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant p-5 flex flex-col justify-between gap-2">
          <div className="flex items-center gap-2 text-electric-blue dark:text-dark-primary">
            <Medal className="w-4 h-4" aria-hidden="true" />
            <span className="text-[12px] font-semibold">Longest Logged Session</span>
          </div>
          <span className="font-display text-[26px] leading-[32px] font-bold text-light-on-surface dark:text-dark-on-surface tabular-nums">
            {longestSession} min
          </span>
          <span className="text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Current record store
          </span>
        </article>

        <article className="h-full rounded-lg bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant p-5 flex flex-col justify-between gap-2">
          <div className="flex items-center gap-2 text-accent-green dark:text-accent-green-soft">
            <TrendingUp className="w-4 h-4" aria-hidden="true" />
            <span className="text-[12px] font-semibold">Active Streak</span>
          </div>
          <span className="font-display text-[26px] leading-[32px] font-bold text-light-on-surface dark:text-dark-on-surface tabular-nums">
            {streakDays} days
          </span>
          <span className="text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
            {daysHitGoal} of 7 days met step target
          </span>
        </article>
      </section>

      {/* Main Trend Chart */}
      <section className="rounded-lg bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant p-6 flex flex-col gap-6">
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-headline text-[18px] leading-[24px] font-bold text-light-on-surface dark:text-dark-on-surface">
              Performance Trend
            </h2>
            <p className="text-[14px] text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
              {range === '7d' ? 'Daily' : 'Weekly average'} {metric} · Average {avgVal.toLocaleString()} {unit}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div
              className="inline-flex rounded-md bg-light-surface-container-low dark:bg-dark-surface-container p-1 gap-1"
              role="tablist"
              aria-label="Date range"
            >
              {(['7d', '30d'] as const).map((r) => (
                <button
                  key={r}
                  type="button"
                  role="tab"
                  aria-selected={range === r}
                  onClick={() => setRange(r)}
                  className={`px-3 py-1.5 rounded-sm text-[12px] font-semibold whitespace-nowrap transition-colors ${
                    range === r
                      ? 'bg-light-surface dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface shadow-sm'
                      : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                  }`}
                >
                  {r === '7d' ? '7 Days' : '30 Days'}
                </button>
              ))}
            </div>

            <div
              className="inline-flex rounded-md bg-light-surface-container-low dark:bg-dark-surface-container p-1 gap-1"
              role="tablist"
              aria-label="Metric"
            >
              {(['steps', 'calories', 'duration'] as ChartMetric[]).map((m) => (
                <button
                  key={m}
                  type="button"
                  role="tab"
                  aria-selected={metric === m}
                  onClick={() => setMetric(m)}
                  className={`px-3 py-1.5 rounded-sm text-[12px] font-semibold capitalize whitespace-nowrap transition-colors ${
                    metric === m
                      ? 'bg-light-surface dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface shadow-sm'
                      : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                  }`}
                >
                  {m === 'duration' ? 'Minutes' : m}
                </button>
              ))}
            </div>
          </div>
        </header>

        <div
          className={`grid gap-3 items-end h-56 pt-6 border-b border-light-outline-variant dark:border-dark-outline-variant pb-2 ${
            range === '7d' ? 'grid-cols-7' : 'grid-cols-4'
          }`}
        >
          {chartSeries.map((pt, idx) => {
            const pct = Math.max(10, Math.round((pt.value / maxVal) * 100));
            const isLatest = idx === chartSeries.length - 1;
            return (
              <div key={pt.label} className="flex flex-col items-center justify-end h-full gap-1.5">
                <span className="font-mono text-[12px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                  {metric === 'steps' ? `${(pt.value / 1000).toFixed(1)}k` : pt.value}
                </span>
                <div className="w-full flex-1 flex items-end justify-center max-w-[52px]">
                  <div
                    className={`w-full rounded-t-md transition-[height] duration-300 ${barColor} ${
                      isLatest ? 'opacity-100' : 'opacity-75'
                    }`}
                    style={{ height: `${pct}%` }}
                  />
                </div>
                <span
                  className={`text-[12px] font-semibold ${
                    isLatest
                      ? 'text-electric-blue dark:text-dark-primary'
                      : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                  }`}
                >
                  {pt.label}
                </span>
              </div>
            );
          })}
        </div>
      </section>

      {/* Bottom Split: Consistency + Category Breakdown */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <article className="lg:col-span-6 rounded-lg bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant p-6 flex flex-col gap-4">
          <div>
            <h3 className="font-headline text-[18px] leading-[24px] font-bold text-light-on-surface dark:text-dark-on-surface">
              Weekly Consistency
            </h3>
            <p className="text-[14px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Daily progress compared against your {goals.steps.toLocaleString()}-step target.
            </p>
          </div>
          <div className="grid grid-cols-7 gap-2 pt-2">
            {weeklyData.map((d) => {
              const hit = d.steps >= goals.steps;
              const pct = Math.min(100, Math.round((d.steps / Math.max(1, goals.steps)) * 100));
              return (
                <div
                  key={d.day}
                  className={`rounded-md p-2.5 flex flex-col items-center gap-1.5 border ${
                    hit
                      ? 'bg-accent-green-soft/70 dark:bg-accent-green/20 border-accent-green/40'
                      : 'bg-light-surface-container-low dark:bg-dark-surface-container border-transparent'
                  }`}
                >
                  <span className="text-[12px] font-semibold text-light-on-surface dark:text-dark-on-surface">
                    {d.day}
                  </span>
                  <span
                    className={`font-mono text-[12px] font-semibold tabular-nums ${
                      hit
                        ? 'text-on-accent-green-soft dark:text-accent-green-soft'
                        : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                    }`}
                  >
                    {pct}%
                  </span>
                </div>
              );
            })}
          </div>
        </article>

        <article className="lg:col-span-6 rounded-lg bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant p-6 flex flex-col gap-4">
          <div>
            <h3 className="font-headline text-[18px] leading-[24px] font-bold text-light-on-surface dark:text-dark-on-surface">
              Calorie Split by Category
            </h3>
            <p className="text-[14px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Breakdown across your logged workouts.
            </p>
          </div>
          {categoryBreakdown.length === 0 ? (
            <p className="text-[14px] text-light-on-surface-variant dark:text-dark-on-surface-variant py-4">
              Log workouts to see your category distribution.
            </p>
          ) : (
            <div className="flex flex-col gap-3">
              {categoryBreakdown.map((item) => (
                <div key={item.category} className="flex flex-col gap-1.5">
                  <div className="flex items-center justify-between text-[13px]">
                    <span className="font-semibold text-light-on-surface dark:text-dark-on-surface">
                      {item.category}
                    </span>
                    <span className="font-mono text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                      {item.calories.toLocaleString()} kcal · {item.pct}%
                    </span>
                  </div>
                  <div className="w-full h-2.5 rounded-full bg-light-surface-container dark:bg-dark-surface-container overflow-hidden">
                    <div
                      className="h-full rounded-full bg-electric-blue transition-[width] duration-300"
                      style={{ width: `${item.pct}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </article>
      </section>
    </div>
  );
}
