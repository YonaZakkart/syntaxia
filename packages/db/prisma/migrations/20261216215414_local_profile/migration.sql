-- AlterTable
ALTER TABLE "User" ADD COLUMN     "avatarUrl" TEXT,
ADD COLUMN     "locale" TEXT,
ADD COLUMN     "onboardingCompletedAt" TIMESTAMP(3);

-- CreateTable
CREATE TABLE "UserLanguageSkill" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "languageId" TEXT NOT NULL,
    "level" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "UserLanguageSkill_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "UserLanguageSkill_userId_idx" ON "UserLanguageSkill"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "UserLanguageSkill_userId_languageId_key" ON "UserLanguageSkill"("userId", "languageId");

-- AddForeignKey
ALTER TABLE "UserLanguageSkill" ADD CONSTRAINT "UserLanguageSkill_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UserLanguageSkill" ADD CONSTRAINT "UserLanguageSkill_languageId_fkey" FOREIGN KEY ("languageId") REFERENCES "Language"("id") ON DELETE CASCADE ON UPDATE CASCADE;
