import { useEffect, useState, FormEvent } from 'react';
import { X } from 'lucide-react';
import { ACTIVITY_CATEGORIES, getCurrentDatetimeInput } from '../data/seed';
import { ActivityCategory, ActivityRecord } from '../types/fitness';

interface LogActivityModalProps {
  isOpen: boolean;
  editingRecord: ActivityRecord | null;
  prefill?: Partial<ActivityRecord> | null;
  onClose: () => void;
  onSave: (record: ActivityRecord) => void;
}

export function LogActivityModal({
  isOpen,
  editingRecord,
  prefill,
  onClose,
  onSave,
}: LogActivityModalProps) {
  const [name, setName] = useState('');
  const [category, setCategory] = useState<ActivityCategory>('Running');
  const [datetime, setDatetime] = useState(getCurrentDatetimeInput());
  const [steps, setSteps] = useState('0');
  const [duration, setDuration] = useState('30');
  const [calories, setCalories] = useState('220');
  const [distance, setDistance] = useState('2.5');
  const [manualCalories, setManualCalories] = useState(true);
  const [notes, setNotes] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setError(null);
    if (editingRecord) {
      setName(editingRecord.name);
      setCategory(editingRecord.category);
      setDatetime(editingRecord.datetime);
      setSteps(String(editingRecord.steps));
      setDuration(String(editingRecord.duration));
      setCalories(String(editingRecord.calories));
      setDistance(String(editingRecord.distance));
      setManualCalories(editingRecord.manualCalories);
      setNotes(editingRecord.notes ?? '');
    } else if (prefill) {
      setName(prefill.name ?? '');
      setCategory(prefill.category ?? 'Running');
      setDatetime(prefill.datetime ?? getCurrentDatetimeInput());
      setSteps(String(prefill.steps ?? 0));
      setDuration(String(prefill.duration ?? 30));
      setCalories(String(prefill.calories ?? 220));
      setDistance(String(prefill.distance ?? 0));
      setManualCalories(prefill.manualCalories ?? false);
      setNotes(prefill.notes ?? '');
    } else {
      setName('');
      setCategory('Walking');
      setDatetime(getCurrentDatetimeInput());
      setSteps('0');
      setDuration('30');
      setCalories('220');
      setDistance('2.5');
      setManualCalories(true);
      setNotes('');
    }
  }, [isOpen, editingRecord, prefill]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    const durNum = Number(duration);
    const calNum = Number(calories);
    const stepsNum = Math.max(0, Number(steps) || 0);
    const distNum = Math.max(0, Number(distance) || 0);

    if (!trimmedName || !Number.isFinite(durNum) || durNum <= 0 || !Number.isFinite(calNum) || calNum <= 0) {
      setError('Please enter an activity name, positive duration, and calories burned.');
      return;
    }

    onSave({
      id: editingRecord?.id ?? `rec-${Date.now()}`,
      name: trimmedName,
      category,
      datetime: datetime || getCurrentDatetimeInput(),
      steps: Math.round(stepsNum),
      duration: Math.round(durNum),
      calories: Math.round(calNum),
      distance: Math.round(distNum * 10) / 10,
      manualCalories,
      notes: notes.trim(),
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy/60 backdrop-blur-[2px]"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="log-modal-title"
        className="w-full max-w-lg rounded-xl bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant p-6 flex flex-col gap-4 max-h-[90vh] overflow-y-auto shadow-xl"
      >
        <header className="flex items-center justify-between gap-2 pb-3 border-b border-light-outline-variant dark:border-dark-outline-variant">
          <h2
            id="log-modal-title"
            className="font-headline text-[22px] leading-[28px] font-bold tracking-[-0.25px] text-light-on-surface dark:text-dark-on-surface"
          >
            {editingRecord ? 'Edit Activity' : 'Log Your Activity'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="w-9 h-9 rounded-full flex items-center justify-center text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </header>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
          <label className="flex flex-col gap-1.5">
            <span className="text-[12px] font-semibold tracking-[0.25px] text-light-on-surface dark:text-dark-on-surface">
              Activity name *
            </span>
            <input
              type="text"
              required
              autoFocus
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Evening Tempo Run"
              className="w-full min-h-[44px] px-4 py-2 rounded-md bg-light-surface dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-[14px] text-light-on-surface dark:text-dark-on-surface placeholder:text-light-outline focus:border-electric-blue focus:ring-2 focus:ring-electric-blue focus:outline-none"
            />
          </label>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="flex flex-col gap-1.5">
              <span className="text-[12px] font-semibold tracking-[0.25px] text-light-on-surface dark:text-dark-on-surface">
                Exercise category *
              </span>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as ActivityCategory)}
                className="w-full min-h-[44px] px-3 py-2 rounded-md bg-light-surface dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-[14px] text-light-on-surface dark:text-dark-on-surface focus:border-electric-blue focus:ring-2 focus:ring-electric-blue focus:outline-none"
              >
                {ACTIVITY_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="text-[12px] font-semibold tracking-[0.25px] text-light-on-surface dark:text-dark-on-surface">
                Date &amp; time *
              </span>
              <input
                type="datetime-local"
                required
                value={datetime}
                onChange={(e) => setDatetime(e.target.value)}
                className="w-full min-h-[44px] px-3 py-2 rounded-md bg-light-surface dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-[14px] text-light-on-surface dark:text-dark-on-surface tabular-nums focus:border-electric-blue focus:ring-2 focus:ring-electric-blue focus:outline-none"
              />
            </label>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <label className="flex flex-col gap-1.5">
              <span className="text-[12px] font-semibold tracking-[0.25px] text-light-on-surface dark:text-dark-on-surface">
                Steps
              </span>
              <input
                type="number"
                min="0"
                value={steps}
                onChange={(e) => setSteps(e.target.value)}
                className="w-full min-h-[44px] px-3 py-2 rounded-md bg-light-surface dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-[14px] font-mono text-light-on-surface dark:text-dark-on-surface tabular-nums focus:border-electric-blue focus:ring-2 focus:ring-electric-blue focus:outline-none"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="text-[12px] font-semibold tracking-[0.25px] text-light-on-surface dark:text-dark-on-surface">
                Duration (min) *
              </span>
              <input
                type="number"
                min="1"
                required
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                className="w-full min-h-[44px] px-3 py-2 rounded-md bg-light-surface dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-[14px] font-mono text-light-on-surface dark:text-dark-on-surface tabular-nums focus:border-electric-blue focus:ring-2 focus:ring-electric-blue focus:outline-none"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="text-[12px] font-semibold tracking-[0.25px] text-light-on-surface dark:text-dark-on-surface">
                Calories *
              </span>
              <input
                type="number"
                min="1"
                required
                value={calories}
                onChange={(e) => setCalories(e.target.value)}
                className="w-full min-h-[44px] px-3 py-2 rounded-md bg-light-surface dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-[14px] font-mono text-light-on-surface dark:text-dark-on-surface tabular-nums focus:border-electric-blue focus:ring-2 focus:ring-electric-blue focus:outline-none"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="text-[12px] font-semibold tracking-[0.25px] text-light-on-surface dark:text-dark-on-surface">
                Distance (km)
              </span>
              <input
                type="number"
                min="0"
                step="0.1"
                value={distance}
                onChange={(e) => setDistance(e.target.value)}
                className="w-full min-h-[44px] px-3 py-2 rounded-md bg-light-surface dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-[14px] font-mono text-light-on-surface dark:text-dark-on-surface tabular-nums focus:border-electric-blue focus:ring-2 focus:ring-electric-blue focus:outline-none"
              />
            </label>
          </div>

          <label className="flex items-center gap-2.5 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={manualCalories}
              onChange={(e) => setManualCalories(e.target.checked)}
              className="w-4 h-4 rounded-sm border-light-outline-variant text-electric-blue focus:ring-electric-blue"
            />
            <span className="text-[14px] text-light-on-surface dark:text-dark-on-surface">
              Calories manually entered (uncheck if estimated)
            </span>
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="text-[12px] font-semibold tracking-[0.25px] text-light-on-surface dark:text-dark-on-surface">
              Personal notes
            </span>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="How did the session feel?"
              className="w-full px-4 py-2 rounded-md bg-light-surface dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-[14px] text-light-on-surface dark:text-dark-on-surface placeholder:text-light-outline focus:border-electric-blue focus:ring-2 focus:ring-electric-blue focus:outline-none resize-none"
            />
          </label>

          {error && (
            <p role="alert" className="text-[14px] font-semibold text-light-error dark:text-dark-error">
              {error}
            </p>
          )}

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 min-h-[44px] rounded-md bg-light-surface-container-low dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface font-semibold text-[14px] hover:bg-light-surface-container dark:hover:bg-dark-surface-container-high transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 min-h-[44px] rounded-md bg-light-primary dark:bg-dark-primary-container text-light-on-primary dark:text-dark-on-primary-container font-semibold text-[14px] hover:bg-electric-blue transition-colors"
            >
              {editingRecord ? 'Save Changes' : 'Save Activity'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
