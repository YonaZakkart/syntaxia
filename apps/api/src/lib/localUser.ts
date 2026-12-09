import { randomUUID } from 'node:crypto';
import { Prisma, prisma } from '@syntaxia/db';
import {
  type LocalUser,
  assertLocalModeAllowed,
  isSingleUserMode,
  setLocalUser,
} from './localMode';
import { hashPassword } from './password';

function resolveEmail(): string {
  return (process.env.SINGLE_USER_EMAIL ?? 'local@syntaxia.local')
    .trim()
    .toLowerCase();
}

function resolveName(): string {
  return (process.env.SINGLE_USER_NAME ?? 'Local User').trim();
}

/**
 * Ensure the fixed local user exists and cache it for `authMiddleware`.
 *
 * The password is a random value hashed with bcrypt: the local user is not
 * meant to sign in with credentials.
 */
export async function ensureLocalUser(): Promise<LocalUser | null> {
  if (!isSingleUserMode()) return null;
  assertLocalModeAllowed();

  const email = resolveEmail();
  const select = { id: true, email: true, name: true, role: true } as const;

  const existing = await prisma.user.findUnique({ where: { email }, select });
  if (existing) {
    setLocalUser(existing);
    return existing;
  }

  try {
    const created = await prisma.user.create({
      data: {
        email,
        name: resolveName(),
        password: await hashPassword(randomUUID()),
        role: 'USER',
      },
      select,
    });
    setLocalUser(created);
    return created;
  } catch (error) {
    // Another process may have created it between the lookup and the insert.
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === 'P2002'
    ) {
      const raced = await prisma.user.findUnique({ where: { email }, select });
      setLocalUser(raced);
      return raced;
    }
    throw error;
  }
}
