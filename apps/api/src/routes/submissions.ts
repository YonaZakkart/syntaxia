import { type Prisma, prisma } from '@syntaxia/db';
import { serializeError } from '@syntaxia/observability';
import { Hono } from 'hono';
import { z } from 'zod';
import { logger, submissionsCreated } from '../lib/observability';
import { computeProgress } from '../lib/progress';
import { executionQueue } from '../lib/queue';
import { authMiddleware } from '../middleware/auth';
import { submissionRateLimit } from '../middleware/rateLimit';
import type { AppEnv } from '../types';

const app = new Hono<AppEnv>();

// Zod 4's .uuid() enforces RFC version/variant nibbles, but existing
// challenge and language ids in the database are not canonical UUIDs.
// Accept any UUID-shaped id so legacy records stay usable.
const idSchema = z
  .string()
  .regex(
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i,
    'Invalid id'
  );

const submissionSchema = z.object({
  challengeId: idSchema,
  languageId: idSchema,
  code: z
    .string()
    .min(1, 'Code cannot be empty')
    .max(100_000, 'Code is too long'),
});

const listQuerySchema = z.object({
  limit: z.coerce.number().int().min(1).max(100).default(20),
  offset: z.coerce.number().int().min(0).default(0),
  status: z
    .enum([
      'QUEUED',
      'RUNNING',
      'PASSED',
      'WRONG_ANSWER',
      'TIME_LIMIT_EXCEEDED',
      'MEMORY_LIMIT_EXCEEDED',
      'RUNTIME_ERROR',
      'COMPILATION_ERROR',
      'SYSTEM_ERROR',
    ])
    .optional(),
  challengeId: idSchema.optional(),
});

interface StoredTestResult {
  testCaseId?: string;
  passed?: boolean;
  input?: string;
  expectedOutput?: string;
  actualOutput?: string;
  error?: string;
  duration?: number;
}

/**
 * Hidden test cases must not leak their input or output through the
 * submission detail endpoint. Public tests get their input attached so the
 * UI can show the failing case without a second request.
 */
function shapeTestResults(
  testResults: unknown,
  publicInputs: Map<string, string>,
  includeHiddenPayloads: boolean
): unknown {
  if (!Array.isArray(testResults)) {
    return testResults;
  }

  return testResults.map((raw) => {
    const result = raw as StoredTestResult;
    const testCaseId = result.testCaseId ?? '';
    const input = publicInputs.get(testCaseId);

    if (input !== undefined) {
      return { ...result, input };
    }

    if (includeHiddenPayloads) {
      return result;
    }

    return {
      testCaseId: result.testCaseId,
      passed: result.passed,
      duration: result.duration,
      error: result.error,
      hidden: true,
    };
  });
}

app.get('/', authMiddleware, async (c) => {
  try {
    const user = c.get('user');
    const parsed = listQuerySchema.safeParse(c.req.query());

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

    const { limit, offset, status, challengeId } = parsed.data;
    const where: Prisma.SubmissionWhereInput = { userId: user.userId };

    if (status) where.status = status;
    if (challengeId) where.challengeId = challengeId;

    const [items, total] = await prisma.$transaction([
      prisma.submission.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        take: limit,
        skip: offset,
        select: {
          id: true,
          status: true,
          createdAt: true,
          challenge: { select: { id: true, title: true, difficulty: true } },
          language: { select: { id: true, name: true } },
          execution: {
            select: {
              testsPassed: true,
              testsTotal: true,
              totalDurationMs: true,
            },
          },
        },
      }),
      prisma.submission.count({ where }),
    ]);

    return c.json({
      success: true,
      data: { items, total, limit, offset },
    });
  } catch (error) {
    logger.error('submission_list_failed', {
      traceId: c.get('traceId'),
      error: serializeError(error),
    });
    return c.json({ success: false, error: 'Internal Server Error' }, 500);
  }
});

