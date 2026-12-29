import { useEffect, useState } from 'react';
import { Check, Pause, Play, Plus, RotateCcw, Square } from 'lucide-react';
import { WORKOUT_TEMPLATES, getCurrentDatetimeInput } from '../data/seed';
import { ActivityRecord, WorkoutTemplate } from '../types/fitness';
import { CategoryIcon, getCategoryTintClass } from './CategoryIcon';

interface WorkoutsViewProps {
  onQuickLogTemplate: (record: ActivityRecord) => void;
  onOpenCustomModal: (prefill: Partial<ActivityRecord>) => void;
}

export function WorkoutsView({
  onQuickLogTemplate,
  onOpenCustomModal,
}: WorkoutsViewProps) {
  const [intensityFilter, setIntensityFilter] = useState<'All' | 'Low' | 'Moderate' | 'High'>('All');
  const [activeSession, setActiveSession] = useState<WorkoutTemplate | null>(null);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [isRunning, setIsRunning] = useState(false);

  useEffect(() => {
    if (!activeSession || !isRunning) return;
    const id = window.setInterval(() => {
      setElapsedSeconds((s) => s + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [activeSession, isRunning]);

  const templates = WORKOUT_TEMPLATES.filter((t) =>
    intensityFilter === 'All' ? true : t.intensity === intensityFilter
  );

  const formatTimer = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const rem = secs % 60;
    return `${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
  };

  const handleStart = (tpl: WorkoutTemplate) => {
    setActiveSession(tpl);
    setElapsedSeconds(0);
    setIsRunning(true);
  };

  const handleCompleteSession = () => {
    if (!activeSession) return;
    const actualMinutes = Math.max(1, Math.round(elapsedSeconds / 60) || activeSession.duration);
    const ratio = actualMinutes / Math.max(1, activeSession.duration);
    onQuickLogTemplate({
      id: `rec-${Date.now()}`,
      name: activeSession.title,
      category: activeSession.category,
      duration: actualMinutes,
      calories: Math.max(10, Math.round(activeSession.estimatedCalories * Math.max(0.25, ratio))),
      steps: Math.round(activeSession.estimatedSteps * Math.max(0.25, ratio)),
      distance: Math.round(activeSession.estimatedDistance * Math.max(0.25, ratio) * 10) / 10,
      manualCalories: false,
      datetime: getCurrentDatetimeInput(),
      notes: `Completed guided session (${activeSession.intensity} intensity).`,
    });
    setActiveSession(null);
    setIsRunning(false);
    setElapsedSeconds(0);
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Live Guided Session Panel (shown when started) */}
      {activeSession && (
        <section className="rounded-lg bg-navy text-on-navy p-6 flex flex-col md:flex-row md:items-center justify-between gap-6 border border-electric-blue/50">
          <div className="flex flex-col gap-2 min-w-0">
            <span className="text-[12px] font-semibold tracking-[0.25px] text-light-inverse-primary">
              Active Session · {activeSession.category} · {activeSession.intensity} Intensity
            </span>
            <h2 className="font-headline text-[24px] leading-[30px] font-bold">
              {activeSession.title}
            </h2>
            <ol className="text-[13px] text-light-surface-dim flex flex-col gap-1 mt-1">
              {activeSession.steps.map((step, i) => (
                <li key={step} className="tabular-nums">
                  {i + 1}. {step}
                </li>
              ))}
            </ol>
          </div>

          <div className="flex flex-col items-start md:items-end gap-4 shrink-0">
            <div className="font-mono text-[40px] leading-none font-semibold text-on-navy tabular-nums">
              {formatTimer(elapsedSeconds)}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setIsRunning((r) => !r)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-electric-blue text-on-electric-blue text-[13px] font-semibold hover:bg-light-primary transition-colors"
              >
                {isRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                {isRunning ? 'Pause' : 'Resume'}
              </button>
              <button
                type="button"
                onClick={() => setElapsedSeconds(0)}
                aria-label="Reset timer"
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md bg-dark-surface-container text-on-navy text-[13px] font-semibold hover:bg-dark-surface-container-high transition-colors"
              >
                <RotateCcw className="w-4 h-4" />
                Reset
              </button>
              <button
                type="button"
                onClick={handleCompleteSession}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-accent-green text-on-accent-green text-[13px] font-semibold hover:opacity-90 transition-opacity"
              >
                <Check className="w-4 h-4" />
                Finish &amp; Log
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveSession(null);
                  setIsRunning(false);
                }}
                aria-label="Discard session"
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md bg-dark-surface-container text-light-surface-dim text-[13px] font-semibold hover:text-on-navy transition-colors"
              >
                <Square className="w-3.5 h-3.5" />
                Stop
              </button>
            </div>
          </div>
        </section>
      )}

      {/* Filter Header */}
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-headline text-[20px] leading-[26px] font-bold text-light-on-surface dark:text-dark-on-surface">
            Structured Workout Plans
          </h2>
          <p className="text-[14px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Start a guided timer session or log a template straight into today’s rings.
          </p>
        </div>

        <div
          className="inline-flex rounded-md bg-light-surface-container-low dark:bg-dark-surface-container p-1 gap-1"
          role="tablist"
          aria-label="Filter workouts by intensity"
        >
          {(['All', 'Low', 'Moderate', 'High'] as const).map((level) => (
            <button
              key={level}
              type="button"
              role="tab"
              aria-selected={intensityFilter === level}
              onClick={() => setIntensityFilter(level)}
              className={`px-3.5 py-1.5 rounded-sm text-[12px] font-semibold whitespace-nowrap shrink-0 transition-colors ${
                intensityFilter === level
                  ? 'bg-light-surface dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface shadow-sm'
                  : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
              }`}
            >
              {level}
            </button>
          ))}
        </div>
      </header>

      {/* Workout Template Grid */}
      <section className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 items-stretch">
        {templates.map((tpl) => (
          <article
            key={tpl.id}
            className="h-full rounded-lg bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant p-6 flex flex-col justify-between gap-5"
          >
            <div className="flex flex-col gap-3">
              <header className="flex items-center justify-between gap-3">
                <div
                  className={`w-10 h-10 rounded-md flex items-center justify-center shrink-0 ${getCategoryTintClass(
                    tpl.category
                  )}`}
                >
                  <CategoryIcon category={tpl.category} className="w-5 h-5" />
                </div>
                <span className="text-[12px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {tpl.category} · {tpl.intensity}
                </span>
              </header>

              <div className="flex flex-col gap-1">
                <h3 className="font-headline text-[18px] leading-[24px] font-bold text-light-on-surface dark:text-dark-on-surface">
                  {tpl.title}
                </h3>
                <p className="text-[14px] leading-[20px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {tpl.description}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px] font-mono font-semibold text-light-on-surface dark:text-dark-on-surface tabular-nums pt-1">
                <span>{tpl.duration} min</span>
                <span className="text-accent-orange dark:text-dark-tertiary">
                  ~{tpl.estimatedCalories} kcal
                </span>
                {tpl.estimatedDistance > 0 && (
                  <span className="text-accent-green dark:text-accent-green-soft">
                    {tpl.estimatedDistance.toFixed(1)} km
                  </span>
                )}
              </div>
            </div>

            <div className="flex items-center gap-2 pt-2 border-t border-light-outline-variant dark:border-dark-outline-variant">
              <button
                type="button"
                onClick={() => handleStart(tpl)}
                className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 min-h-[40px] rounded-md bg-electric-blue text-on-electric-blue text-[13px] font-semibold hover:bg-light-primary transition-colors whitespace-nowrap"
              >
                <Play className="w-4 h-4" />
                Start Timer
              </button>
              <button
                type="button"
                onClick={() =>
                  onOpenCustomModal({
                    name: tpl.title,
                    category: tpl.category,
                    duration: tpl.duration,
                    calories: tpl.estimatedCalories,
                    steps: tpl.estimatedSteps,
                    distance: tpl.estimatedDistance,
                    manualCalories: false,
                    notes: tpl.description,
                  })
                }
                className="inline-flex items-center justify-center gap-1 px-3.5 py-2.5 min-h-[40px] rounded-md bg-light-surface-container-low dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface text-[13px] font-semibold hover:bg-light-surface-container dark:hover:bg-dark-surface-container-high transition-colors whitespace-nowrap"
              >
                <Plus className="w-4 h-4" />
                Quick Log
              </button>
            </div>
          </article>
        ))}
      </section>
    </div>
  );
}
