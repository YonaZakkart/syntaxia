-- AlterTable
ALTER TABLE "Challenge" ADD COLUMN     "order" INTEGER NOT NULL DEFAULT 1;

-- Backfill: sequential order within (languageId, difficulty) by creation time.
UPDATE "Challenge" AS c
SET "order" = sub.rn
FROM (
  SELECT
    id,
    ROW_NUMBER() OVER (
      PARTITION BY "languageId", difficulty
      ORDER BY "createdAt" ASC, id ASC
    ) AS rn
  FROM "Challenge"
) AS sub
WHERE c.id = sub.id;
