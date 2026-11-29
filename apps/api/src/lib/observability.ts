import {
  TRACE_ID_HEADER,
  createLogger,
  createMetricsRegistry,
  normalizeTraceId,
} from '@syntaxia/observability';
import type { MiddlewareHandler } from 'hono';
import type { AppEnv } from '../types';

export const logger = createLogger('api');
export const metricsRegistry = createMetricsRegistry();

export const httpRequests = metricsRegistry.counter(
  'syntaxia_http_requests_total',
  'HTTP requests',
  ['method', 'status']
);
export const httpDuration = metricsRegistry.histogram(
  'syntaxia_http_request_duration_ms',
  'HTTP request duration in milliseconds',
  ['method', 'status']
);
export const apiErrors = metricsRegistry.counter(
  'syntaxia_api_errors_total',
  'Unhandled API errors',
  ['type']
);
export const submissionsCreated = metricsRegistry.counter(
  'syntaxia_submissions_created_total',
  'Persisted submissions created'
);
export const runsCreated = metricsRegistry.counter(
  'syntaxia_runs_created_total',
  'Ephemeral runs created'
);
export const clientErrors = metricsRegistry.counter(
  'syntaxia_client_errors_total',
  'Client error reports'
);
export const queueJobs = metricsRegistry.gauge(
  'syntaxia_queue_jobs',
  'Queue jobs by state',
  ['state']
);

const pollingPaths = [
  /^\/api\/executions\/[^/]+$/,
  /^\/api\/submissions\/[^/]+$/,
];

function isPollingRequest(method: string, path: string): boolean {
  return method === 'GET' && pollingPaths.some((pattern) => pattern.test(path));
}

export function observabilityMiddleware(): MiddlewareHandler<AppEnv> {
  return async (c, next) => {
    const traceId = normalizeTraceId(c.req.header(TRACE_ID_HEADER));
    c.set('traceId', traceId);
    c.header(TRACE_ID_HEADER, traceId);

    const startedAt = performance.now();
    let failed = false;

    try {
      await next();
    } catch (error) {
      failed = true;
      throw error;
    } finally {
      const durationMs = Math.round(performance.now() - startedAt);
      const status = failed ? 500 : c.res.status;
      const method = c.req.method;
      const path = c.req.path;
      const user = c.get('user') as { userId?: string } | undefined;

      httpRequests.inc({ method, status });
      httpDuration.observe(durationMs, { method, status });

      const fields = {
        traceId,
        method,
        path,
        status,
        durationMs,
        userId: user?.userId,
      };

      if (isPollingRequest(method, path) && status < 400) {
        logger.debug('request', fields);
      } else {
        logger.info('request', fields);
      }
    }
  };
}

export function renderMetrics(): string {
  return metricsRegistry.render();
}
