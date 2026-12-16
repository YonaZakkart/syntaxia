import { PlanetBrowser } from '@/components/challenge/planet-browser';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Planet — Syntaxia',
  description: 'Conquer this planet zone by zone, challenge by challenge.',
};

export default async function PlanetPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  return <PlanetBrowser slug={slug} />;
}
