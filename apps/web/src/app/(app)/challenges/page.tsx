import { GalaxyBrowser } from '@/components/challenge/galaxy-browser';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Challenges — Syntaxia',
  description:
    'Browse universes and planets and conquer coding challenges zone by zone.',
};

export default function ChallengesPage() {
  return <GalaxyBrowser />;
}
