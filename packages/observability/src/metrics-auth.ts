import { timingSafeEqual } from 'node:crypto';

/**
 * Guard for metrics endpoints.
 *
 * When `expectedToken` is not configured the endpoint stays open (local
 * development). Production deployments must set `METRICS_TOKEN` so only the
 * scraper can read process metrics.
 */
export function isMetricsAuthorized(
  authorization: string | null | undefined,
  expectedToken: string | undefined
): boolean {
  if (!expectedToken) return true;
  if (!authorization?.startsWith('Bearer ')) return false;

  const provided = Buffer.from(authorization.slice('Bearer '.length));
  const expected = Buffer.from(expectedToken);

  if (provided.length !== expected.length) return false;

  return timingSafeEqual(provided, expected);
}
