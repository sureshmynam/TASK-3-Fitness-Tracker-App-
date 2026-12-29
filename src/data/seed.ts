import {
  ActivityCategory,
  ActivityRecord,
  DailyGoals,
  NotificationItem,
  UserProfile,
  WeeklyDayPoint,
  WorkoutTemplate,
} from '../types/fitness';

export const STORAGE_KEYS = {
  records: 'fittrack_pro_records_v1',
  goals: 'fittrack_pro_goals_v1',
  profile: 'fittrack_pro_profile_v1',
  notifications: 'fittrack_pro_notifications_v1',
  theme: 'fittrack_pro_theme',
} as const;

export const AVATAR_URL = '/src/assets/images/avatar_alex_morgan_1798527735235.jpg';

export const ACTIVITY_CATEGORIES: ActivityCategory[] = [
  'Walking',
  'Running',
  'Cycling',
  'Gym Workout',
  'Weight Training',
  'Yoga',
  'Swimming',
  'Cardio',
  'HIIT',
  'Stretching',
  'Dancing',
  'Sports',
  'Meditation',
];

export const DEFAULT_GOALS: DailyGoals = {
  steps: 10000,
  calories: 600,
  duration: 60,
  distance: 8.0,
  weeklyWorkouts: 5,
};

export const DEFAULT_PROFILE: UserProfile = {
  name: 'Alex Morgan',
  role: 'Endurance Runner',
  bio: 'Building steady aerobic consistency and morning mobility habits ahead of spring half-marathon training.',
  avatarUrl: AVATAR_URL,
  streakDays: 5,
  unitSystem: 'metric',
  reminders: {
    dailyStepAlert: true,
    hydrationCheck: true,
    weeklySummary: false,
  },
};

export const DEFAULT_RECORDS: ActivityRecord[] = [
  {
    id: 'rec-1',
    name: 'Morning 5K Tempo Run',
    category: 'Running',
    steps: 5400,
    duration: 30,
    calories: 310,
    distance: 5.2,
    manualCalories: false,
    datetime: '2026-12-28T07:15',
    notes: 'Steady pace along the river path.',
  },
  {
    id: 'rec-2',
    name: 'Afternoon Mobility & Core',
    category: 'Yoga',
    steps: 2100,
    duration: 15,
    calories: 110,
    distance: 0,
    manualCalories: true,
    datetime: '2026-12-28T12:30',
    notes: 'Manual step entry from lunch walk.',
  },
];

// Historical 6-day baseline; Sunday (index 6) is computed dynamically from today's logged records
export const WEEKLY_HISTORY_BASE: Omit<WeeklyDayPoint, 'dateKey'>[] = [
  { day: 'Mon', shortLabel: 'M', steps: 8400, calories: 490, duration: 50, distance: 6.4 },
  { day: 'Tue', shortLabel: 'T', steps: 10200, calories: 610, duration: 65, distance: 7.9 },
  { day: 'Wed', shortLabel: 'W', steps: 6900, calories: 380, duration: 40, distance: 5.1 },
  { day: 'Thu', shortLabel: 'T', steps: 9500, calories: 540, duration: 55, distance: 7.2 },
  { day: 'Fri', shortLabel: 'F', steps: 7800, calories: 450, duration: 45, distance: 5.8 },
  { day: 'Sat', shortLabel: 'S', steps: 11200, calories: 680, duration: 75, distance: 8.8 },
  { day: 'Sun', shortLabel: 'S', steps: 7500, calories: 420, duration: 45, distance: 5.2 },
];

export const THIRTY_DAY_TREND = [
  { label: 'Wk 1', steps: 7920, calories: 465, duration: 48, workouts: 4 },
  { label: 'Wk 2', steps: 8640, calories: 515, duration: 54, workouts: 5 },
  { label: 'Wk 3', steps: 9120, calories: 560, duration: 58, workouts: 5 },
  { label: 'Wk 4', steps: 8785, calories: 510, duration: 54, workouts: 5 },
];

