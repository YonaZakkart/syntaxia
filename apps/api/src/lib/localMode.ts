export interface LocalUser {
  id: string;
  email: string;
  name: string | null;
  role: string;
}

let cachedLocalUser: LocalUser | null = null;

/**
 * Local single-user mode.
 *
 * Enabled with `SINGLE_USER_MODE=true` (or `1`). It is meant for local use
 * only: the API attaches a fixed user without requiring tokens and binds to
 * loopback by default. It must never be enabled in production.
 */
export function isSingleUserMode(): boolean {
  const value = process.env.SINGLE_USER_MODE;
  return value === 'true' || value === '1';
}

export function assertLocalModeAllowed(): void {
  if (isSingleUserMode() && process.env.NODE_ENV === 'production') {
    throw new Error(
      'SINGLE_USER_MODE cannot be enabled when NODE_ENV=production'
    );
  }
}

export function isRateLimitingDisabled(): boolean {
  return process.env.RATE_LIMIT_DISABLED === '1' || isSingleUserMode();
}

export function setLocalUser(user: LocalUser | null): void {
  cachedLocalUser = user;
}

export function getLocalUser(): LocalUser | null {
  return cachedLocalUser;
}