app.get('/:id', authMiddleware, async (c) => {
  try {
    const user = c.get('user');

    const submission = await prisma.submission.findUnique({
      where: { id: c.req.param('id') },
      include: {
        challenge: { select: { id: true, title: true, difficulty: true } },
        language: { select: { id: true, name: true } },
        execution: true,
      },
    });

    // Do not reveal whether someone else's submission exists.
    if (
      !submission ||
      (submission.userId !== user.userId && user.role !== 'ADMIN')
    ) {
      return c.json({ success: false, error: 'Submission not found' }, 404);
    }

    let execution = submission.execution;

    if (execution) {
      const testCases = await prisma.testCase.findMany({
        where: { challengeId: submission.challengeId },
        select: { id: true, isPublic: true, input: true },
      });
      const publicInputs = new Map(
        testCases
          .filter((testCase) => testCase.isPublic)
          .map((testCase) => [testCase.id, testCase.input])
      );

      execution = {
        ...execution,
        testResults: shapeTestResults(
          execution.testResults,
          publicInputs,
          user.role === 'ADMIN'
        ) as typeof execution.testResults,
      };
    }

    return c.json({
      success: true,
      data: { ...submission, execution },
    });
  } catch (error) {
    logger.error('submission_detail_failed', {
      traceId: c.get('traceId'),
      error: serializeError(error),
    });
    return c.json({ success: false, error: 'Internal Server Error' }, 500);
  }
});

app.post('/', authMiddleware, submissionRateLimit, async (c) => {
  const traceId = c.get('traceId');

  try {
    const user = c.get('user'); // Typed through the Env generic above
    if (!user) {
      return c.json({ success: false, error: 'Unauthorized' }, 401);
    }

    const body = await c.req.json();
    const validated = submissionSchema.parse(body);

    // 1. Verify the challenge exists and uses the requested language
    const challenge = await prisma.challenge.findUnique({
      where: { id: validated.challengeId },
      select: {
        id: true,
        languageId: true,
        difficulty: true,
        order: true,
        language: { select: { name: true } },
      },
    });

    if (!challenge) {
      return c.json({ success: false, error: 'Challenge not found' }, 404);
    }

    if (challenge.languageId !== validated.languageId) {
      return c.json(
        {
          success: false,
          error: 'Language does not match the challenge language',
        },
        400
      );
    }

    // Locked challenges cannot be submitted (Run Code stays allowed).
    const [allChallenges, passed] = await Promise.all([
      prisma.challenge.findMany({
        select: {
          id: true,
          difficulty: true,
          order: true,
          language: { select: { name: true } },
        },
      }),
      prisma.submission.findMany({
        where: { userId: user.userId, status: 'PASSED' },
        select: { challengeId: true },
        distinct: ['challengeId'],
      }),
    ]);
    const progress = computeProgress(
      allChallenges.map((ch) => ({
        id: ch.id,
        languageName: ch.language.name,
        difficulty: ch.difficulty,
        order: ch.order,
      })),
      new Set(passed.map((p) => p.challengeId))
    );
    if (progress.get(challenge.id)?.unlocked === false) {
      return c.json({ success: false, error: 'Challenge is locked' }, 403);
    }

    // 2. Create the submission record
    const submission = await prisma.submission.create({
      data: {
        userId: user.userId,
        challengeId: validated.challengeId,
        languageId: validated.languageId,
        code: validated.code,
        status: 'QUEUED',
      },
    });

    logger.info('submission_created', {
      traceId,
      submissionId: submission.id,
      challengeId: validated.challengeId,
      languageId: validated.languageId,
    });
    submissionsCreated.inc();

    // 3. Enqueue the job for the Execution Engine
    try {
      await executionQueue.add(
        'execute-code',
        {
          submissionId: submission.id,
          traceId,
        },
        // Grading is background work; interactive Run Code goes first.
        { priority: 2 }
      );
    } catch (error) {
      logger.error('submission_enqueue_failed', {
        traceId,
        submissionId: submission.id,
        error: serializeError(error),
      });
      // Do not leave the submission stuck in QUEUED forever.
      await prisma.submission
        .update({
          where: { id: submission.id },
          data: { status: 'SYSTEM_ERROR' },
        })
        .catch((updateError) => {
          logger.error('submission_status_update_failed', {
            traceId,
            submissionId: submission.id,
            error: serializeError(updateError),
          });
        });

      return c.json(
        { success: false, error: 'Failed to queue submission' },
        503
      );
    }

    return c.json(
      {
        success: true,
        data: {
          submissionId: submission.id,
          status: submission.status,
        },
      },
      201
    );
  } catch (error) {
    if (error instanceof SyntaxError) {
      return c.json({ success: false, error: 'Invalid JSON body' }, 400);
    }
    if (error instanceof z.ZodError) {
      return c.json(
        { success: false, error: 'Invalid input', details: error.issues },
        400
      );
    }
    logger.error('submission_create_failed', {
      traceId,
      error: serializeError(error),
    });
    return c.json({ success: false, error: 'Internal Server Error' }, 500);
  }
});

export default app;
