import type { Context, Next } from 'hono';
import { type JwtPayload, verifyAccessToken } from '../lib/jwt';
import { getLocalUser } from '../lib/localMode';
import type { AppEnv } from '../types';

/**
 * Attaches the user when a valid session (or local mode) is present, but
 * never rejects: guests simply continue without `user`. Used by the public
 * challenge catalog to optionally include per-user progress.
 */
export async function optionalAuthMiddleware(c: Context<AppEnv>, next: Next) {
  const localUser = getLocalUser();
  if (localUser) {
    c.set('user', {
      userId: localUser.id,
      email: localUser.email,
      role: localUser.role,
    });
    return next();
  }

  const authHeader = c.req.header('Authorization');
  if (authHeader?.startsWith('Bearer ')) {
    try {
      c.set('user', verifyAccessToken(authHeader.substring(7)));
    } catch {
      // Invalid/expired token on a public route: treat as guest.
    }
  }
  return next();
}

export async function authMiddleware(c: Context<AppEnv>, next: Next) {
  const localUser = getLocalUser();

  // Local single-user mode: the fixed user is always the caller.
  if (localUser) {
    c.set('user', {
      userId: localUser.id,
      email: localUser.email,
      role: localUser.role,
    });
    return next();
  }

  const authHeader = c.req.header('Authorization');

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return c.json(
      {
        success: false,
        error: 'Unauthorized: No token provided',
        code: 'NO_TOKEN',
      },
      401
    );
  }

  const token = authHeader.substring(7); // Remove 'Bearer '

  let payload: JwtPayload;
  try {
    payload = verifyAccessToken(token);
  } catch (error) {
    // Check if it's a token expiration error
    if (error instanceof Error && error.name === 'TokenExpiredError') {
      return c.json(
        {
          success: false,
          error: 'Access token expired',
          code: 'TOKEN_EXPIRED',
        },
        401
      );
    }
    return c.json(
      {
        success: false,
        error: 'Unauthorized: Invalid token',
        code: 'INVALID_TOKEN',
      },
      401
    );
  }

  c.set('user', payload);
  // Let downstream errors reach app.onError instead of masking them as 401.
  await next();
}
