import { normalizeTraceId, serializeError } from '@syntaxia/observability';
import { Hono } from 'hono';
import { z } from 'zod';
import { clientErrors, logger } from '../lib/observability';
import { telemetryRateLimit } from '../middleware/rateLimit';
import type { AppEnv } from '../types';

const app = new Hono<AppEnv>();

app.use('*', telemetryRateLimit);

const reportSchema = z.object({
  message: z.string().trim().min(1).max(500),
  stack: z.string().max(4000).optional(),
  url: z.string().max(500).optional(),
  digest: z.string().max(200).optional(),
  userAgent: z.string().max(300).optional(),
  traceId: z.string().max(128).optional(),
});

app.post('/errors', async (c) => {
  try {
    const body = await c.req.json();
    const parsed = reportSchema.safeParse(body);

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

    const traceId = normalizeTraceId(parsed.data.traceId ?? c.get('traceId'));

    clientErrors.inc();
    logger.warn('client_error', {
      traceId,
      message: parsed.data.message,
      stack: parsed.data.stack,
      url: parsed.data.url,
      digest: parsed.data.digest,
      userAgent: parsed.data.userAgent,
    });

    return c.json({ success: true }, 202);
  } catch (error) {
    if (error instanceof SyntaxError) {
      return c.json({ success: false, error: 'Invalid JSON body' }, 400);
    }

    logger.error('client_error_report_failed', {
      traceId: c.get('traceId'),
      error: serializeError(error),
    });

    return c.json({ success: false, error: 'Internal Server Error' }, 500);
  }
});

export default app;
