import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { createMetricsRegistry } from './metrics';

describe('metrics registry', () => {
  it('renders counters with labels', () => {
    const registry = createMetricsRegistry();
    const requests = registry.counter(
      'syntaxia_http_requests_total',
      'HTTP requests',
      ['method', 'status']
    );
    requests.inc({ method: 'GET', status: 200 });
    requests.inc({ method: 'GET', status: 200 });
    requests.inc({ method: 'POST', status: 500 });

    const text = registry.render();
    assert.match(text, /# TYPE syntaxia_http_requests_total counter/);
    assert.match(
      text,
      /syntaxia_http_requests_total\{method="GET",status="200"\} 2/
    );
    assert.match(
      text,
      /syntaxia_http_requests_total\{method="POST",status="500"\} 1/
    );
  });

  it('renders histogram buckets, sum and count', () => {
    const registry = createMetricsRegistry();
    const duration = registry.histogram(
      'syntaxia_job_duration_ms',
      'Job duration',
      ['type'],
      [10, 100]
    );
    duration.observe(5, { type: 'execute-code' });
    duration.observe(50, { type: 'execute-code' });
    duration.observe(500, { type: 'execute-code' });

    const text = registry.render();
    assert.match(
      text,
      /syntaxia_job_duration_ms_bucket\{le="10",type="execute-code"\} 1/
    );
    assert.match(
      text,
      /syntaxia_job_duration_ms_bucket\{le="100",type="execute-code"\} 2/
    );
    assert.match(
      text,
      /syntaxia_job_duration_ms_bucket\{le="\+Inf",type="execute-code"\} 3/
    );
    assert.match(
      text,
      /syntaxia_job_duration_ms_sum\{type="execute-code"\} 555/
    );
    assert.match(
      text,
      /syntaxia_job_duration_ms_count\{type="execute-code"\} 3/
    );
  });

  it('renders gauges and supports increments', () => {
    const registry = createMetricsRegistry();
    const queue = registry.gauge('syntaxia_queue_jobs', 'Queue jobs', [
      'state',
    ]);
    queue.set(3, { state: 'waiting' });
    queue.inc({ state: 'waiting' }, 2);

    assert.match(registry.render(), /syntaxia_queue_jobs\{state="waiting"\} 5/);
  });

  it('escapes label values', () => {
    const registry = createMetricsRegistry();
    const counter = registry.counter('syntaxia_test_total', 'Test', ['value']);
    counter.inc({ value: 'a"b\\c' });

    assert.match(
      registry.render(),
      /syntaxia_test_total\{value="a\\"b\\\\c"\} 1/
    );
  });

  it('rejects duplicate metric names', () => {
    const registry = createMetricsRegistry();
    registry.counter('syntaxia_duplicate_total', 'First');
    assert.throws(
      () => registry.counter('syntaxia_duplicate_total', 'Second'),
      /already registered/
    );
  });

  it('resets the registry', () => {
    const registry = createMetricsRegistry();
    registry.counter('syntaxia_reset_total', 'Reset').inc();
    registry.reset();

    assert.equal(registry.render().trim(), '');
  });
});
