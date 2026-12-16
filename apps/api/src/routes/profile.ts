import { prisma } from '@syntaxia/db';
import { Hono } from 'hono';
import { z } from 'zod';
import { getLocalUser, setLocalUser } from '../lib/localMode';
import { computeStars, expForChallenge, levelStats } from '../lib/progress';
import { authMiddleware } from '../middleware/auth';
import type { AppEnv } from '../types';

const app = new Hono<AppEnv>();

export const SKILL_LEVELS = [
  'VERY_EASY',
  'EASY',
  'MEDIUM',
  'ADVANCED',
  'HARD',
  'EXPERT',
] as const;

const idSchema = z
  .string()
  .regex(
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i,
    'Invalid id'
  );

const patchSchema = z.object({
  name: z.string().trim().min(1).max(100).optional(),
  // Avatar ships as a small client-resized data URL (or an external URL);
  // the 600k cap keeps it well under the global 1 MB body limit.
  avatarUrl: z
    .string()
    .max(600_000)
    .refine(
      (v) =>
        v.startsWith('data:image/') ||
        v.startsWith('https://') ||
        v.startsWith('/'),
      'Invalid avatarUrl'
    )
    .nullable()
    .optional(),
  locale: z.enum(['en', 'es']).nullable().optional(),
});

const skillsSchema = z.object({
  skills: z
    .array(
      z.object({
        languageId: idSchema,
        level: z.enum(SKILL_LEVELS).nullable(),
      })
    )
    .max(50),
});

const userSelect = {
  id: true,
  email: true,
  name: true,
  role: true,
  avatarUrl: true,
  locale: true,
  onboardingCompletedAt: true,
} as const;

app.use('*', authMiddleware);

app.get('/', async (c) => {
  try {
    const user = c.get('user');
    const row = await prisma.user.findUnique({
      where: { id: user.userId },
      select: userSelect,
    });
    if (!row) {
      return c.json({ success: false, error: 'User not found' }, 404);
    }

    const [languages, skills, solvedGroups, totalSubmissions, byLanguage] =
      await Promise.all([
        prisma.language.findMany({
          select: { id: true, name: true },
          orderBy: { createdAt: 'asc' },
        }),
        prisma.userLanguageSkill.findMany({
          where: { userId: user.userId },
          select: { languageId: true, level: true },
        }),
        prisma.submission.groupBy({
          by: ['challengeId'],
          where: { userId: user.userId, status: 'PASSED' },
        }),
        prisma.submission.count({ where: { userId: user.userId } }),
        prisma.submission.groupBy({
          by: ['languageId'],
          where: { userId: user.userId },
          _count: { _all: true },
        }),
      ]);

    const solvedIds = solvedGroups.map((g) => g.challengeId);
    const [solvedChallenges, allSubmissions] = await Promise.all([
      solvedIds.length
        ? prisma.challenge.findMany({
            where: { id: { in: solvedIds } },
            select: { id: true, difficulty: true },
          })
        : [],
      prisma.submission.findMany({
        where: { userId: user.userId },
        select: { challengeId: true, status: true },
        orderBy: { createdAt: 'asc' },
      }),
    ]);
    const starsByChallenge = computeStars(allSubmissions);
    const totalExpValue = solvedChallenges.reduce((sum, ch) => {
      const stars = starsByChallenge.get(ch.id) ?? 1;
      return sum + expForChallenge(ch.difficulty, stars);
    }, 0);
    const exp = levelStats(totalExpValue);
    const totalStars = solvedChallenges.reduce(
      (sum, ch) => sum + (starsByChallenge.get(ch.id) ?? 1),
      0
    );

    const nameById = new Map(languages.map((l) => [l.id, l.name]));
    return c.json({
      success: true,
      data: {
        user: row,
        languages,
        skills,
        stats: {
          solved: solvedIds.length,
          stars: totalStars,
          submissions: totalSubmissions,
          languages: byLanguage
            .map((g) => ({
              languageId: g.languageId,
              name: nameById.get(g.languageId) ?? g.languageId,
              submissions: g._count._all,
            }))
            .sort((a, b) => b.submissions - a.submissions),
        },
        exp,
        skillsUnlocked: exp.level >= 2 ? ['hints'] : [],
      },
    });
  } catch (error) {
    console.error('Error fetching profile:', error);
    return c.json({ success: false, error: 'Internal Server Error' }, 500);
  }
});

app.patch('/', async (c) => {
  try {
    const user = c.get('user');
    const body = await c.req.json().catch(() => null);
    const parsed = patchSchema.safeParse(body);
    if (!parsed.success) {
      return c.json(
        {
          success: false,
          error: 'Invalid input',
          details: parsed.error.issues,
        },
        400
      );
    }

    const existing = await prisma.user.findUnique({
      where: { id: user.userId },
      select: { onboardingCompletedAt: true },
    });
    if (!existing) {
      return c.json({ success: false, error: 'User not found' }, 404);
    }

    const data: {
      name?: string;
      avatarUrl?: string | null;
      locale?: string | null;
      onboardingCompletedAt?: Date;
    } = {};
    if (parsed.data.name !== undefined) {
      data.name = parsed.data.name;
      if (!existing.onboardingCompletedAt) {
        data.onboardingCompletedAt = new Date();
      }
    }
    if (parsed.data.avatarUrl !== undefined)
      data.avatarUrl = parsed.data.avatarUrl;
    if (parsed.data.locale !== undefined) data.locale = parsed.data.locale;

    const updated = await prisma.user.update({
      where: { id: user.userId },
      data,
      select: userSelect,
    });

    // Keep the cached local user in sync so the shell shows the new name.
    if (getLocalUser()?.id === updated.id) {
      setLocalUser({
        id: updated.id,
        email: updated.email,
        name: updated.name,
        role: updated.role,
      });
    }

    return c.json({ success: true, data: { user: updated } });
  } catch (error) {
    console.error('Error updating profile:', error);
    return c.json({ success: false, error: 'Internal Server Error' }, 500);
  }
});

app.put('/skills', async (c) => {
  try {
    const user = c.get('user');
    const body = await c.req.json().catch(() => null);
    const parsed = skillsSchema.safeParse(body);
    if (!parsed.success) {
      return c.json(
        {
          success: false,
          error: 'Invalid input',
          details: parsed.error.issues,
        },
        400
      );
    }

    const languageIds = [
      ...new Set(parsed.data.skills.map((s) => s.languageId)),
    ];
    const found = await prisma.language.findMany({
      where: { id: { in: languageIds } },
      select: { id: true },
    });
    if (found.length !== languageIds.length) {
      return c.json({ success: false, error: 'Unknown language' }, 400);
    }

    await prisma.$transaction(async (tx) => {
      for (const skill of parsed.data.skills) {
        if (skill.level === null) {
          await tx.userLanguageSkill.deleteMany({
            where: { userId: user.userId, languageId: skill.languageId },
          });
        } else {
          await tx.userLanguageSkill.upsert({
            where: {
              userId_languageId: {
                userId: user.userId,
                languageId: skill.languageId,
              },
            },
            create: {
              userId: user.userId,
              languageId: skill.languageId,
              level: skill.level,
            },
            update: { level: skill.level },
          });
        }
      }
    });

    const skills = await prisma.userLanguageSkill.findMany({
      where: { userId: user.userId },
      select: { languageId: true, level: true },
    });
    return c.json({ success: true, data: { skills } });
  } catch (error) {
    console.error('Error updating skills:', error);
    return c.json({ success: false, error: 'Internal Server Error' }, 500);
  }
});

export default app;
