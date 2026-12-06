import { createHash } from 'node:crypto';

/**
 * Refresh tokens are high-entropy signed JWTs, so a deterministic SHA-256 hash
 * is enough and allows an indexed lookup.
 *
 * bcrypt cannot be used for them: it only reads the first 72 bytes, which are
 * identical for every token of the same user, so all their tokens would compare
 * as equal and replay detection would break.
 */
export function hashRefreshToken(token: string): string {
  return createHash('sha256').update(token).digest('hex');
}
