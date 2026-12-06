import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { isMetricsAuthorized } from './metrics-auth';

describe('isMetricsAuthorized', () => {
  it('stays open when no token is configured', () => {
    assert.equal(isMetricsAuthorized(undefined, undefined), true);
    assert.equal(isMetricsAuthorized('Bearer anything', undefined), true);
  });

  it('requires a bearer token when one is configured', () => {
    assert.equal(isMetricsAuthorized(undefined, 'secret'), false);
    assert.equal(isMetricsAuthorized('Basic secret', 'secret'), false);
    assert.equal(isMetricsAuthorized('Bearer wrong', 'secret'), false);
  });

  it('accepts the configured token', () => {
    assert.equal(isMetricsAuthorized('Bearer secret', 'secret'), true);
  });
});