export const WORKOUT_TEMPLATES: WorkoutTemplate[] = [
  {
    id: 'tpl-tempo',
    title: '5K Tempo Run',
    category: 'Running',
    duration: 30,
    estimatedCalories: 310,
    estimatedSteps: 5400,
    estimatedDistance: 5.0,
    intensity: 'High',
    description: 'Progressive threshold run to sharpen cruising speed and running economy.',
    steps: [
      '5 min easy jog warm-up with ankle rolls',
      '20 min steady threshold effort (7/10 perceived exertion)',
      '5 min easy jog and walking cool-down',
    ],
  },
  {
    id: 'tpl-strength',
    title: 'Full-Body Dumbbell Strength',
    category: 'Weight Training',
    duration: 40,
    estimatedCalories: 280,
    estimatedSteps: 1400,
    estimatedDistance: 0.4,
    intensity: 'Moderate',
    description: 'Balanced push, pull, and lower-body compound circuit for muscular endurance.',
    steps: [
      'Goblet squats — 3 sets × 12 reps',
      'Dumbbell bench press — 3 sets × 10 reps',
      'Bent-over rows — 3 sets × 12 reps',
      'Romanian deadlifts & plank holds — 3 rounds',
    ],
  },
  {
    id: 'tpl-mobility',
    title: 'Afternoon Mobility & Core',
    category: 'Yoga',
    duration: 15,
    estimatedCalories: 110,
    estimatedSteps: 600,
    estimatedDistance: 0,
    intensity: 'Low',
    description: 'Reset hips, thoracic spine, and trunk stability between focused desk sessions.',
    steps: [
      'Cat-cow & world’s greatest stretch — 4 min',
      'Dead bugs & forearm side planks — 6 min',
      'Pigeon pose & nasal breathing recovery — 5 min',
    ],
  },
  {
    id: 'tpl-hiit',
    title: '20-Minute Conditioning HIIT',
    category: 'HIIT',
    duration: 20,
    estimatedCalories: 245,
    estimatedSteps: 2600,
    estimatedDistance: 1.2,
    intensity: 'High',
    description: 'Short work-to-rest intervals designed to raise aerobic peak output quickly.',
    steps: [
      '3 min dynamic jumping jacks and hip openers',
      '14 min EMOM: 40s work / 20s rest (burpees, climbers, squats)',
      '3 min standing calf & quad stretch',
    ],
  },
  {
    id: 'tpl-cycle',
    title: 'Zone 2 Endurance Ride',
    category: 'Cycling',
    duration: 45,
    estimatedCalories: 390,
    estimatedSteps: 900,
    estimatedDistance: 16.5,
    intensity: 'Moderate',
    description: 'Conversational cadence session to strengthen mitochondrial density and recovery.',
    steps: [
      '7 min smooth spin at 80–85 RPM',
      '32 min steady Zone 2 output at 90 RPM',
      '6 min easy cooldown spin',
    ],
  },
  {
    id: 'tpl-walk',
    title: 'Brisk Recovery Walk',
    category: 'Walking',
    duration: 25,
    estimatedCalories: 145,
    estimatedSteps: 3100,
    estimatedDistance: 2.3,
    intensity: 'Low',
    description: 'Low-impact outdoor stride to hit daily step goals while reducing muscle soreness.',
    steps: [
      'Easy relaxed pace for the first 3 minutes',
      'Brisk arm-swing pace for 19 minutes',
      'Slow breathing finish for 3 minutes',
    ],
  },
];

export const DEFAULT_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'notif-1',
    title: 'Weekly workout target reached',
    detail: 'You completed 5 of 5 planned sessions this week.',
    timeLabel: '2 hours ago',
    read: false,
    kind: 'goal',
  },
  {
    id: 'notif-2',
    title: '2,500 steps left for today',
    detail: 'A 20-minute brisk evening walk will close your outer green ring.',
    timeLabel: 'Just now',
    read: false,
    kind: 'reminder',
  },
  {
    id: 'notif-3',
    title: '5-day active streak',
    detail: 'Keep logging at least one session daily to extend your streak.',
    timeLabel: 'Yesterday',
    read: true,
    kind: 'streak',
  },
];

export function formatDisplayDate(date = new Date()): string {
  return date.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  });
}

export function getCurrentDatetimeInput(): string {
  const now = new Date();
  const offset = now.getTimezoneOffset();
  const local = new Date(now.getTime() - offset * 60_000);
  return local.toISOString().slice(0, 16);
}

export function formatRecordDate(datetime: string): string {
  const parsed = new Date(datetime);
  if (Number.isNaN(parsed.getTime())) return datetime.replace('T', ' ');
  return parsed.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function exportRecordsToCsv(records: ActivityRecord[]): void {
  const headers = ['Name', 'Category', 'DateTime', 'Steps', 'Duration (min)', 'Calories (kcal)', 'Distance (km)', 'Source', 'Notes'];
  const escape = (val: string | number | undefined) => {
    const str = String(val ?? '');
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };
  const rows = records.map((r) => [
    escape(r.name),
    escape(r.category),
    escape(r.datetime),
    r.steps,
    r.duration,
    r.calories,
    r.distance,
    r.manualCalories ? 'Manual' : 'Estimated',
    escape(r.notes ?? ''),
  ]);
  const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `fittrack-pro-activities-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
