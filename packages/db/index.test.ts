import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { expiredRefreshTokenFilter } from './index';

describe('expiredRefreshTokenFilter', () => {
  it('only targets tokens expired before the cutoff', () => {
    const now = new Date('2026-11-27T12:00:00.000Z');

    assert.deepEqual(expiredRefreshTokenFilter(now), {
      expiresAt: { lt: now },
    });
  });

  it('does not filter by revocation', () => {
    const filter = expiredRefreshTokenFilter(
      new Date('2026-11-27T12:00:00.000Z')
    );

    assert.equal('revokedAt' in filter, false);
  });
});
