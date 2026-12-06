import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { loadEnvFile } from 'node:process';
import { type TestContext, describe, it } from 'node:test';

function loadLocalEnv(): void {
  if (process.env.DATABASE_URL) return;

  for (const file of [
    resolve(process.cwd(), '.env'),
    resolve(process.cwd(), '../../.env'),
  ]) {
    if (existsSync(file)) {
      loadEnvFile(file);
      return;
    }
  }
}

describe('refresh token storage', () => {
  it('looks up each token by its own row and detects replay', async (t: TestContext) => {
    loadLocalEnv();

    if (!process.env.DATABASE_URL) {
      t.skip('DATABASE_URL is not configured');
      return;
    }

    const { prisma } = await import('@syntaxia/db');

    try {
      await prisma.$queryRaw`SELECT 1`;
    } catch {
      t.skip('PostgreSQL is not available');
      return;
    }

    const email = `refresh-test-${randomUUID()}@syntaxia.local`;
    const user = await prisma.user.create({
      data: { email, password: 'not-used' },
    });

    try {
      const {
        createRefreshToken,
        detectReusedRefreshToken,
        revokeAllUserRefreshTokens,
        validateRefreshToken,
      } = await import('./refreshToken');

      const first = await createRefreshToken(user.id);
      const second = await createRefreshToken(user.id);

      const validatedFirst = await validateRefreshToken(first.refreshToken);
      const validatedSecond = await validateRefreshToken(second.refreshToken);

      assert.ok(validatedFirst);
      assert.ok(validatedSecond);
      assert.notEqual(validatedFirst.recordId, validatedSecond.recordId);

      // Revoke only the first token.
      await prisma.refreshToken.update({
        where: { id: validatedFirst.recordId },
        data: { revokedAt: new Date() },
      });

      assert.equal(await detectReusedRefreshToken(first.refreshToken), true);
      assert.equal(await validateRefreshToken(first.refreshToken), null);

      // The second token must stay valid: the old bcrypt scan matched the
      // wrong row because all tokens share their first 72 bytes.
      assert.ok(await validateRefreshToken(second.refreshToken));

      await revokeAllUserRefreshTokens(user.id);
      assert.equal(await validateRefreshToken(second.refreshToken), null);
    } finally {
      await prisma.user
        .delete({ where: { id: user.id } })
        .catch(() => undefined);
      await prisma.$disconnect();
    }
  });
});
