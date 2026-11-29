import { type Prisma, PrismaClient } from '@prisma/client';

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const prisma = globalForPrisma.prisma ?? new PrismaClient();

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma;
}

/**
 * Only expired rows are removed. Revoked-but-unexpired rows are kept so a
 * replayed old token can still be detected.
 */
export function expiredRefreshTokenFilter(
  now: Date = new Date()
): Prisma.RefreshTokenWhereInput {
  return { expiresAt: { lt: now } };
}

export async function cleanupExpiredRefreshTokens(
  now: Date = new Date()
): Promise<number> {
  const result = await prisma.refreshToken.deleteMany({
    where: expiredRefreshTokenFilter(now),
  });

  return result.count;
}

export * from '@prisma/client';
