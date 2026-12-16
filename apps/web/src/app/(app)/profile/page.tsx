'use client';

import { useAuth } from '@/components/auth/auth-provider';
import { useLocale } from '@/components/i18n/locale-provider';
import { PageHeader } from '@/components/layout/page-header';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useCallback, useEffect, useRef, useState } from 'react';

type SkillLevel =
  | 'VERY_EASY'
  | 'EASY'
  | 'MEDIUM'
  | 'ADVANCED'
  | 'HARD'
  | 'EXPERT';

type ProfileResponse = {
  success: boolean;
  data?: {
    user: {
      id: string;
      email: string;
      name: string | null;
      avatarUrl: string | null;
      locale: string | null;
      onboardingCompletedAt: string | null;
    };
    languages: { id: string; name: string }[];
    skills: { languageId: string; level: SkillLevel }[];
    stats: {
      solved: number;
      stars: number;
      submissions: number;
      languages: {
        languageId: string;
        name: string;
        submissions: number;
      }[];
    };
    exp: {
      total: number;
      level: number;
      currentLevelMin: number;
      nextLevelAt: number;
      expIntoLevel: number;
    };
    skillsUnlocked: string[];
  };
  error?: string;
};

const LEVEL_CODES: SkillLevel[] = [
  'VERY_EASY',
  'EASY',
  'MEDIUM',
  'ADVANCED',
  'HARD',
  'EXPERT',
];

function initials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  return name.slice(0, 2).toUpperCase() || '?';
}

// Resize to a small square JPEG data URL so the avatar fits the body limit.
async function fileToAvatarDataUrl(file: File): Promise<string> {
  const bitmap = await createImageBitmap(file);
  const size = 256;
  const scale = Math.max(size / bitmap.width, size / bitmap.height);
  const w = Math.round(bitmap.width * scale);
  const h = Math.round(bitmap.height * scale);
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas unavailable');
  ctx.drawImage(bitmap, (size - w) / 2, (size - h) / 2, w, h);
  return canvas.toDataURL('image/jpeg', 0.85);
}

