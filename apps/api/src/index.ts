import './lib/env';
import { serve } from '@hono/node-server';
import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { HTTPException } from 'hono/http-exception';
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
import submissionsRoute from './routes/submissions';
import telemetryRoute from './routes/telemetry';
import type { AppEnv } from './types';

const app = new Hono<AppEnv>();

// Global middleware
app.use('*', observabilityMiddleware());
app.use('*', cors());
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
  await collectQueueMetrics();
  return c.text(renderMetrics(), 200, {
    'Content-Type': 'text/plain; version=0.0.4',
  });
});

// Routes
app.route('/api/auth', authRoute);
app.route('/api/challenges', challengesRoute);
app.route('/api/executions', executionsRoute);
app.route('/api/submissions', submissionsRoute);
app.route('/api/telemetry', telemetryRoute);

const port = Number(process.env.PORT ?? 3001);
console.log(`Server is running on http://localhost:${port}`);
serve({
  fetch: app.fetch,
  port,
});
