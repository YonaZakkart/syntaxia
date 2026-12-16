import { prisma } from '@syntaxia/db';
import { resolveExecutionLimits } from '@syntaxia/execution-contracts';
import { Hono } from 'hono';
import { z } from 'zod';
import {
  computeProgress,
  computeStars,
  expForChallenge,
  levelStats,
} from '../lib/progress';
import { optionalAuthMiddleware } from '../middleware/auth';
import { challengeRateLimit } from '../middleware/rateLimit';
import type { AppEnv } from '../types';

const app = new Hono<AppEnv>();

// Apply rate limiting to all challenge routes
app.use('*', challengeRateLimit);
app.use('*', optionalAuthMiddleware);

// Zod 4's .uuid() enforces RFC version/variant nibbles, but existing
// challenge and language ids in the database are not canonical UUIDs.
// Accept any UUID-shaped id so legacy records stay usable.
const idSchema = z
  .string()
  .regex(
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i,
    'Invalid id'
  );

app.get('/', async (c) => {
  try {
    const challenges = await prisma.challenge.findMany({
      select: {
        id: true,
        title: true,
        difficulty: true,
        order: true,
        language: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });

    const user = c.get('user');
    if (!user) {
      return c.json({ success: true, data: challenges });
    }

    const userSubmissions = await prisma.submission.findMany({
      where: { userId: user.userId },
      select: { challengeId: true, status: true },
      orderBy: { createdAt: 'asc' },
    });
    const completedIds = new Set(
      userSubmissions
        .filter((s) => s.status === 'PASSED')
        .map((s) => s.challengeId)
    );
    const starsByChallenge = computeStars(userSubmissions);
    const progress = computeProgress(
      challenges.map((ch) => ({
        id: ch.id,
        languageName: ch.language.name,
        difficulty: ch.difficulty,
        order: ch.order,
      })),
      completedIds
    );

    return c.json({
      success: true,
      data: challenges.map((ch) => ({
        ...ch,
        completed: progress.get(ch.id)?.completed ?? false,
        unlocked: progress.get(ch.id)?.unlocked ?? true,
        stars: starsByChallenge.get(ch.id) ?? null,
      })),
    });
  } catch (error) {
    console.error('Error fetching challenges:', error);
    return c.json({ success: false, error: 'Internal Server Error' }, 500);
  }
});

app.get('/:id', async (c) => {
  const id = c.req.param('id');

  const validation = idSchema.safeParse(id);
  if (!validation.success) {
    return c.json(
      { success: false, error: 'Invalid id', details: validation.error.issues },
      400
    );
  }

  try {
    const challenge = await prisma.challenge.findUnique({
      where: { id },
      include: {
        language: true,
        testCases: {
          // Private test cases never leave the API; they are grading-only.
          where: { isPublic: true },
          select: {
            id: true,
            input: true,
            expectedOutput: true,
            isPublic: true,
          },
        },
      },
    });

    if (!challenge) {
      return c.json({ success: false, error: 'Challenge not found' }, 404);
    }

    // Hints are a level-gated skill (v1.2): only leak the text from level 2.
    let hint: string | null = null;
    let hintsUnlocked = false;
    const user = c.get('user');
    if (user && challenge.hint) {
      const submissions = await prisma.submission.findMany({
        where: { userId: user.userId },
        select: { challengeId: true, status: true },
        orderBy: { createdAt: 'asc' },
      });
      const passedIds = [
        ...new Set(
          submissions
            .filter((s) => s.status === 'PASSED')
            .map((s) => s.challengeId)
        ),
      ];
      const solvedChallenges = passedIds.length
        ? await prisma.challenge.findMany({
            where: { id: { in: passedIds } },
            select: { id: true, difficulty: true },
          })
        : [];
      const stars = computeStars(submissions);
      const totalExp = solvedChallenges.reduce(
        (sum, ch) =>
          sum + expForChallenge(ch.difficulty, stars.get(ch.id) ?? 1),
        0
      );
      hintsUnlocked = levelStats(totalExp).level >= 2;
      if (hintsUnlocked) hint = challenge.hint;
    }

    return c.json({
      success: true,
      data: {
        id: challenge.id,
        title: challenge.title,
        description: challenge.description,
        difficulty: challenge.difficulty,
        order: challenge.order,
        starterCode: challenge.starterCode,
        hint,
        hintsUnlocked,
        hasHint: Boolean(challenge.hint),
        language: {
          id: challenge.language.id,
          name: challenge.language.name,
          version: challenge.language.version,
          dockerImage: challenge.language.dockerImage,
        },
        limits: resolveExecutionLimits(challenge, challenge.language),
        testCases: challenge.testCases,
      },
    });
  } catch (error) {
    console.error('Error fetching challenge:', error);
    return c.json({ success: false, error: 'Internal Server Error' }, 500);
  }
});

export default app;
