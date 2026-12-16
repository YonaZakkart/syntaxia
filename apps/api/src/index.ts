import './lib/env';
import { serve } from '@hono/node-server';
import { isMetricsAuthorized } from '@syntaxia/observability';
import { Hono } from 'hono';
import { bodyLimit } from 'hono/body-limit';
import { cors } from 'hono/cors';
import { HTTPException } from 'hono/http-exception';
import { secureHeaders } from 'hono/secure-headers';
import { ensureLocalUser } from './lib/localUser';
import {
  apiErrors,
  logger,
  observabilityMiddleware,
  renderMetrics,
} from './lib/observability';
import { collectQueueMetrics } from './lib/queue-metrics';
import { globalRateLimit } from './middleware/rateLimit';
import authRoute from './routes/auth';
import challengesRoute from './routes/challenges';
import executionsRoute from './routes/executions';
import profileRoute from './routes/profile';
import submissionsRoute from './routes/submissions';
import telemetryRoute from './routes/telemetry';
import type { AppEnv } from './types';

const app = new Hono<AppEnv>();

const corsOrigin = process.env.CORS_ORIGIN?.trim();
const metricsToken = process.env.METRICS_TOKEN?.trim();

// Global middleware
app.use('*', observabilityMiddleware());
app.use('*', secureHeaders());
app.use(
  '*',
  cors({
    // Restrict to the configured origins in production; `*` keeps local
    // development and the Next.js proxy working out of the box.
    origin: corsOrigin
      ? corsOrigin.split(',').map((origin) => origin.trim())
      : '*',
  })
);
app.use(
  '*',
  bodyLimit({
    maxSize: 1024 * 1024,
    onError: (c) => c.json({ success: false, error: 'Payload Too Large' }, 413),
  })
);
app.use('*', globalRateLimit);

app.onError((error, c) => {
  if (error instanceof HTTPException) {
    return error.getResponse();
  }

  const traceId = c.get('traceId');
  apiErrors.inc({ type: error.name });
  logger.error('unhandled_error', {
    traceId,
    method: c.req.method,
    path: c.req.path,
    error:
      error instanceof Error
        ? { name: error.name, message: error.message, stack: error.stack }
        : { message: String(error) },
  });
  return c.json({ success: false, error: 'Internal Server Error' }, 500);
});

app.notFound((c) => c.json({ success: false, error: 'Not Found' }, 404));

// Health check
app.get('/', (c) => c.json({ message: 'Syntaxia API is running' }));

// Prometheus metrics
app.get('/metrics', async (c) => {
  if (!isMetricsAuthorized(c.req.header('Authorization'), metricsToken)) {
    return c.json({ success: false, error: 'Unauthorized' }, 401);
  }

  await collectQueueMetrics();
  return c.text(renderMetrics(), 200, {
    'Content-Type': 'text/plain; version=0.0.4',
  });
});

// Routes
app.route('/api/auth', authRoute);
app.route('/api/challenges', challengesRoute);
app.route('/api/executions', executionsRoute);
app.route('/api/profile', profileRoute);
app.route('/api/submissions', submissionsRoute);
app.route('/api/telemetry', telemetryRoute);

const port = Number(process.env.PORT ?? 3001);

async function main() {
  const localUser = await ensureLocalUser();
  const hostname =
    process.env.API_HOST?.trim() || (localUser ? '127.0.0.1' : undefined);

  if (localUser) {
    logger.warn('single_user_mode_enabled', {
      email: localUser.email,
      host: hostname,
      hint: 'authentication is bypassed; do not expose this API',
    });
  }

  logger.info('api_started', { port, host: hostname ?? '0.0.0.0' });
  serve({
    fetch: app.fetch,
    port,
    ...(hostname ? { hostname } : {}),
  });
}

void main().catch((error) => {
  logger.error('api_start_failed', {
    error: error instanceof Error ? error.message : String(error),
  });
  process.exit(1);
});
