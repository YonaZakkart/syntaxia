import './lib/env';
import type { Server } from 'node:http';
import { type Prisma, prisma } from '@syntaxia/db';
import {
  type ExecutionRunState,
  resolveExecutionLimits,
  saveRunState,
} from '@syntaxia/execution-contracts';
import { serializeError } from '@syntaxia/observability';
import { type Job, Queue, Worker } from 'bullmq';
import IORedis from 'ioredis';
import { warmUpSandboxImages } from './lib/docker-sandbox';
import { startMetricsServer } from './lib/metrics-server';
import {
  jobDuration,
  jobWait,
  jobsProcessed,
  logger,
  queueJobs,
  sandboxDuration,
  traceIdFromJob,
  workerErrors,
} from './lib/observability';
import {
  REFRESH_TOKEN_CLEANUP_JOB,
  REFRESH_TOKEN_CLEANUP_SCHEDULER_ID,
  resolveRefreshTokenCleanupIntervalMs,
  runRefreshTokenCleanup,
} from './lib/refresh-token-cleanup';
import { runTests } from './lib/test-runner';

const connection = new IORedis(
  process.env.REDIS_URL || 'redis://localhost:6379',
  {
    maxRetriesPerRequest: null,
  }
);

connection.on('error', (error) => {
  logger.error('redis_error', { error: error.message });
});

function resolveWorkerConcurrency(value: string | undefined): number {
  const parsed = Number(value ?? 1);
  if (!Number.isInteger(parsed) || parsed < 1) return 1;
  return Math.min(parsed, 16);
}

const workerConcurrency = resolveWorkerConcurrency(
  process.env.WORKER_CONCURRENCY
);

logger.info('worker_started', {
  queue: 'code-execution',
  concurrency: workerConcurrency,
});

const executionQueue = new Queue('code-execution', { connection });
const metricsPort = Number(process.env.WORKER_METRICS_PORT ?? 9464);
let metricsServer: Server | null = null;

if (Number.isInteger(metricsPort) && metricsPort > 0) {
  metricsServer = startMetricsServer(
    metricsPort,
    async () => {
      const counts = await executionQueue.getJobCounts(
        'waiting',
        'active',
        'failed',
        'delayed',
        'completed'
      );
      for (const [state, value] of Object.entries(counts)) {
        queueJobs.set(value, { state });
      }
    },
    process.env.METRICS_TOKEN?.trim()
  );
}

async function processSubmissionJob(job: Job) {
  const { submissionId } = job.data as { submissionId?: unknown };

  if (typeof submissionId !== 'string' || submissionId.length === 0) {
    throw new Error('Invalid job payload: submissionId is required');
  }

  const traceId = traceIdFromJob(job);
  const type = 'execute-code';
  const startedAt = Date.now();
  jobWait.observe(startedAt - job.timestamp, { type });
  logger.info('job_started', { traceId, jobId: job.id, type, submissionId });

  try {
    // 1. Mark the submission as RUNNING
    await prisma.submission.update({
      where: { id: submissionId },
      data: { status: 'RUNNING' },
    });
    logger.info('submission_running', { traceId, jobId: job.id, submissionId });

    // 2. Load the full context (submission + challenge + test cases + language)
    const submission = await prisma.submission.findUnique({
      where: { id: submissionId },
      include: {
        challenge: {
          include: {
            testCases: true,
          },
        },
        language: true,
      },
    });

    if (!submission) {
      throw new Error('Submission not found');
    }

    logger.info('job_context_loaded', {
      traceId,
      jobId: job.id,
      submissionId,
      language: submission.language.name,
      testCases: submission.challenge.testCases.length,
    });

    // 3. Execute the test runner with the resolved limits
    const limits = resolveExecutionLimits(
      submission.challenge,
      submission.language
    );
    logger.info('job_limits', {
      traceId,
      jobId: job.id,
      submissionId,
      ...limits,
    });
    logger.info('test_runner_started', {
      traceId,
      jobId: job.id,
      submissionId,
    });

    const testResult = await runTests({
      code: submission.code,
      language: submission.language,
      testCases: submission.challenge.testCases,
      limits,
      traceId,
    });

    logger.info('test_runner_finished', {
      traceId,
      jobId: job.id,
      submissionId,
      finalStatus: testResult.finalStatus,
      testsPassed: testResult.testsPassed,
      testsTotal: testResult.testsTotal,
      errorMessage: testResult.errorMessage,
      totalDurationMs: testResult.totalDuration,
    });

    // 4. Persist the final status and the detailed execution result
    await prisma.$transaction([
      prisma.submission.update({
        where: { id: submissionId },
        data: { status: testResult.finalStatus },
      }),
      prisma.execution.upsert({
        where: { submissionId },
        create: {
          submissionId,
          testsPassed: testResult.testsPassed,
          testsTotal: testResult.testsTotal,
          totalDurationMs: testResult.totalDuration,
          testResults:
            testResult.testResults as unknown as Prisma.InputJsonValue,
          failedTestCaseId: testResult.failedTestCaseId,
          errorMessage: testResult.errorMessage,
        },
        update: {
          testsPassed: testResult.testsPassed,
          testsTotal: testResult.testsTotal,
          totalDurationMs: testResult.totalDuration,
          testResults:
            testResult.testResults as unknown as Prisma.InputJsonValue,
          failedTestCaseId: testResult.failedTestCaseId,
          errorMessage: testResult.errorMessage,
        },
      }),
    ]);

    jobsProcessed.inc({ type, status: testResult.finalStatus });
    jobDuration.observe(Date.now() - startedAt, { type });
    sandboxDuration.observe(testResult.totalDuration, { type });
    logger.info('job_finished', {
      traceId,
      jobId: job.id,
      submissionId,
      status: testResult.finalStatus,
      durationMs: Date.now() - startedAt,
    });
  } catch (error) {
    workerErrors.inc({ type });
    jobsProcessed.inc({ type, status: 'FAILED' });
    jobDuration.observe(Date.now() - startedAt, { type });
    logger.error('job_failed', {
      traceId,
      jobId: job.id,
      submissionId,
      type,
      error: serializeError(error),
    });

    // Do not let the cleanup update mask the original error.
    await prisma.submission
      .update({
        where: { id: submissionId },
        data: { status: 'SYSTEM_ERROR' },
      })
      .catch((updateError) => {
        logger.error('submission_status_update_failed', {
          traceId,
          jobId: job.id,
          submissionId,
          error: serializeError(updateError),
        });
      });

    throw error;
  }
}

