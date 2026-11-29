import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { traceIdFromJob } from './observability';

describe('traceIdFromJob', () => {
  it('keeps a valid trace id from the job payload', () => {
    assert.equal(
      traceIdFromJob({ data: { traceId: 'trace-12345678' } }),
      'trace-12345678'
    );
  });

  it('generates a trace id when the payload has none', () => {
    const traceId = traceIdFromJob({ data: {} });

    assert.match(
      traceId,
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/
    );
  });
});
