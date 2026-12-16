import type { LucideIcon } from 'lucide-react';
import { Code2, ListChecks, User } from 'lucide-react';

export type AppNavItem = {
  href: string;
  labelKey: 'challenges' | 'submissions' | 'profile';
  descriptionKey: 'challengesDesc' | 'submissionsDesc' | 'profileDesc';
  icon: LucideIcon;
};

export const appNavItems: AppNavItem[] = [
  {
    href: '/challenges',
    labelKey: 'challenges',
    descriptionKey: 'challengesDesc',
    icon: Code2,
  },
  {
    href: '/submissions',
    labelKey: 'submissions',
    descriptionKey: 'submissionsDesc',
    icon: ListChecks,
  },
  {
    href: '/profile',
    labelKey: 'profile',
    descriptionKey: 'profileDesc',
    icon: User,
  },
];
