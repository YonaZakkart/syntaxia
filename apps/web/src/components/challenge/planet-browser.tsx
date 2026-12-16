'use client';

import { useLocale } from '@/components/i18n/locale-provider';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { useChallenges } from '@/hooks/use-challenges';
import {
  SLUG_TO_LANGUAGE,
  ZONE_ORDER,
  findPlanet,
  zoneName,
} from '@/lib/galaxy';
import { ArrowLeft, CheckCircle2, Lock, Search, Star } from 'lucide-react';
import Link from 'next/link';
import { useMemo, useState } from 'react';
import { getDifficultyMeta } from './difficulty';
import { PlanetOrb } from './planet-orb';

export function PlanetBrowser({ slug }: { slug: string }) {
  const { challenges } = useChallenges();
  const { messages } = useLocale();
  const t = messages.galaxy;
  const [search, setSearch] = useState('');

  const languageName = SLUG_TO_LANGUAGE[slug];

  const filtered = useMemo(() => {
    if (!languageName) return [];
    const query = search.trim().toLowerCase();
    return challenges
      .filter((c) => c.language.name === languageName)
      .filter((c) => !query || c.title.toLowerCase().includes(query))
      .sort(
        (a, b) =>
          ZONE_ORDER.indexOf(a.difficulty as never) -
            ZONE_ORDER.indexOf(b.difficulty as never) ||
          (a.order ?? 999) - (b.order ?? 999) ||
          a.title.localeCompare(b.title)
      );
  }, [challenges, languageName, search]);

  if (!languageName) {
    return (
      <Card className="border-dashed border-white/10 bg-transparent">
        <CardContent className="flex flex-col items-center gap-4 px-6 py-14 text-center">
          <p className="text-lg font-semibold">{t.notFoundTitle}</p>
          <p className="text-sm text-slate-400">{t.notFoundText}</p>
          <Button asChild variant="outline">
            <Link href="/challenges">{t.backToGalaxy}</Link>
          </Button>
        </CardContent>
      </Card>
    );
  }

  const planetChallenges = challenges.filter(
    (c) => c.language.name === languageName
  );

  return (
    <div className="space-y-8">
      <div>
        <Button asChild className="-ml-2 mb-4 h-9" size="sm" variant="ghost">
          <Link href="/challenges">
            <ArrowLeft aria-hidden className="size-4" />
            {t.backToGalaxy}
          </Link>
        </Button>
        <div className="flex items-center gap-4">
          <PlanetOrb
            className="size-16 shrink-0 animate-float"
            color={findPlanet(slug)?.color}
          />
          <h1 className="text-balance text-3xl font-semibold tracking-tight sm:text-4xl">
            {languageName}
            {findPlanet(slug)?.alias ? (
              <span className="ml-3 text-lg font-normal text-slate-500">
                · {findPlanet(slug)?.alias}
              </span>
            ) : null}
          </h1>
        </div>
        <p className="mt-2 text-slate-400">
          {planetChallenges.filter((c) => c.completed).length}/
          {planetChallenges.length} {t.planetProgress}
        </p>
      </div>

      <div className="relative max-w-md">
        <Search
          aria-hidden
          className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-500"
        />
        <Input
          aria-label={t.searchPlaceholder}
          className="h-10 pl-9"
          onChange={(e) => setSearch(e.target.value)}
          placeholder={t.searchPlaceholder}
          value={search}
        />
      </div>

      {ZONE_ORDER.map((zone) => {
        const inZone = filtered.filter((c) => c.difficulty === zone);
        if (inZone.length === 0 && search.trim()) return null;
        return (
          <section className="space-y-3" key={zone}>
            <div className="flex flex-wrap items-center gap-3">
              <h2 className="text-lg font-semibold tracking-tight">
                {zoneName(languageName, zone)}
              </h2>
              <Badge
                className={
                  getDifficultyMeta(zone, messages.difficulty).className
                }
                variant="outline"
              >
                {getDifficultyMeta(zone, messages.difficulty).label}
              </Badge>
            </div>
            {inZone.length === 0 ? (
              <p className="text-sm text-slate-500">{t.emptyZone}</p>
            ) : (
              <div className="space-y-2">
                {inZone.map((challenge, index) => (
                  <Link
                    className="flex min-h-11 items-center gap-3 rounded-xl border border-white/5 bg-white/[0.03] px-4 py-3 transition hover:border-brand/30 hover:bg-white/[0.05]"
                    href={`/challenges/${challenge.id}`}
                    key={challenge.id}
                  >
                    <span className="font-mono text-xs text-slate-500">
                      {t.challengeLabel} {index + 1}
                    </span>
                    <span className="flex-1 truncate font-medium">
                      {challenge.title}
                    </span>
                    {challenge.completed ? (
                      <span className="flex items-center gap-2 text-xs font-medium text-emerald-300">
                        <span className="flex items-center gap-1">
                          <CheckCircle2 aria-hidden className="size-4" />
                          {t.completed}
                        </span>
                        <span
                          aria-label={t.starsLabel.replace(
                            '{n}',
                            String(challenge.stars ?? 1)
                          )}
                          className="flex items-center gap-0.5"
                          role="img"
                        >
                          {[1, 2, 3].map((star) => (
                            <Star
                              aria-hidden
                              className={
                                star <= (challenge.stars ?? 1)
                                  ? 'size-4 fill-amber-300 text-amber-300'
                                  : 'size-4 text-slate-600'
                              }
                              key={star}
                            />
                          ))}
                        </span>
                      </span>
                    ) : challenge.unlocked === false ? (
                      <span className="flex items-center gap-1 text-xs text-slate-400">
                        <Lock aria-hidden className="size-4" />
                        {t.locked}
                      </span>
                    ) : null}
                  </Link>
                ))}
              </div>
            )}
          </section>
        );
      })}
    </div>
  );
}
