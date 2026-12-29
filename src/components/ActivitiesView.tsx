import { useMemo, useState } from 'react';
import { Download, Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { exportRecordsToCsv, formatRecordDate } from '../data/seed';
import { ActivityCategory, ActivityRecord } from '../types/fitness';
import { CategoryIcon, getCategoryTintClass } from './CategoryIcon';

interface ActivitiesViewProps {
  records: ActivityRecord[];
  onAddActivity: () => void;
  onEditActivity: (record: ActivityRecord) => void;
  onDeleteActivity: (id: string) => void;
}

type SourceFilter = 'all' | 'manual' | 'estimated';
type SortOption = 'newest' | 'calories' | 'duration' | 'steps';

export function ActivitiesView({
  records,
  onAddActivity,
  onEditActivity,
  onDeleteActivity,
}: ActivitiesViewProps) {
  const [query, setQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<ActivityCategory | 'All'>('All');
  const [sourceFilter, setSourceFilter] = useState<SourceFilter>('all');
  const [sortBy, setSortBy] = useState<SortOption>('newest');

  const availableCategories = useMemo(() => {
    const set = new Set<ActivityCategory>(records.map((r) => r.category));
    return ['All', ...Array.from(set).sort()] as Array<ActivityCategory | 'All'>;
  }, [records]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return records
      .filter((r) => {
        if (categoryFilter !== 'All' && r.category !== categoryFilter) return false;
        if (sourceFilter === 'manual' && !r.manualCalories) return false;
        if (sourceFilter === 'estimated' && r.manualCalories) return false;
        if (q) {
          const haystack = `${r.name} ${r.category} ${r.notes ?? ''}`.toLowerCase();
          if (!haystack.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => {
        switch (sortBy) {
          case 'calories':
            return b.calories - a.calories;
          case 'duration':
            return b.duration - a.duration;
          case 'steps':
            return b.steps - a.steps;
          default:
            return b.datetime.localeCompare(a.datetime);
        }
      });
  }, [records, query, categoryFilter, sourceFilter, sortBy]);

  const summary = useMemo(
    () =>
      filtered.reduce(
        (acc, r) => ({
          steps: acc.steps + r.steps,
          calories: acc.calories + r.calories,
          duration: acc.duration + r.duration,
          distance: acc.distance + r.distance,
        }),
        { steps: 0, calories: 0, duration: 0, distance: 0 }
      ),
    [filtered]
  );

  return (
    <div className="flex flex-col gap-6">
      {/* Compact Filtered Summary Bar */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <article className="rounded-lg bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant p-5 flex flex-col gap-1">
          <span className="text-[12px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Sessions Shown
          </span>
          <span className="font-display text-[26px] leading-[32px] font-bold text-light-on-surface dark:text-dark-on-surface tabular-nums">
            {filtered.length}
          </span>
        </article>
        <article className="rounded-lg bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant p-5 flex flex-col gap-1">
          <span className="text-[12px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Total Steps
          </span>
          <span className="font-display text-[26px] leading-[32px] font-bold text-accent-green dark:text-accent-green-soft tabular-nums">
            {summary.steps.toLocaleString()}
          </span>
        </article>
        <article className="rounded-lg bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant p-5 flex flex-col gap-1">
          <span className="text-[12px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Total Calories
          </span>
          <span className="font-display text-[26px] leading-[32px] font-bold text-accent-orange dark:text-dark-tertiary tabular-nums">
            {summary.calories.toLocaleString()} kcal
          </span>
        </article>
        <article className="rounded-lg bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant p-5 flex flex-col gap-1">
          <span className="text-[12px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Total Time &amp; Distance
          </span>
          <span className="font-display text-[26px] leading-[32px] font-bold text-light-primary dark:text-dark-primary tabular-nums">
            {summary.duration}m · {summary.distance.toFixed(1)} km
          </span>
        </article>
      </section>

      {/* Main Activity Ledger */}
      <section className="rounded-lg bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant p-5 lg:p-6 flex flex-col gap-5">
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-headline text-[18px] leading-[24px] font-bold text-light-on-surface dark:text-dark-on-surface">
              Activity Log
            </h2>
            <p className="text-[14px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Search, filter, edit, or export your saved sessions.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => exportRecordsToCsv(filtered)}
              disabled={filtered.length === 0}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-light-surface-container-low dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface text-[13px] font-semibold hover:bg-light-surface-container dark:hover:bg-dark-surface-container-high disabled:opacity-50 whitespace-nowrap shrink-0 transition-colors"
            >
              <Download className="w-4 h-4" />
              Export CSV
            </button>
            <button
              type="button"
              onClick={onAddActivity}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-electric-blue text-on-electric-blue text-[13px] font-semibold hover:bg-light-primary whitespace-nowrap shrink-0 transition-colors"
            >
              <Plus className="w-4 h-4" />
              Log Activity
            </button>
          </div>
        </header>

        {/* Controls */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[220px]">
            <Search
              className="w-4 h-4 text-light-outline absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search activity name, category, or notes..."
              className="w-full min-h-[42px] pl-10 pr-4 py-2 rounded-md bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-[14px] text-light-on-surface dark:text-dark-on-surface placeholder:text-light-outline focus:border-electric-blue focus:ring-2 focus:ring-electric-blue focus:outline-none"
            />
          </div>

          <select
            aria-label="Filter by category"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value as ActivityCategory | 'All')}
            className="min-h-[42px] px-3 py-2 rounded-md bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-[13px] font-medium text-light-on-surface dark:text-dark-on-surface focus:border-electric-blue focus:ring-2 focus:ring-electric-blue focus:outline-none"
          >
            {availableCategories.map((cat) => (
              <option key={cat} value={cat}>
                {cat === 'All' ? 'All Categories' : cat}
              </option>
            ))}
          </select>

          <select
            aria-label="Sort activities"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortOption)}
            className="min-h-[42px] px-3 py-2 rounded-md bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-[13px] font-medium text-light-on-surface dark:text-dark-on-surface focus:border-electric-blue focus:ring-2 focus:ring-electric-blue focus:outline-none"
          >
            <option value="newest">Newest First</option>
            <option value="calories">Highest Calories</option>
            <option value="duration">Longest Duration</option>
            <option value="steps">Most Steps</option>
          </select>

          <div
            className="inline-flex rounded-md bg-light-surface-container-low dark:bg-dark-surface-container p-1 gap-1"
            role="tablist"
            aria-label="Calorie entry source"
          >
            {(
              [
                { id: 'all', label: 'All' },
                { id: 'manual', label: 'Manual' },
                { id: 'estimated', label: 'Estimated' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                role="tab"
                aria-selected={sourceFilter === opt.id}
                onClick={() => setSourceFilter(opt.id)}
                className={`px-3 py-1.5 rounded-sm text-[12px] font-semibold whitespace-nowrap shrink-0 transition-colors ${
                  sourceFilter === opt.id
                    ? 'bg-light-surface dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface shadow-sm'
                    : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Records Table */}
        {filtered.length === 0 ? (
          <div className="py-12 text-center flex flex-col items-center gap-3">
            <p className="text-[14px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
              No activities match your current filters.
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setCategoryFilter('All');
                setSourceFilter('all');
              }}
              className="px-4 py-2 rounded-md bg-light-surface-container-low dark:bg-dark-surface-container text-[13px] font-semibold text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-light-outline-variant dark:border-dark-outline-variant text-[12px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  <th className="py-3 pr-4">Activity</th>
                  <th className="py-3 px-4 text-right">Steps</th>
                  <th className="py-3 px-4 text-right">Duration</th>
                  <th className="py-3 px-4 text-right">Distance</th>
                  <th className="py-3 px-4 text-right">Calories</th>
                  <th className="py-3 pl-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
                {filtered.map((record) => (
                  <tr
                    key={record.id}
                    className="hover:bg-light-surface-container-low/60 dark:hover:bg-dark-surface-container-low/50 transition-colors"
                  >
                    <td className="py-3.5 pr-4">
                      <div className="flex items-center gap-3 min-w-[200px]">
                        <div
                          className={`w-9 h-9 rounded-md flex items-center justify-center shrink-0 ${getCategoryTintClass(
                            record.category
                          )}`}
                        >
                          <CategoryIcon category={record.category} className="w-4 h-4" />
                        </div>
                        <div className="flex flex-col min-w-0">
                          <span className="text-[14px] font-semibold text-light-on-surface dark:text-dark-on-surface truncate">
                            {record.name}
                          </span>
                          <span className="text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                            {record.category} · {formatRecordDate(record.datetime)} ·{' '}
                            {record.manualCalories ? 'Manual' : 'Estimated'}
                          </span>
                          {record.notes && (
                            <span className="text-[12px] text-light-outline dark:text-dark-on-surface-variant/80 truncate max-w-md mt-0.5">
                              {record.notes}
                            </span>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono text-[13px] font-semibold text-light-on-surface dark:text-dark-on-surface tabular-nums whitespace-nowrap">
                      {record.steps.toLocaleString()}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono text-[13px] font-semibold text-light-on-surface dark:text-dark-on-surface tabular-nums whitespace-nowrap">
                      {record.duration} min
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono text-[13px] font-semibold text-light-on-surface dark:text-dark-on-surface tabular-nums whitespace-nowrap">
                      {record.distance.toFixed(1)} km
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono text-[13px] font-semibold text-accent-orange dark:text-dark-tertiary tabular-nums whitespace-nowrap">
                      {record.calories} kcal
                    </td>
                    <td className="py-3.5 pl-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => onEditActivity(record)}
                          aria-label={`Edit ${record.name}`}
                          className="p-2 rounded-md text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-electric-blue dark:hover:text-dark-primary hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteActivity(record.id)}
                          aria-label={`Delete ${record.name}`}
                          className="p-2 rounded-md text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-error dark:hover:text-dark-error hover:bg-light-error-container dark:hover:bg-dark-error-container/30"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
