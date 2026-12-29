import {
  Activity,
  Bike,
  Dumbbell,
  Flame,
  Footprints,
  HeartPulse,
  Music,
  PersonStanding,
  Sparkles,
  StretchHorizontal,
  Trophy,
  Waves,
  Wind,
} from 'lucide-react';
import { ActivityCategory } from '../types/fitness';

interface CategoryIconProps {
  category: ActivityCategory;
  className?: string;
}

export function CategoryIcon({ category, className = 'w-5 h-5' }: CategoryIconProps) {
  switch (category) {
    case 'Walking':
      return <Footprints className={className} aria-hidden="true" />;
    case 'Running':
      return <Activity className={className} aria-hidden="true" />;
    case 'Cycling':
      return <Bike className={className} aria-hidden="true" />;
    case 'Gym Workout':
    case 'Weight Training':
      return <Dumbbell className={className} aria-hidden="true" />;
    case 'Yoga':
      return <PersonStanding className={className} aria-hidden="true" />;
    case 'Swimming':
      return <Waves className={className} aria-hidden="true" />;
    case 'Cardio':
      return <HeartPulse className={className} aria-hidden="true" />;
    case 'HIIT':
      return <Flame className={className} aria-hidden="true" />;
    case 'Stretching':
      return <StretchHorizontal className={className} aria-hidden="true" />;
    case 'Dancing':
      return <Music className={className} aria-hidden="true" />;
    case 'Sports':
      return <Trophy className={className} aria-hidden="true" />;
    case 'Meditation':
      return <Wind className={className} aria-hidden="true" />;
    default:
      return <Sparkles className={className} aria-hidden="true" />;
  }
}

export function getCategoryTintClass(category: ActivityCategory): string {
  switch (category) {
    case 'Yoga':
    case 'Stretching':
    case 'Meditation':
    case 'Walking':
      return 'bg-accent-green-soft text-on-accent-green-soft';
    case 'HIIT':
    case 'Cardio':
      return 'bg-accent-orange-soft text-on-accent-orange-soft';
    default:
      return 'bg-light-secondary-container dark:bg-dark-secondary-container text-light-primary dark:text-dark-primary';
  }
}
