import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  assertLocalModeAllowed,
  isRateLimitingDisabled,
  isSingleUserMode,
} from './localMode';

function withEnv(
  values: Record<string, string | undefined>,
  run: () => void
): void {
  const original: Record<string, string | undefined> = {};
  for (const [key, value] of Object.entries(values)) {
    original[key] = process.env[key];
    if (value === undefined) Reflect.deleteProperty(process.env, key);
    else process.env[key] = value;
  }

  try {
    run();
  } finally {
    for (const [key, value] of Object.entries(original)) {
      if (value === undefined) Reflect.deleteProperty(process.env, key);
      else process.env[key] = value;
    }
  }
}

describe('local single-user mode', () => {
  it('is enabled with true or 1', () => {
    withEnv({ SINGLE_USER_MODE: 'true' }, () => {
      assert.equal(isSingleUserMode(), true);
    });
    withEnv({ SINGLE_USER_MODE: '1' }, () => {
      assert.equal(isSingleUserMode(), true);
    });
  });

  it('is disabled for other values', () => {
    withEnv({ SINGLE_USER_MODE: 'false' }, () => {
      assert.equal(isSingleUserMode(), false);
    });
    withEnv({ SINGLE_USER_MODE: undefined }, () => {
      assert.equal(isSingleUserMode(), false);
    });
  });

  it('refuses to run in production', () => {
    withEnv({ SINGLE_USER_MODE: 'true', NODE_ENV: 'production' }, () => {
      assert.throws(() => assertLocalModeAllowed(), /production/);
    });
  });

  it('allows local mode outside production', () => {
    withEnv({ SINGLE_USER_MODE: 'true', NODE_ENV: 'development' }, () => {
      assert.doesNotThrow(() => assertLocalModeAllowed());
    });
  });

  it('disables rate limiting in local mode or with the flag', () => {
    withEnv(
      { SINGLE_USER_MODE: 'true', RATE_LIMIT_DISABLED: undefined },
      () => {
        assert.equal(isRateLimitingDisabled(), true);
      }
    );
    withEnv({ SINGLE_USER_MODE: 'false', RATE_LIMIT_DISABLED: '1' }, () => {
      assert.equal(isRateLimitingDisabled(), true);
    });
    withEnv(
      { SINGLE_USER_MODE: 'false', RATE_LIMIT_DISABLED: undefined },
      () => {
        assert.equal(isRateLimitingDisabled(), false);
      }
    );
  });
});
