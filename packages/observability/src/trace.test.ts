import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { TRACE_ID_HEADER, newTraceId, normalizeTraceId } from './trace';

describe('trace ids', () => {
  it('generates a uuid', () => {
    const traceId = newTraceId();
    assert.match(
      traceId,
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/
    );
  });

  it('keeps a valid incoming trace id', () => {
    assert.equal(normalizeTraceId('trace-12345678'), 'trace-12345678');
  });

  it('replaces an invalid incoming trace id', () => {
    const traceId = normalizeTraceId('bad id with spaces');
    assert.notEqual(traceId, 'bad id with spaces');
    assert.match(traceId, /^[0-9a-f-]{36}$/);
  });

  it('exposes the header name', () => {
    assert.equal(TRACE_ID_HEADER, 'x-trace-id');
  });
});
