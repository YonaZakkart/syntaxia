-- CreateIndex
CREATE INDEX "Submission_userId_createdAt_idx" ON "Submission"("userId", "createdAt");

-- CreateIndex
CREATE INDEX "Submission_userId_status_createdAt_idx" ON "Submission"("userId", "status", "createdAt");

-- CreateIndex
CREATE INDEX "Submission_userId_challengeId_createdAt_idx" ON "Submission"("userId", "challengeId", "createdAt");

-- CreateIndex
CREATE INDEX "TestCase_challengeId_idx" ON "TestCase"("challengeId");