interface RunCodeJobData {
  runId?: unknown;
  userId?: unknown;
  challengeId?: unknown;
  languageId?: unknown;
  code?: unknown;
}

function requireJobString(value: unknown, field: keyof RunCodeJobData): string {
  if (typeof value !== 'string' || value.length === 0) {
    throw new Error(`Invalid job payload: ${field} is required`);
  }

  return value;
}

/**
 * Ephemeral "Run Code" execution: only public test cases are graded and the
 * result is written to Redis with a TTL instead of PostgreSQL.
 */
async function processRunCodeJob(job: Job) {
  const data = job.data as RunCodeJobData;
  const runId = requireJobString(data.runId, 'runId');
  const userId = requireJobString(data.userId, 'userId');
  const challengeId = requireJobString(data.challengeId, 'challengeId');
  const languageId = requireJobString(data.languageId, 'languageId');
  const code = requireJobString(data.code, 'code');
  const traceId = traceIdFromJob(job);
  const type = 'run-code';
  const processingStartedAt = Date.now();
  jobWait.observe(processingStartedAt - job.timestamp, { type });

  const startedAt = new Date().toISOString();
  const runningState: ExecutionRunState = {
    runId,
    userId,
    challengeId,
    languageId,
    status: 'RUNNING',
    createdAt: startedAt,
    startedAt,
  };

  await saveRunState(connection, runningState);
  logger.info('run_started', { traceId, jobId: job.id, runId });

  try {
    const challenge = await prisma.challenge.findUnique({
      where: { id: challengeId },
      include: {
        language: true,
        // "Run Code" never grades private test cases.
        testCases: { where: { isPublic: true } },
      },
    });

    if (!challenge) {
      throw new Error('Challenge not found');
    }

    if (challenge.languageId !== languageId) {
      throw new Error('Language does not match the challenge language');
    }

    const limits = resolveExecutionLimits(challenge, challenge.language);
    logger.info('run_limits', {
      traceId,
      jobId: job.id,
      runId,
      ...limits,
      publicTests: challenge.testCases.length,
    });

    const testResult = await runTests({
      code,
      language: challenge.language,
      testCases: challenge.testCases,
      limits,
      traceId,
    });

    await saveRunState(connection, {
      ...runningState,
      status: 'FINISHED',
      finishedAt: new Date().toISOString(),
      result: {
        finalStatus: testResult.finalStatus,
        testsPassed: testResult.testsPassed,
        testsTotal: testResult.testsTotal,
        totalDurationMs: testResult.totalDuration,
        testResults: testResult.testResults,
        failedTestCaseId: testResult.failedTestCaseId ?? null,
        errorMessage: testResult.errorMessage ?? null,
      },
    });

    jobsProcessed.inc({ type, status: testResult.finalStatus });
    jobDuration.observe(Date.now() - processingStartedAt, { type });
    sandboxDuration.observe(testResult.totalDuration, { type });
    logger.info('run_finished', {
      traceId,
      jobId: job.id,
      runId,
      status: testResult.finalStatus,
      testsPassed: testResult.testsPassed,
      testsTotal: testResult.testsTotal,
      durationMs: Date.now() - processingStartedAt,
    });
  } catch (error) {
    workerErrors.inc({ type });
    jobsProcessed.inc({ type, status: 'FAILED' });
    jobDuration.observe(Date.now() - processingStartedAt, { type });
    logger.error('run_failed', {
      traceId,
      jobId: job.id,
      runId,
      error: serializeError(error),
    });

    const errorMessage =
      error instanceof Error ? error.message : 'Unknown error';

    await saveRunState(connection, {
      ...runningState,
      status: 'FINISHED',
      finishedAt: new Date().toISOString(),
      result: {
        finalStatus: 'SYSTEM_ERROR',
        testsPassed: 0,
        testsTotal: 0,
        totalDurationMs: 0,
        testResults: [],
        failedTestCaseId: null,
        errorMessage,
      },
    }).catch((stateError) => {
      logger.error('run_state_persist_failed', {
        traceId,
        jobId: job.id,
        runId,
        error: serializeError(stateError),
      });
    });

    throw error;
  }
}

