'use client';

import { useLocale } from '@/components/i18n/locale-provider';
import { PageHeader } from '@/components/layout/page-header';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { useChallenges } from '@/hooks/use-challenges';
import { UNIVERSES, slugForLanguage } from '@/lib/galaxy';
import { AlertTriangle, Lock, RefreshCw } from 'lucide-react';
import Link from 'next/link';
import { PlanetOrb } from './planet-orb';

export function GalaxyBrowser() {
  const { challenges, status, error, reload } = useChallenges();
  const { messages } = useLocale();
  const t = messages.galaxy;

  const byLanguage = new Map<string, typeof challenges>();
  for (const challenge of challenges) {
    const list = byLanguage.get(challenge.language.name) ?? [];
    list.push(challenge);
    byLanguage.set(challenge.language.name, list);
  }

  const knownLanguages = new Set(
    UNIVERSES.flatMap((u) => u.planets.map((p) => p.languageName))
  );
  const uncharted = [...byLanguage.keys()].filter(
    (name) => !knownLanguages.has(name)
  );

  return (
    <div className="relative space-y-8">
      <img
        alt=""
        aria-hidden
        className="pointer-events-none absolute top-20 right-0 hidden w-44 opacity-70 lg:block"
        src="/space/planet-orbit.svg"
      />
      <PageHeader
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Badge className="border-white/10 text-slate-400" variant="outline">
              {status === 'ready'
                ? `${challenges.length}`
                : status === 'error'
                  ? 'Unavailable'
                  : 'Loading…'}
            </Badge>
            <Button
              className="h-10"
              disabled={status === 'loading'}
              onClick={() => {
                void reload();
              }}
              size="sm"
              variant="outline"
            >
              <RefreshCw
                aria-hidden
                className={status === 'loading' ? 'animate-spin' : undefined}
              />
              {t.retry}
            </Button>
          </div>
        }
        description={t.description}
        eyebrow={t.eyebrow}
        title={t.title}
      />

      {status === 'loading' ? (
        <p className="text-sm text-slate-400">{t.loading}</p>
      ) : null}

      {status === 'error' ? (
        <Card className="border-rose-400/20 bg-rose-400/5">
          <CardContent className="flex flex-col items-center gap-4 px-6 py-14 text-center">
            <AlertTriangle aria-hidden className="size-8 text-rose-300" />
            <div>
              <p className="font-semibold">{t.loadError}</p>
              <p className="mt-1 text-sm text-slate-400">
                {error ?? t.loadError}
              </p>
            </div>
            <Button
              onClick={() => {
                void reload();
              }}
              variant="outline"
            >
              {t.retry}
            </Button>
          </CardContent>
        </Card>
      ) : null}

      {status === 'ready' ? (
        <>
          {UNIVERSES.map((universe) => (
            <section className="space-y-4" key={universe.id}>
              <h2 className="font-mono text-xs uppercase tracking-[0.25em] text-brand">
                {universe.name}
              </h2>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {universe.planets.map((planet) => (
                  <PlanetCard
                    challenges={byLanguage.get(planet.languageName) ?? []}
                    color={planet.color}
                    key={planet.slug}
                    languageName={planet.languageName}
                    alias={planet.alias}
                    slug={planet.slug}
                  />
                ))}
              </div>
            </section>
          ))}

          {uncharted.length > 0 ? (
            <section className="space-y-4">
              <h2 className="font-mono text-xs uppercase tracking-[0.25em] text-brand">
                Uncharted
              </h2>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {uncharted.map((name) => (
                  <PlanetCard
                    challenges={byLanguage.get(name) ?? []}
                    key={name}
                    languageName={name}
                    slug={slugForLanguage(name)}
                  />
                ))}
              </div>
            </section>
          ) : null}
        </>
      ) : null}
    </div>
  );
}

function PlanetCard({
  alias,
  challenges,
  color,
  languageName,
  slug,
}: {
  alias?: string;
  challenges: { completed?: boolean; unlocked?: boolean }[];
  color?: string;
  languageName: string;
  slug: string;
}) {
  const { messages } = useLocale();
  const t = messages.galaxy;
  const total = challenges.length;
  const completed = challenges.filter((c) => c.completed).length;
  const locked = total > 0 && challenges.every((c) => c.unlocked === false);

  const content = (
    <>
      <div className="flex items-start justify-between gap-3">
        <PlanetOrb className="size-12 animate-float" color={color} />
        {locked ? (
          <Badge className="border-white/10 text-slate-300" variant="outline">
            <Lock aria-hidden className="size-3" />
            {t.locked}
          </Badge>
        ) : null}
      </div>
      <h3 className="mt-4 text-lg font-semibold tracking-tight">
        {languageName}
        {alias ? (
          <span className="ml-2 text-sm font-normal text-slate-500">
            · {alias}
          </span>
        ) : null}
      </h3>
      {total === 0 ? (
        <p className="mt-2 text-sm text-slate-400">{t.noChallenges}</p>
      ) : (
        <div className="mt-3">
          <p className="text-xs text-slate-500">
            {completed}/{total} {t.planetProgress}
          </p>
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/5">
            <div
              className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-cyan-300"
              style={{
                width: `${total ? Math.round((completed / total) * 100) : 0}%`,
              }}
            />
          </div>
        </div>
      )}
    </>
  );

  const className =
    'block rounded-2xl border border-white/5 bg-white/[0.03] p-6 transition hover:border-brand/30 hover:bg-white/[0.05]';

  return total === 0 ? (
    <div className={className}>{content}</div>
  ) : (
    <Link className={className} href={`/planets/${slug}`}>
      {content}
    </Link>
  );
}
