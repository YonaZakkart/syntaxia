import { cleanupExpiredRefreshTokens } from '@syntaxia/db';
import { logger } from './observability';

export const REFRESH_TOKEN_CLEANUP_JOB = 'cleanup-refresh-tokens';
export const REFRESH_TOKEN_CLEANUP_SCHEDULER_ID = 'refresh-token-cleanup';
export const DEFAULT_REFRESH_TOKEN_CLEANUP_INTERVAL_MS = 24 * 60 * 60 * 1000;
const MIN_REFRESH_TOKEN_CLEANUP_INTERVAL_MS = 60_000;

export function resolveRefreshTokenCleanupIntervalMs(
  raw = process.env.REFRESH_TOKEN_CLEANUP_INTERVAL_MS
): number {
  const parsed = Number(raw);

  return Number.isFinite(parsed) &&
    parsed >= MIN_REFRESH_TOKEN_CLEANUP_INTERVAL_MS
    ? parsed
    : DEFAULT_REFRESH_TOKEN_CLEANUP_INTERVAL_MS;
}

export async function runRefreshTokenCleanup(
  cleanup: () => Promise<number> = cleanupExpiredRefreshTokens
): Promise<number> {
  const deleted = await cleanup();
  logger.info('refresh_token_cleanup', { deleted });
  return deleted;
}
