import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { hashRefreshToken } from './refresh-token-hash';

describe('hashRefreshToken', () => {
  it('is deterministic', () => {
    const token = 'header.payload.signature';

    assert.equal(hashRefreshToken(token), hashRefreshToken(token));
    assert.equal(hashRefreshToken(token).length, 64);
  });

  it('distinguishes tokens that share the bcrypt 72-byte prefix', () => {
    // Refresh JWTs of the same user share their first 72 bytes; bcrypt would
    // treat them as the same value and break replay detection.
    const prefix = 'a'.repeat(72);

    assert.notEqual(
      hashRefreshToken(`${prefix}-token-one`),
      hashRefreshToken(`${prefix}-token-two`)
    );
  });
});
