import { useEffect, useMemo, useRef, useState } from 'react';
import {
  BarChart3,
  Bell,
  CheckCircle2,
  Dumbbell,
  Footprints,
  LayoutDashboard,
  Moon,
  Plus,
  Sun,
  User,
  Zap,
} from 'lucide-react';
import {
  DEFAULT_GOALS,
  DEFAULT_NOTIFICATIONS,
  DEFAULT_PROFILE,
  DEFAULT_RECORDS,
  STORAGE_KEYS,
  WEEKLY_HISTORY_BASE,
  formatDisplayDate,
} from './data/seed';
import {
  ActivityRecord,
  ChartMetric,
  DailyGoals,
  NavSection,
  NotificationItem,
  UserProfile,
  WeeklyDayPoint,
} from './types/fitness';
import { Avatar } from './components/Avatar';
import { LogActivityModal } from './components/LogActivityModal';
import { DashboardView } from './components/DashboardView';
import { ActivitiesView } from './components/ActivitiesView';
import { WorkoutsView } from './components/WorkoutsView';
import { ProgressView } from './components/ProgressView';
import { ProfileView } from './components/ProfileView';

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

const NAV_ITEMS: Array<{ id: NavSection; label: string; icon: typeof LayoutDashboard }> = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'activities', label: 'Activities', icon: Footprints },
  { id: 'workouts', label: 'Workouts', icon: Dumbbell },
  { id: 'progress', label: 'Progress', icon: BarChart3 },
  { id: 'profile', label: 'Profile', icon: User },
];

const HEADER_TITLES: Record<NavSection, { title: string; subtitle?: string }> = {
  dashboard: { title: "Welcome Back! Let's Stay Fit." },
  activities: { title: 'Activity History', subtitle: 'Manage, filter, and export logged sessions' },
  workouts: { title: 'Workouts', subtitle: 'Structured templates and live session timer' },
  progress: { title: 'Progress & Insights', subtitle: 'Trends, consistency, and personal records' },
  profile: { title: 'Profile & Targets', subtitle: 'Customize your goals and local record store' },
};

