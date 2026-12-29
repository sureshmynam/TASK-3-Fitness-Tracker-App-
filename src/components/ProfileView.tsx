import { FormEvent, useEffect, useState } from 'react';
import { Download, Moon, RotateCcw, Save, Sun } from 'lucide-react';
import { exportRecordsToCsv } from '../data/seed';
import { ActivityRecord, DailyGoals, UserProfile } from '../types/fitness';
import { Avatar } from './Avatar';

interface ProfileViewProps {
  profile: UserProfile;
  goals: DailyGoals;
  records: ActivityRecord[];
  isDark: boolean;
  onSaveProfile: (profile: UserProfile) => void;
  onSaveGoals: (goals: DailyGoals) => void;
  onToggleTheme: () => void;
  onResetDemoData: () => void;
}

export function ProfileView({
  profile,
  goals,
  records,
  isDark,
  onSaveProfile,
  onSaveGoals,
  onToggleTheme,
  onResetDemoData,
}: ProfileViewProps) {
  const [name, setName] = useState(profile.name);
  const [role, setRole] = useState(profile.role);
  const [bio, setBio] = useState(profile.bio);
  const [dailyStepAlert, setDailyStepAlert] = useState(profile.reminders.dailyStepAlert);
  const [hydrationCheck, setHydrationCheck] = useState(profile.reminders.hydrationCheck);
  const [weeklySummary, setWeeklySummary] = useState(profile.reminders.weeklySummary);

  const [stepsGoal, setStepsGoal] = useState(String(goals.steps));
  const [caloriesGoal, setCaloriesGoal] = useState(String(goals.calories));
  const [durationGoal, setDurationGoal] = useState(String(goals.duration));
  const [distanceGoal, setDistanceGoal] = useState(String(goals.distance));
  const [weeklyGoal, setWeeklyGoal] = useState(String(goals.weeklyWorkouts));

  useEffect(() => {
    setName(profile.name);
    setRole(profile.role);
    setBio(profile.bio);
    setDailyStepAlert(profile.reminders.dailyStepAlert);
    setHydrationCheck(profile.reminders.hydrationCheck);
    setWeeklySummary(profile.reminders.weeklySummary);
  }, [profile]);

  useEffect(() => {
    setStepsGoal(String(goals.steps));
    setCaloriesGoal(String(goals.calories));
    setDurationGoal(String(goals.duration));
    setDistanceGoal(String(goals.distance));
    setWeeklyGoal(String(goals.weeklyWorkouts));
  }, [goals]);

  const handleProfileSubmit = (e: FormEvent) => {
    e.preventDefault();
    onSaveProfile({
      ...profile,
      name: name.trim() || profile.name,
      role: role.trim() || profile.role,
      bio: bio.trim(),
      reminders: {
        dailyStepAlert,
        hydrationCheck,
        weeklySummary,
      },
    });
  };

  const handleGoalsSubmit = (e: FormEvent) => {
    e.preventDefault();
    onSaveGoals({
      steps: Math.max(1000, Number(stepsGoal) || 10000),
      calories: Math.max(100, Number(caloriesGoal) || 600),
      duration: Math.max(10, Number(durationGoal) || 60),
      distance: Math.max(0.5, Number(distanceGoal) || 8.0),
      weeklyWorkouts: Math.max(1, Math.min(14, Number(weeklyGoal) || 5)),
    });
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left: Profile Identity & Details */}
      <form
        onSubmit={handleProfileSubmit}
        className="lg:col-span-7 rounded-lg bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant p-6 flex flex-col gap-5"
      >
        <div className="flex items-center gap-4 pb-4 border-b border-light-outline-variant dark:border-dark-outline-variant">
          <Avatar src={profile.avatarUrl} name={profile.name} className="w-16 h-16" />
          <div className="flex flex-col min-w-0">
            <h2 className="font-headline text-[22px] leading-[28px] font-bold text-light-on-surface dark:text-dark-on-surface truncate">
              {profile.name}
            </h2>
            <span className="text-[14px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {profile.role} · {profile.streakDays}-day active streak
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="flex flex-col gap-1.5">
            <span className="text-[12px] font-semibold text-light-on-surface dark:text-dark-on-surface">
              Full name
            </span>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full min-h-[44px] px-4 py-2 rounded-md bg-light-surface dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-[14px] text-light-on-surface dark:text-dark-on-surface focus:border-electric-blue focus:ring-2 focus:ring-electric-blue focus:outline-none"
            />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="text-[12px] font-semibold text-light-on-surface dark:text-dark-on-surface">
              Focus label
            </span>
            <input
              type="text"
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="w-full min-h-[44px] px-4 py-2 rounded-md bg-light-surface dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-[14px] text-light-on-surface dark:text-dark-on-surface focus:border-electric-blue focus:ring-2 focus:ring-electric-blue focus:outline-none"
            />
          </label>
        </div>

        <label className="flex flex-col gap-1.5">
          <span className="text-[12px] font-semibold text-light-on-surface dark:text-dark-on-surface">
            Training goal note
          </span>
          <textarea
            rows={2}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            className="w-full px-4 py-2 rounded-md bg-light-surface dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-[14px] text-light-on-surface dark:text-dark-on-surface focus:border-electric-blue focus:ring-2 focus:ring-electric-blue focus:outline-none resize-none"
          />
        </label>

        <div className="flex flex-col gap-3 pt-2 border-t border-light-outline-variant dark:border-dark-outline-variant">
          <h3 className="text-[14px] font-semibold text-light-on-surface dark:text-dark-on-surface">
            Reminder Preferences
          </h3>
          <label className="flex items-center justify-between gap-4 cursor-pointer">
            <span className="text-[14px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Daily step goal reminder
            </span>
            <input
              type="checkbox"
              checked={dailyStepAlert}
              onChange={(e) => setDailyStepAlert(e.target.checked)}
              className="w-4 h-4 rounded-sm border-light-outline-variant text-electric-blue focus:ring-electric-blue"
            />
          </label>
          <label className="flex items-center justify-between gap-4 cursor-pointer">
            <span className="text-[14px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Post-workout hydration check-in
            </span>
            <input
              type="checkbox"
              checked={hydrationCheck}
              onChange={(e) => setHydrationCheck(e.target.checked)}
              className="w-4 h-4 rounded-sm border-light-outline-variant text-electric-blue focus:ring-electric-blue"
            />
          </label>
          <label className="flex items-center justify-between gap-4 cursor-pointer">
            <span className="text-[14px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Weekly progress summary digest
            </span>
            <input
              type="checkbox"
              checked={weeklySummary}
              onChange={(e) => setWeeklySummary(e.target.checked)}
              className="w-4 h-4 rounded-sm border-light-outline-variant text-electric-blue focus:ring-electric-blue"
            />
          </label>
        </div>

        <div className="flex justify-end pt-2">
          <button
            type="submit"
            className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] rounded-md bg-electric-blue text-on-electric-blue text-[14px] font-semibold hover:bg-light-primary transition-colors"
          >
            <Save className="w-4 h-4" />
            Save Profile
          </button>
        </div>
      </form>

      {/* Right: Daily Targets & Data Controls */}
      <div className="lg:col-span-5 flex flex-col gap-6">
        <form
          onSubmit={handleGoalsSubmit}
          className="rounded-lg bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant p-6 flex flex-col gap-4"
        >
          <div>
            <h2 className="font-headline text-[18px] leading-[24px] font-bold text-light-on-surface dark:text-dark-on-surface">
              Daily &amp; Weekly Targets
            </h2>
            <p className="text-[14px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Updating these recalculates your dashboard rings immediately.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <label className="flex flex-col gap-1.5">
              <span className="text-[12px] font-semibold text-light-on-surface dark:text-dark-on-surface">
                Steps / day
              </span>
              <input
                type="number"
                min="1000"
                step="500"
                value={stepsGoal}
                onChange={(e) => setStepsGoal(e.target.value)}
                className="w-full min-h-[42px] px-3 py-2 rounded-md bg-light-surface dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-mono text-[14px] text-light-on-surface dark:text-dark-on-surface tabular-nums focus:border-electric-blue focus:ring-2 focus:ring-electric-blue focus:outline-none"
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="text-[12px] font-semibold text-light-on-surface dark:text-dark-on-surface">
                Calories (kcal)
              </span>
              <input
                type="number"
                min="100"
                step="50"
                value={caloriesGoal}
                onChange={(e) => setCaloriesGoal(e.target.value)}
                className="w-full min-h-[42px] px-3 py-2 rounded-md bg-light-surface dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-mono text-[14px] text-light-on-surface dark:text-dark-on-surface tabular-nums focus:border-electric-blue focus:ring-2 focus:ring-electric-blue focus:outline-none"
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="text-[12px] font-semibold text-light-on-surface dark:text-dark-on-surface">
                Minutes / day
              </span>
              <input
                type="number"
                min="10"
                step="5"
                value={durationGoal}
                onChange={(e) => setDurationGoal(e.target.value)}
                className="w-full min-h-[42px] px-3 py-2 rounded-md bg-light-surface dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-mono text-[14px] text-light-on-surface dark:text-dark-on-surface tabular-nums focus:border-electric-blue focus:ring-2 focus:ring-electric-blue focus:outline-none"
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="text-[12px] font-semibold text-light-on-surface dark:text-dark-on-surface">
                Distance (km)
              </span>
              <input
                type="number"
                min="0.5"
                step="0.5"
                value={distanceGoal}
                onChange={(e) => setDistanceGoal(e.target.value)}
                className="w-full min-h-[42px] px-3 py-2 rounded-md bg-light-surface dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-mono text-[14px] text-light-on-surface dark:text-dark-on-surface tabular-nums focus:border-electric-blue focus:ring-2 focus:ring-electric-blue focus:outline-none"
              />
            </label>
          </div>

          <label className="flex flex-col gap-1.5">
            <span className="text-[12px] font-semibold text-light-on-surface dark:text-dark-on-surface">
              Weekly workout sessions
            </span>
            <input
              type="number"
              min="1"
              max="14"
              value={weeklyGoal}
              onChange={(e) => setWeeklyGoal(e.target.value)}
              className="w-full min-h-[42px] px-3 py-2 rounded-md bg-light-surface dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-mono text-[14px] text-light-on-surface dark:text-dark-on-surface tabular-nums focus:border-electric-blue focus:ring-2 focus:ring-electric-blue focus:outline-none"
            />
          </label>

          <button
            type="submit"
            className="w-full min-h-[42px] rounded-md bg-light-primary dark:bg-dark-primary-container text-light-on-primary dark:text-dark-on-primary-container text-[14px] font-semibold hover:bg-electric-blue transition-colors"
          >
            Update Targets
          </button>
        </form>

        <section className="rounded-lg bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant p-6 flex flex-col gap-3">
          <h3 className="font-headline text-[16px] font-bold text-light-on-surface dark:text-dark-on-surface">
            Appearance &amp; Local Data
          </h3>
          <button
            type="button"
            onClick={onToggleTheme}
            className="w-full inline-flex items-center justify-between px-4 py-2.5 min-h-[42px] rounded-md bg-light-surface-container-low dark:bg-dark-surface-container text-[14px] font-semibold text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container dark:hover:bg-dark-surface-container-high transition-colors"
          >
            <span>{isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}</span>
            {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
          <button
            type="button"
            onClick={() => exportRecordsToCsv(records)}
            className="w-full inline-flex items-center justify-between px-4 py-2.5 min-h-[42px] rounded-md bg-light-surface-container-low dark:bg-dark-surface-container text-[14px] font-semibold text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container dark:hover:bg-dark-surface-container-high transition-colors"
          >
            <span>Export Activities CSV ({records.length})</span>
            <Download className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={onResetDemoData}
            className="w-full inline-flex items-center justify-between px-4 py-2.5 min-h-[42px] rounded-md bg-light-error-container/60 dark:bg-dark-error-container/40 text-[14px] font-semibold text-light-error dark:text-dark-error hover:opacity-90 transition-opacity"
          >
            <span>Reset to Default Sample Data</span>
            <RotateCcw className="w-4 h-4" />
          </button>
        </section>
      </div>
    </div>
  );
}
