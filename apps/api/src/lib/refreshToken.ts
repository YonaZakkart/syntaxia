import { prisma } from '@syntaxia/db';
import {
  type RefreshTokenPayload,
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
} from './jwt';
import { hashRefreshToken } from './refresh-token-hash';

const REFRESH_TOKEN_EXPIRES_DAYS = 7;

export interface RefreshTokenResult {
  refreshToken: string;
  expiresAt: Date;
}

export interface ValidatedRefreshToken {
  userId: string;
  tokenId: string;
  /** Primary key of the RefreshToken row, used to revoke deterministically. */
  recordId: string;
}

/**
 * Refresh tokens are high-entropy signed JWTs, so a deterministic SHA-256 hash
 * is enough and allows an indexed lookup. See `refresh-token-hash.ts`.
 */
export { hashRefreshToken } from './refresh-token-hash';

export async function createRefreshToken(
  userId: string
): Promise<RefreshTokenResult> {
  const tokenId = crypto.randomUUID();
  const refreshToken = signRefreshToken(
    { userId, email: '', role: '' },
    tokenId
  );

  const tokenHash = hashRefreshToken(refreshToken);
  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + REFRESH_TOKEN_EXPIRES_DAYS);

  await prisma.refreshToken.create({
    data: {
      tokenHash,
      userId,
      expiresAt,
    },
  });

  return { refreshToken, expiresAt };
}

export async function validateRefreshToken(
  refreshToken: string
): Promise<ValidatedRefreshToken | null> {
  let decoded: RefreshTokenPayload;
  try {
    decoded = verifyRefreshToken(refreshToken);
  } catch {
    return null;
  }

  const stored = await prisma.refreshToken.findUnique({
    where: { tokenHash: hashRefreshToken(refreshToken) },
  });

  if (
    !stored ||
    stored.userId !== decoded.userId ||
    stored.revokedAt !== null ||
    stored.expiresAt <= new Date()
  ) {
    return null;
  }

  return {
    userId: stored.userId,
    tokenId: decoded.tokenId,
    recordId: stored.id,
  };
}

/**
 * Rotate a refresh token: revoke the stored row and issue a new pair.
 *
 * Revocation is keyed by the row id and guarded by `revokedAt: null`, so only
 * one concurrent rotation can win.
 */
export async function rotateRefreshToken(oldRefreshToken: string): Promise<{
  accessToken: string;
  refreshToken: string;
  expiresAt: Date;
} | null> {
  const validated = await validateRefreshToken(oldRefreshToken);

  if (!validated) {
    return null;
  }

  const revoked = await prisma.refreshToken.updateMany({
    where: { id: validated.recordId, revokedAt: null },
    data: { revokedAt: new Date() },
  });

  if (revoked.count === 0) {
    return null;
  }

  const user = await prisma.user.findUnique({
    where: { id: validated.userId },
    select: { id: true, email: true, role: true },
  });

  if (!user) {
    return null;
  }

  const newRefreshTokenResult = await createRefreshToken(user.id);
  const newAccessToken = signAccessToken({
    userId: user.id,
    email: user.email,
    role: user.role,
  });

  return {
    accessToken: newAccessToken,
    refreshToken: newRefreshTokenResult.refreshToken,
    expiresAt: newRefreshTokenResult.expiresAt,
  };
}

/**
 * Detect replay of an already-rotated refresh token.
 *
 * Invalid/expired JWTs are not treated as reuse (the caller returns 401).
 */
export async function detectReusedRefreshToken(
  refreshToken: string
): Promise<boolean> {
  let decoded: RefreshTokenPayload;
  try {
    decoded = verifyRefreshToken(refreshToken);
  } catch {
    return false;
  }

  const stored = await prisma.refreshToken.findUnique({
    where: { tokenHash: hashRefreshToken(refreshToken) },
  });

  if (!stored || stored.userId !== decoded.userId) {
    return false;
  }

  return stored.revokedAt !== null;
}

export async function revokeAllUserRefreshTokens(
  userId: string
): Promise<void> {
  await prisma.refreshToken.updateMany({
    where: { userId, revokedAt: null },
    data: { revokedAt: new Date() },
  });
}

export { cleanupExpiredRefreshTokens as cleanupRefreshTokens } from '@syntaxia/db';