const worker = new Worker(
  'code-execution',
  async (job) => {
    if (job.name === 'run-code') {
      return processRunCodeJob(job);
    }

    if (job.name === 'execute-code') {
      return processSubmissionJob(job);
    }

    throw new Error(`Unsupported job type: ${job.name}`);
  },
  { connection, concurrency: workerConcurrency }
);

worker.on('failed', (job, err) => {
  logger.error('worker_job_failed', {
    jobId: job?.id,
    error: serializeError(err),
  });
});

const maintenanceQueue = new Queue('maintenance', { connection });

const maintenanceWorker = new Worker(
  'maintenance',
  async (job) => {
    if (job.name !== REFRESH_TOKEN_CLEANUP_JOB) {
      throw new Error(`Unsupported maintenance job: ${job.name}`);
    }

    return runRefreshTokenCleanup();
  },
  { connection }
);

maintenanceWorker.on('failed', (job, err) => {
  logger.error('maintenance_job_failed', {
    jobId: job?.id,
    error: serializeError(err),
  });
});

async function scheduleRefreshTokenCleanup() {
  const intervalMs = resolveRefreshTokenCleanupIntervalMs();

  await maintenanceQueue.upsertJobScheduler(
    REFRESH_TOKEN_CLEANUP_SCHEDULER_ID,
    { every: intervalMs },
    {
      name: REFRESH_TOKEN_CLEANUP_JOB,
      data: {},
      opts: { removeOnComplete: true, removeOnFail: 100 },
    }
  );

  logger.info('maintenance_scheduled', { intervalMs });

  await runRefreshTokenCleanup().catch((error) => {
    logger.error('maintenance_initial_cleanup_failed', {
      error: serializeError(error),
    });
  });
}

void scheduleRefreshTokenCleanup().catch((error) => {
  logger.error('maintenance_schedule_failed', { error: serializeError(error) });
});

// Pre-pull language images so the first submission of each language does not
// pay for the pull. Enabled in production unless explicitly disabled.
const warmupEnabled =
  process.env.SANDBOX_WARMUP === '1' ||
  (process.env.SANDBOX_WARMUP !== '0' && process.env.NODE_ENV === 'production');

async function warmUpSandbox() {
  // Only images used by an existing challenge: pulling languages nobody uses
  // (Go, Java, C++...) would slow down a fresh local start.
  const languages = await prisma.language.findMany({
    where: { challenges: { some: {} } },
    select: { dockerImage: true },
    distinct: ['dockerImage'],
  });

  logger.info('sandbox_warmup_started', { images: languages.length });
  await warmUpSandboxImages(languages.map((language) => language.dockerImage));
}

if (warmupEnabled) {
  void warmUpSandbox().catch((error) => {
    logger.warn('sandbox_warmup_failed', { error: serializeError(error) });
  });
}

async function shutdown(signal: NodeJS.Signals) {
  logger.info('worker_shutdown', { signal });
  metricsServer?.close();
  await executionQueue.close();
  await maintenanceWorker.close();
  await maintenanceQueue.close();
  await worker.close();
  await connection.quit().catch(() => undefined);
  await prisma.$disconnect();
  process.exit(0);
}

process.on('SIGINT', () => void shutdown('SIGINT'));
process.on('SIGTERM', () => void shutdown('SIGTERM'));