export default function ProfilePage() {
  const { authFetch, refreshUser } = useAuth();
  const { locale, setLocale, messages } = useLocale();
  const t = messages.profile;

  const [data, setData] = useState<ProfileResponse['data'] | null>(null);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>(
    'loading'
  );
  const [error, setError] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [localeSel, setLocaleSel] = useState<'en' | 'es'>('en');
  const [skills, setSkills] = useState<Record<string, string>>({});
  const [pendingAvatar, setPendingAvatar] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const appliedLocaleRef = useRef(false);

  const load = useCallback(async () => {
    setStatus('loading');
    setError(null);
    try {
      const response = await authFetch('/api/profile');
      const body = (await response
        .json()
        .catch(() => null)) as ProfileResponse | null;
      if (!response.ok || !body?.success || !body.data) {
        throw new Error(body?.error ?? t.loadError);
      }
      setData(body.data);
      setName(body.data.user.name ?? '');
      const savedLocale = body.data.user.locale;
      if (savedLocale === 'en' || savedLocale === 'es') {
        setLocaleSel(savedLocale);
        if (!appliedLocaleRef.current) {
          appliedLocaleRef.current = true;
          if (savedLocale !== locale) setLocale(savedLocale);
        }
      } else {
        setLocaleSel(locale);
      }
      const initial: Record<string, string> = {};
      for (const skill of body.data.skills)
        initial[skill.languageId] = skill.level;
      setSkills(initial);
      setStatus('ready');
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : t.loadError);
      setStatus('error');
    }
  }, [authFetch, locale, setLocale, t.loadError]);

  useEffect(() => {
    void load();
  }, [load]);

  if (status === 'loading') {
    return <p className="text-sm text-slate-400">{t.loading}</p>;
  }

  if (status === 'error' || !data) {
    return (
      <div className="space-y-4">
        <PageHeader
          description={t.description}
          eyebrow={t.eyebrow}
          title={t.title}
        />
        <p className="text-sm text-rose-300">{error ?? t.loadError}</p>
        <Button
          onClick={() => {
            void load();
          }}
          variant="outline"
        >
          {t.retry}
        </Button>
      </div>
    );
  }

  const profile = data;
  const onboarding = !data.user.onboardingCompletedAt;
  const avatarSrc = pendingAvatar ?? data.user.avatarUrl ?? undefined;
  const displayName = name.trim() || data.user.email;

  async function handleAvatarFile(file: File | undefined) {
    if (!file) return;
    try {
      setPendingAvatar(await fileToAvatarDataUrl(file));
    } catch {
      setSaveError(t.loadError);
    }
  }

  async function handleSave() {
    if (!name.trim()) {
      setSaveError(t.nameRequired);
      return;
    }
    setSaving(true);
    setSaveError(null);
    try {
      const patchBody: Record<string, unknown> = {
        name: name.trim(),
        locale: localeSel,
      };
      if (pendingAvatar) patchBody.avatarUrl = pendingAvatar;

      const patchRes = await authFetch('/api/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(patchBody),
      });
      const patchJson = (await patchRes.json().catch(() => null)) as {
        success: boolean;
        error?: string;
      } | null;
      if (!patchRes.ok || !patchJson?.success) {
        throw new Error(patchJson?.error ?? t.loadError);
      }

      const skillsPayload = profile.languages.map((language) => ({
        languageId: language.id,
        level: (skills[language.id] || null) as SkillLevel | null,
      }));
      const skillsRes = await authFetch('/api/profile/skills', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ skills: skillsPayload }),
      });
      const skillsJson = (await skillsRes.json().catch(() => null)) as {
        success: boolean;
        error?: string;
      } | null;
      if (!skillsRes.ok || !skillsJson?.success) {
        throw new Error(skillsJson?.error ?? t.loadError);
      }

      setLocale(localeSel);
      await refreshUser();
      setPendingAvatar(null);
      await load();
    } catch (saveErr) {
      setSaveError(saveErr instanceof Error ? saveErr.message : t.loadError);
    } finally {
      setSaving(false);
    }
  }

  const exp = data.exp;
  const expSpan = Math.max(1, exp.nextLevelAt - exp.currentLevelMin);
  const expPercent = Math.min(
    100,
    Math.round((exp.expIntoLevel / expSpan) * 100)
  );
  const maxLangSubmissions = Math.max(
    1,
    ...data.stats.languages.map((l) => l.submissions)
  );

  return (
    <div className="space-y-8">
      <PageHeader
        description={onboarding ? t.onboardingText : t.description}
        eyebrow={t.eyebrow}
        title={onboarding ? t.onboardingTitle : t.title}
      />

      {saveError ? (
        <p
          className="rounded-lg border border-rose-400/20 bg-rose-400/5 px-3 py-2 text-sm text-rose-200"
          role="alert"
        >
          {saveError}
        </p>
      ) : null}

      <Card className="border-white/5 bg-white/[0.03]">
        <CardHeader>
          <div className="flex flex-wrap items-center gap-4">
            <Avatar size="lg">
              {avatarSrc ? <AvatarImage alt="" src={avatarSrc} /> : null}
              <AvatarFallback className="bg-brand/15 font-semibold text-brand">
                {initials(displayName)}
              </AvatarFallback>
            </Avatar>
            <div>
              <CardTitle className="text-xl">{displayName}</CardTitle>
              <CardDescription>
                {t.emailLocal} · {data.user.email}
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="grid gap-5 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="profile-name">{t.nameLabel} *</Label>
            <Input
              id="profile-name"
              onChange={(e) => setName(e.target.value)}
              required
              value={name}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="profile-locale">{t.languageLabel}</Label>
            <select
              className="h-10 w-full rounded-lg border border-white/10 bg-panel px-3 text-sm text-slate-200 outline-none focus:border-brand/50"
              id="profile-locale"
              onChange={(e) => setLocaleSel(e.target.value as 'en' | 'es')}
              value={localeSel}
            >
              <option value="en">English</option>
              <option value="es">Español</option>
            </select>
          </div>
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="profile-avatar">{t.avatarLabel}</Label>
            <Input
              accept="image/*"
              id="profile-avatar"
              onChange={(e) => {
                void handleAvatarFile(e.target.files?.[0]);
              }}
              type="file"
            />
            <p className="text-xs text-slate-500">{t.avatarHint}</p>
          </div>
        </CardContent>
      </Card>

      <Card className="border-white/5 bg-white/[0.03]">
        <CardHeader>
          <CardTitle className="text-base">{t.skillsTitle}</CardTitle>
          <CardDescription>{t.skillsHint}</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {data.languages.map((language) => (
            <div className="space-y-2" key={language.id}>
              <Label htmlFor={`skill-${language.id}`}>{language.name}</Label>
              <select
                className="h-10 w-full rounded-lg border border-white/10 bg-panel px-3 text-sm text-slate-200 outline-none focus:border-brand/50"
                id={`skill-${language.id}`}
                onChange={(e) =>
                  setSkills((prev) => ({
                    ...prev,
                    [language.id]: e.target.value,
                  }))
                }
                value={skills[language.id] ?? ''}
              >
                <option value="">{t.notDeclared}</option>
                {LEVEL_CODES.map((code) => (
                  <option key={code} value={code}>
                    {t.levelNames[code]}
                  </option>
                ))}
              </select>
            </div>
          ))}
        </CardContent>
      </Card>

      {!onboarding ? (
        <>
          <div className="grid gap-4 grid-cols-2 lg:grid-cols-4">
            <StatCard label={t.solved} value={data.stats.solved} />
            <StatCard label={t.stars} value={data.stats.stars} />
            <StatCard label={t.submissions} value={data.stats.submissions} />
            <StatCard
              label={t.languagesUsed}
              value={data.stats.languages.length}
            />
          </div>

          <Card className="border-white/5 bg-white/[0.03]">
            <CardHeader>
              <CardTitle className="text-base">
                {t.levelTitle} {exp.level}
              </CardTitle>
              <CardDescription>
                {exp.total} EXP · {t.expProgress}: {exp.expIntoLevel} /{' '}
                {expSpan}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-2 overflow-hidden rounded-full bg-white/5">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-cyan-300"
                  style={{ width: `${expPercent}%` }}
                />
              </div>
            </CardContent>
          </Card>

          <Card className="border-white/5 bg-white/[0.03]">
            <CardHeader>
              <CardTitle className="text-base">
                {t.unlockedSkillsTitle}
              </CardTitle>
              <CardDescription>
                {t.skillHints}:{' '}
                {data.skillsUnlocked.includes('hints')
                  ? t.skillUnlocked
                  : t.skillLocked}
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="border-white/5 bg-white/[0.03]">
            <CardHeader>
              <CardTitle className="text-base">{t.languagesUsed}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {data.stats.languages.length === 0 ? (
                <p className="text-sm text-slate-400">{t.noSubmissionsYet}</p>
              ) : (
                data.stats.languages.map((lang) => (
                  <div
                    className="grid grid-cols-[110px_1fr_48px] items-center gap-3 text-sm"
                    key={lang.languageId}
                  >
                    <span className="truncate text-slate-300">{lang.name}</span>
                    <span className="h-2 overflow-hidden rounded-full bg-white/5">
                      <span
                        className="block h-full rounded-full bg-brand"
                        style={{
                          width: `${Math.round((lang.submissions / maxLangSubmissions) * 100)}%`,
                        }}
                      />
                    </span>
                    <span className="text-right font-mono text-xs text-slate-400">
                      {lang.submissions}
                    </span>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </>
      ) : null}

      <Button
        className="min-h-11"
        disabled={saving || !name.trim()}
        onClick={() => {
          void handleSave();
        }}
      >
        {saving
          ? messages.common.saving
          : onboarding
            ? t.finish
            : messages.common.save}
      </Button>
    </div>
  );
}

function StatCard({ label, value }: { label: string; value: number }) {
  return (
    <Card className="border-white/5 bg-white/[0.03]">
      <CardHeader>
        <CardDescription className="font-mono text-[11px] uppercase tracking-[0.2em]">
          {label}
        </CardDescription>
        <CardTitle className="text-3xl">{value}</CardTitle>
      </CardHeader>
    </Card>
  );
}
