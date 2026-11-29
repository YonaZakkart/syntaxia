import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  DEFAULT_REFRESH_TOKEN_CLEANUP_INTERVAL_MS,
  resolveRefreshTokenCleanupIntervalMs,
  runRefreshTokenCleanup,
} from './refresh-token-cleanup';

describe('refresh token cleanup', () => {
  it('defaults to 24 hours for invalid or too-small intervals', () => {
    for (const raw of ['', 'invalid', '1000', '-5']) {
      assert.equal(
        resolveRefreshTokenCleanupIntervalMs(raw),
        DEFAULT_REFRESH_TOKEN_CLEANUP_INTERVAL_MS
      );
    }
  });

  it('accepts a valid interval', () => {
    assert.equal(resolveRefreshTokenCleanupIntervalMs('60000'), 60_000);
    assert.equal(
      resolveRefreshTokenCleanupIntervalMs('86400000'),
      DEFAULT_REFRESH_TOKEN_CLEANUP_INTERVAL_MS
    );
  });

  it('runs the cleanup and returns the removed count', async () => {
    let calls = 0;
    const removed = await runRefreshTokenCleanup(async () => {
      calls += 1;
      return 3;
    });

    assert.equal(calls, 1);
    assert.equal(removed, 3);
  });
});
