import {
  createLogger,
  createMetricsRegistry,
  normalizeTraceId,
} from '@syntaxia/observability';

export const logger = createLogger('worker');
export const metricsRegistry = createMetricsRegistry();

export const jobsProcessed = metricsRegistry.counter(
  'syntaxia_jobs_processed_total',
  'Jobs processed',
  ['type', 'status']
);
export const jobDuration = metricsRegistry.histogram(
  'syntaxia_job_duration_ms',
  'Job duration in milliseconds',
  ['type']
);
export const jobWait = metricsRegistry.histogram(
  'syntaxia_job_wait_ms',
  'Job wait before processing in milliseconds',
  ['type']
);
export const sandboxDuration = metricsRegistry.histogram(
  'syntaxia_sandbox_duration_ms',
  'Sandbox total duration in milliseconds',
  ['type']
);
export const workerErrors = metricsRegistry.counter(
  'syntaxia_worker_errors_total',
  'Worker errors',
  ['type']
);
export const queueJobs = metricsRegistry.gauge(
  'syntaxia_queue_jobs',
  'Queue jobs by state',
  ['state']
);

export function traceIdFromJob(job: { data?: unknown }): string {
  const data = job.data as { traceId?: unknown } | undefined;

  return normalizeTraceId(
    typeof data?.traceId === 'string' ? data.traceId : undefined
  );
}