export default function App() {
  const [activeNav, setActiveNav] = useState<NavSection>('dashboard');
  const [records, setRecords] = useState<ActivityRecord[]>(() =>
    readStorage<ActivityRecord[]>(STORAGE_KEYS.records, DEFAULT_RECORDS)
  );
  const [goals, setGoals] = useState<DailyGoals>(() =>
    readStorage<DailyGoals>(STORAGE_KEYS.goals, DEFAULT_GOALS)
  );
  const [profile, setProfile] = useState<UserProfile>(() =>
    readStorage<UserProfile>(STORAGE_KEYS.profile, DEFAULT_PROFILE)
  );
  const [notifications, setNotifications] = useState<NotificationItem[]>(() =>
    readStorage<NotificationItem[]>(STORAGE_KEYS.notifications, DEFAULT_NOTIFICATIONS)
  );
  const [isDark, setIsDark] = useState<boolean>(() => {
    try {
      return localStorage.getItem(STORAGE_KEYS.theme) === 'dark';
    } catch {
      return false;
    }
  });
  const [chartMetric, setChartMetric] = useState<ChartMetric>('steps');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingRecord, setEditingRecord] = useState<ActivityRecord | null>(null);
  const [modalPrefill, setModalPrefill] = useState<Partial<ActivityRecord> | null>(null);

  const [notifOpen, setNotifOpen] = useState(false);
  const notifRef = useRef<HTMLDivElement | null>(null);

  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const toastTimer = useRef<number | null>(null);

  // Sync dark theme class on document root
  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
    try {
      localStorage.setItem(STORAGE_KEYS.theme, isDark ? 'dark' : 'light');
    } catch {
      // ignore storage errors
    }
  }, [isDark]);

  // Persist records, goals, profile, notifications
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.records, JSON.stringify(records));
    } catch {
      // ignore
    }
  }, [records]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.goals, JSON.stringify(goals));
    } catch {
      // ignore
    }
  }, [goals]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.profile, JSON.stringify(profile));
    } catch {
      // ignore
    }
  }, [profile]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.notifications, JSON.stringify(notifications));
    } catch {
      // ignore
    }
  }, [notifications]);

  // Close notifications popover when clicking outside
  useEffect(() => {
    if (!notifOpen) return;
    const handleClick = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, [notifOpen]);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToastMsg(null), 2800);
  };

  const weeklyData: WeeklyDayPoint[] = useMemo(() => {
    const todaySteps = records.reduce((acc, r) => acc + (Number(r.steps) || 0), 0);
    const todayCalories = records.reduce((acc, r) => acc + (Number(r.calories) || 0), 0);
    const todayDuration = records.reduce((acc, r) => acc + (Number(r.duration) || 0), 0);
    const todayDistance = records.reduce((acc, r) => acc + (Number(r.distance) || 0), 0);

    return WEEKLY_HISTORY_BASE.map((d, idx) => {
      if (idx === WEEKLY_HISTORY_BASE.length - 1) {
        return {
          ...d,
          dateKey: 'today',
          steps: todaySteps,
          calories: todayCalories,
          duration: todayDuration,
          distance: todayDistance,
        };
      }
      return { ...d, dateKey: d.day.toLowerCase() };
    });
  }, [records]);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const openNewModal = (prefill: Partial<ActivityRecord> | null = null) => {
    setEditingRecord(null);
    setModalPrefill(prefill);
    setModalOpen(true);
  };

  const openEditModal = (record: ActivityRecord) => {
    setEditingRecord(record);
    setModalPrefill(null);
    setModalOpen(true);
  };

  const handleSaveRecord = (payload: ActivityRecord) => {
    setRecords((prev) => {
      const exists = prev.some((r) => r.id === payload.id);
      if (exists) {
        showToast('Activity updated');
        return prev.map((r) => (r.id === payload.id ? payload : r));
      }
      showToast('Activity logged');
      return [payload, ...prev];
    });
  };

  const handleDeleteRecord = (id: string) => {
    setRecords((prev) => prev.filter((r) => r.id !== id));
    showToast('Workout removed');
  };

  const handleSaveProfile = (next: UserProfile) => {
    setProfile(next);
    showToast('Profile saved');
  };

  const handleSaveGoals = (next: DailyGoals) => {
    setGoals(next);
    showToast('Daily targets updated');
  };

  const handleResetDemoData = () => {
    setRecords(DEFAULT_RECORDS);
    setGoals(DEFAULT_GOALS);
    setProfile(DEFAULT_PROFILE);
    setNotifications(DEFAULT_NOTIFICATIONS);
    showToast('Reset to default sample data');
  };

  const markAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const todayFormatted = useMemo(() => formatDisplayDate(), []);
  const headerMeta = HEADER_TITLES[activeNav];

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-light-background dark:bg-dark-background text-light-on-background dark:text-dark-on-background">
      {/* Persistent Desktop Sidebar (matches FitTrack Pro Dashboard Desktop Stitch export) */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:shrink-0 lg:sticky lg:top-0 lg:h-screen bg-navy dark:bg-dark-surface-container-lowest text-on-navy border-r border-light-outline-variant dark:border-dark-outline-variant p-6 justify-between">
        <div className="flex flex-col gap-8">
          {/* Brand Mark */}
          <button
            type="button"
            onClick={() => setActiveNav('dashboard')}
            className="flex items-center gap-2.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric-blue rounded-md"
          >
            <div className="w-10 h-10 rounded-md bg-electric-blue flex items-center justify-center text-on-electric-blue shrink-0">
              <Zap className="w-5 h-5 fill-current" aria-hidden="true" />
            </div>
            <div className="flex flex-col min-w-0">
              <span className="font-headline text-[18px] leading-[22px] font-bold text-on-navy tracking-tight whitespace-nowrap">
                FitTrack Pro
              </span>
              <span className="text-[12px] font-medium text-light-inverse-primary whitespace-nowrap">
                Athletic Precision
              </span>
            </div>
          </button>

          {/* Primary Log CTA */}
          <button
            type="button"
            onClick={() => openNewModal(null)}
            className="w-full inline-flex items-center justify-center gap-2 px-6 py-2.5 min-h-[44px] rounded-full bg-electric-blue text-on-electric-blue font-semibold text-[14px] hover:bg-light-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric-blue transition-colors whitespace-nowrap"
          >
            <Plus className="w-5 h-5" aria-hidden="true" />
            Log Activity
          </button>

          {/* Navigation Links */}
          <nav aria-label="Main navigation" className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeNav === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveNav(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`w-full flex items-center gap-4 px-4 py-2.5 rounded-md font-semibold text-[14px] text-left whitespace-nowrap transition-colors ${
                    isActive
                      ? 'bg-electric-blue text-on-electric-blue'
                      : 'text-light-surface-dim hover:bg-dark-surface-container hover:text-on-navy'
                  }`}
                >
                  <Icon className="w-5 h-5 shrink-0" aria-hidden="true" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* User Footer Card */}
        <button
          type="button"
          onClick={() => setActiveNav('profile')}
          className="pt-6 border-t border-dark-outline-variant flex items-center gap-2.5 text-left hover:opacity-90 transition-opacity rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric-blue"
        >
          <Avatar src={profile.avatarUrl} name={profile.name} className="w-10 h-10" />
          <div className="flex flex-col min-w-0">
            <span className="font-semibold text-[14px] text-on-navy truncate">{profile.name}</span>
            <span className="text-[12px] font-medium text-light-inverse-primary">
              {profile.streakDays}-day streak
            </span>
          </div>
        </button>
      </aside>

      {/* Main Workspace */}
      <div className="flex-1 flex flex-col min-w-0 pb-24 lg:pb-8">
        {/* Sticky Top Header (adapts cleanly between Mobile and Desktop Stitch screens) */}
        <header className="sticky top-0 z-20 bg-light-surface dark:bg-dark-surface border-b border-light-outline-variant dark:border-dark-outline-variant px-5 lg:px-8 py-3.5 lg:py-4">
          <div className="max-w-[1280px] mx-auto flex items-center justify-between gap-4">
            {/* Mobile Avatar + Brand + Greeting */}
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setActiveNav('profile')}
                className="lg:hidden shrink-0 rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric-blue"
                aria-label="Open profile"
              >
                <Avatar src={profile.avatarUrl} name={profile.name} className="w-9 h-9" />
              </button>
              <div className="flex flex-col min-w-0 gap-0.5">
                <span className="lg:hidden text-[12px] font-semibold text-electric-blue dark:text-dark-primary">
                  FitTrack Pro
                </span>
                <h1 className="font-headline text-[18px] leading-[24px] lg:text-[28px] lg:leading-[34px] font-bold tracking-[-0.4px] text-light-on-surface dark:text-dark-on-surface truncate lg:text-balance">
                  {headerMeta.title}
                </h1>
                <p className="hidden lg:block text-[14px] leading-[20px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {activeNav === 'dashboard'
                    ? `${todayFormatted} · Private Personal Record Store`
                    : headerMeta.subtitle}
                </p>
              </div>
            </div>

            {/* Right Utility Controls */}
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setIsDark((d) => !d)}
                aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
                className="inline-flex items-center justify-center w-9 h-9 lg:w-10 lg:h-10 rounded-full bg-light-surface-container-low dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container dark:hover:bg-dark-surface-container-high focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric-blue transition-colors"
              >
                {isDark ? <Sun className="w-[18px] h-[18px]" /> : <Moon className="w-[18px] h-[18px]" />}
              </button>

              {/* Interactive Notifications Bell */}
              <div className="relative" ref={notifRef}>
                <button
                  type="button"
                  onClick={() => setNotifOpen((o) => !o)}
                  aria-label="View reminders and notifications"
                  aria-expanded={notifOpen}
                  className="relative inline-flex items-center justify-center w-9 h-9 lg:w-10 lg:h-10 rounded-full bg-light-surface-container-low dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container dark:hover:bg-dark-surface-container-high focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric-blue transition-colors"
                >
                  <Bell className="w-[18px] h-[18px]" />
                  {unreadCount > 0 && (
                    <span
                      aria-label={`${unreadCount} unread reminders`}
                      className="absolute top-1.5 right-1.5 lg:top-2 lg:right-2 inline-block w-2 h-2 lg:w-2.5 lg:h-2.5 rounded-full bg-accent-orange"
                    />
                  )}
                </button>

                {notifOpen && (
                  <div className="absolute right-0 mt-2 w-80 max-w-[calc(100vw-2rem)] rounded-lg bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant shadow-xl p-4 z-40 flex flex-col gap-3">
                    <div className="flex items-center justify-between border-b border-light-outline-variant dark:border-dark-outline-variant pb-2">
                      <span className="font-headline text-[15px] font-bold text-light-on-surface dark:text-dark-on-surface">
                        Reminders &amp; Milestones
                      </span>
                      {unreadCount > 0 && (
                        <button
                          type="button"
                          onClick={markAllRead}
                          className="text-[12px] font-semibold text-electric-blue dark:text-dark-primary hover:underline"
                        >
                          Mark all read
                        </button>
                      )}
                    </div>
                    <div className="flex flex-col divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
                      {notifications.map((n) => (
                        <div key={n.id} className="py-2.5 first:pt-0 last:pb-0 flex flex-col gap-0.5">
                          <div className="flex items-center justify-between gap-2">
                            <span
                              className={`text-[13px] font-semibold ${
                                n.read
                                  ? 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                                  : 'text-light-on-surface dark:text-dark-on-surface'
                              }`}
                            >
                              {n.title}
                            </span>
                            <span className="text-[11px] text-light-outline shrink-0">
                              {n.timeLabel}
                            </span>
                          </div>
                          <p className="text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                            {n.detail}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={() => openNewModal(null)}
                className="hidden sm:inline-flex items-center justify-center gap-2 px-5 py-2 min-h-[40px] rounded-full bg-light-primary dark:bg-dark-primary-container text-light-on-primary dark:text-dark-on-primary-container font-semibold text-[14px] hover:bg-electric-blue focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric-blue transition-colors whitespace-nowrap shrink-0"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
                Log Workout
              </button>
            </div>
          </div>
        </header>

        {/* Active View Content */}
        <main className="max-w-[1280px] w-full mx-auto px-5 lg:px-8 pt-5 lg:pt-6">
          {activeNav === 'dashboard' && (
            <DashboardView
              records={records}
              weeklyData={weeklyData}
              goals={goals}
              chartMetric={chartMetric}
              onChartMetricChange={setChartMetric}
              onAddActivity={() => openNewModal(null)}
              onEditActivity={openEditModal}
              onDeleteActivity={handleDeleteRecord}
              onViewAllActivities={() => setActiveNav('activities')}
            />
          )}

          {activeNav === 'activities' && (
            <ActivitiesView
              records={records}
              onAddActivity={() => openNewModal(null)}
              onEditActivity={openEditModal}
              onDeleteActivity={handleDeleteRecord}
            />
          )}

          {activeNav === 'workouts' && (
            <WorkoutsView
              onQuickLogTemplate={handleSaveRecord}
              onOpenCustomModal={(prefill) => openNewModal(prefill)}
            />
          )}

          {activeNav === 'progress' && (
            <ProgressView
              records={records}
              weeklyData={weeklyData}
              goals={goals}
              streakDays={profile.streakDays}
            />
          )}

          {activeNav === 'profile' && (
            <ProfileView
              profile={profile}
              goals={goals}
              records={records}
              isDark={isDark}
              onSaveProfile={handleSaveProfile}
              onSaveGoals={handleSaveGoals}
              onToggleTheme={() => setIsDark((d) => !d)}
              onResetDemoData={handleResetDemoData}
            />
          )}
        </main>
      </div>

      {/* Fixed Mobile Bottom Navigation (matches FitTrack Pro Mobile Stitch screen) */}
      <nav
        aria-label="Mobile navigation"
        className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-light-surface dark:bg-dark-surface border-t border-light-outline-variant dark:border-dark-outline-variant px-4 py-1.5 flex items-center justify-around"
      >
        <button
          type="button"
          onClick={() => setActiveNav('dashboard')}
          className={`flex flex-col items-center gap-0.5 py-1 min-w-[56px] ${
            activeNav === 'dashboard'
              ? 'text-electric-blue dark:text-dark-primary'
              : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
          }`}
        >
          <LayoutDashboard className="w-5 h-5" aria-hidden="true" />
          <span className="text-[11px] font-medium">Dashboard</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveNav('activities')}
          className={`flex flex-col items-center gap-0.5 py-1 min-w-[56px] ${
            activeNav === 'activities'
              ? 'text-electric-blue dark:text-dark-primary'
              : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
          }`}
        >
          <Footprints className="w-5 h-5" aria-hidden="true" />
          <span className="text-[11px] font-medium">Activities</span>
        </button>

        <button
          type="button"
          onClick={() => openNewModal(null)}
          aria-label="Log Your Activity"
          className="-mt-6 w-14 h-14 rounded-full bg-electric-blue text-on-electric-blue flex items-center justify-center border-4 border-light-background dark:border-dark-background hover:bg-light-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric-blue transition-colors shadow-md"
        >
          <Plus className="w-6 h-6" aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={() => setActiveNav('progress')}
          className={`flex flex-col items-center gap-0.5 py-1 min-w-[56px] ${
            activeNav === 'progress'
              ? 'text-electric-blue dark:text-dark-primary'
              : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
          }`}
        >
          <BarChart3 className="w-5 h-5" aria-hidden="true" />
          <span className="text-[11px] font-medium">Progress</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveNav('profile')}
          className={`flex flex-col items-center gap-0.5 py-1 min-w-[56px] ${
            activeNav === 'profile'
              ? 'text-electric-blue dark:text-dark-primary'
              : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
          }`}
        >
          <User className="w-5 h-5" aria-hidden="true" />
          <span className="text-[11px] font-medium">Profile</span>
        </button>
      </nav>

      {/* Log / Edit Activity Modal */}
      <LogActivityModal
        isOpen={modalOpen}
        editingRecord={editingRecord}
        prefill={modalPrefill}
        onClose={() => setModalOpen(false)}
        onSave={handleSaveRecord}
      />

      {/* Toast Notification */}
      {toastMsg && (
        <div
          role="status"
          className="fixed bottom-20 lg:bottom-6 right-5 lg:right-6 z-50 flex items-center gap-2.5 px-5 py-3 rounded-lg bg-navy text-on-navy border border-electric-blue shadow-lg"
        >
          <CheckCircle2 className="w-5 h-5 text-accent-green-soft shrink-0" aria-hidden="true" />
          <span className="font-semibold text-[14px]">{toastMsg}</span>
        </div>
      )}
    </div>
  );
}
