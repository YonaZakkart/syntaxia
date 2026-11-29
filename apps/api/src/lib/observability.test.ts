import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { Hono } from 'hono';
import { observabilityMiddleware, renderMetrics } from './observability';

const app = new Hono();
app.use('*', observabilityMiddleware());
app.get('/ping', (c) => c.text('pong'));

describe('observability middleware', () => {
  it('propagates a valid trace id', async () => {
    const response = await app.request('/ping', {
      headers: { 'x-trace-id': 'trace-12345678' },
    });

    assert.equal(response.headers.get('x-trace-id'), 'trace-12345678');
    assert.equal(await response.text(), 'pong');
  });

  it('generates a trace id when the header is missing', async () => {
    const response = await app.request('/ping');
    const traceId = response.headers.get('x-trace-id') ?? '';

    assert.match(
      traceId,
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/
    );
  });

  it('records HTTP request metrics', () => {
    const text = renderMetrics();

    assert.match(text, /syntaxia_http_requests_total/);
    assert.match(text, /syntaxia_http_request_duration_ms_bucket/);
  });
});
