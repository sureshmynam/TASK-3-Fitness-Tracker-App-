export type NavSection = 'dashboard' | 'activities' | 'workouts' | 'progress' | 'profile';

export type ActivityCategory =
  | 'Walking'
  | 'Running'
  | 'Cycling'
  | 'Gym Workout'
  | 'Weight Training'
  | 'Yoga'
  | 'Swimming'
  | 'Cardio'
  | 'HIIT'
  | 'Stretching'
  | 'Dancing'
  | 'Sports'
  | 'Meditation';

export type ChartMetric = 'steps' | 'calories' | 'duration';

export interface ActivityRecord {
  id: string;
  name: string;
  category: ActivityCategory;
  steps: number;
  duration: number;
  calories: number;
  distance: number;
  manualCalories: boolean;
  datetime: string; // YYYY-MM-DDTHH:mm
  notes?: string;
}

export interface WeeklyDayPoint {
  day: string;
  shortLabel: string;
  dateKey: string;
  steps: number;
  calories: number;
  duration: number;
  distance: number;
}

export interface DailyGoals {
  steps: number;
  calories: number;
  duration: number;
  distance: number;
  weeklyWorkouts: number;
}

export interface UserProfile {
  name: string;
  role: string;
  bio: string;
  avatarUrl: string;
  streakDays: number;
  unitSystem: 'metric' | 'imperial';
  reminders: {
    dailyStepAlert: boolean;
    hydrationCheck: boolean;
    weeklySummary: boolean;
  };
}

export interface WorkoutTemplate {
  id: string;
  title: string;
  category: ActivityCategory;
  duration: number;
  estimatedCalories: number;
  estimatedSteps: number;
  estimatedDistance: number;
  intensity: 'Low' | 'Moderate' | 'High';
  description: string;
  steps: string[];
}

export interface NotificationItem {
  id: string;
  title: string;
  detail: string;
  timeLabel: string;
  read: boolean;
  kind: 'streak' | 'goal' | 'reminder';
}
