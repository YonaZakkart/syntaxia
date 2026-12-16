export const DIFFICULTY_ORDER = [
  'VERY_EASY',
  'EASY',
  'MEDIUM',
  'ADVANCED',
  'HARD',
  'EXPERT',
] as const;

// Active planets in galaxy order (ADR 023). Dormant planets never block.
export const ACTIVE_PLANET_ORDER = ['Python', 'JavaScript', 'TypeScript'];

export interface ProgressChallenge {
  id: string;
  languageName: string;
  difficulty: string;
  order: number;
}

export interface ChallengeProgress {
  completed: boolean;
  unlocked: boolean;
}

function zoneRank(difficulty: string): number {
  const idx = DIFFICULTY_ORDER.indexOf(difficulty as never);
  return idx === -1 ? DIFFICULTY_ORDER.length : idx;
}

/**
 * Derives per-challenge progress from the set of completed challenge ids.
 * A planet is unlocked when it is the first active planet with challenges, or
 * the previous active planet's first zone (VERY_EASY) is fully completed.
 * Inside a planet, a challenge is unlocked when it is first in sequence or
 * its immediate predecessor is completed.
 */
export function computeProgress(
  challenges: ProgressChallenge[],
  completedIds: ReadonlySet<string>
): Map<string, ChallengeProgress> {
  const byLanguage = new Map<string, ProgressChallenge[]>();
  for (const challenge of challenges) {
    const list = byLanguage.get(challenge.languageName) ?? [];
    list.push(challenge);
    byLanguage.set(challenge.languageName, list);
  }
  for (const list of byLanguage.values()) {
    list.sort(
      (a, b) =>
        zoneRank(a.difficulty) - zoneRank(b.difficulty) ||
        a.order - b.order ||
        a.id.localeCompare(b.id)
    );
  }

  const activePresent = ACTIVE_PLANET_ORDER.filter((name) =>
    byLanguage.has(name)
  );

  const planetUnlocked = new Map<string, boolean>();
  activePresent.forEach((name, index) => {
    if (index === 0) {
      planetUnlocked.set(name, true);
      return;
    }
    const previous = byLanguage.get(activePresent[index - 1]) ?? [];
    const previousZone1 = previous.filter((c) => c.difficulty === 'VERY_EASY');
    planetUnlocked.set(
      name,
      previousZone1.length > 0 &&
        previousZone1.every((c) => completedIds.has(c.id))
    );
  });

  const result = new Map<string, ChallengeProgress>();
  for (const [languageName, list] of byLanguage) {
    const unlockedPlanet = planetUnlocked.get(languageName) ?? true;
    list.forEach((challenge, index) => {
      const completed = completedIds.has(challenge.id);
      const predecessor = list[index - 1];
      result.set(challenge.id, {
        completed,
        unlocked:
          unlockedPlanet &&
          (completed ||
            index === 0 ||
            (predecessor ? completedIds.has(predecessor.id) : false)),
      });
    });
  }
  return result;
}

export interface OrderedSubmission {
  challengeId: string;
  status: string;
}

/** Stars from Submit attempts until (and including) the first PASSED. */
export function starsForAttempts(attemptsUntilPass: number): number {
  if (attemptsUntilPass <= 1) return 3;
  if (attemptsUntilPass <= 3) return 2;
  return 1;
}

/**
 * Stars per completed challenge, from submissions in chronological order.
 * Run Code never persists, so it cannot inflate or deflate the count.
 */
export function computeStars(
  submissions: OrderedSubmission[]
): Map<string, number> {
  const attempts = new Map<string, number>();
  const stars = new Map<string, number>();
  for (const submission of submissions) {
    if (stars.has(submission.challengeId)) continue;
    const count = (attempts.get(submission.challengeId) ?? 0) + 1;
    attempts.set(submission.challengeId, count);
    if (submission.status === 'PASSED') {
      stars.set(submission.challengeId, starsForAttempts(count));
    }
  }
  return stars;
}

export const EXP_BY_DIFFICULTY: Record<string, number> = {
  VERY_EASY: 10,
  EASY: 20,
  MEDIUM: 40,
  ADVANCED: 70,
  HARD: 120,
  EXPERT: 200,
};

// Cumulative EXP required to *reach* each level (index = level - 1).
// Beyond level 10 each level costs 900 more EXP. See contenido/gamificacion.md §4.
const LEVEL_THRESHOLDS = [0, 100, 250, 450, 700, 1000, 1400, 1900, 2500, 3200];
const EXP_PER_LEVEL_AFTER_10 = 900;
const LAST_THRESHOLD = LEVEL_THRESHOLDS[LEVEL_THRESHOLDS.length - 1];

export function computeExp(difficulties: Iterable<string>): number {
  let total = 0;
  for (const difficulty of difficulties) {
    total += EXP_BY_DIFFICULTY[difficulty] ?? 0;
  }
  return total;
}

/** EXP for a first pass, with the star bonus: 3★ ×1.5, 2★ ×1.25, 1★ ×1. */
export function expForChallenge(difficulty: string, stars: number): number {
  const base = EXP_BY_DIFFICULTY[difficulty] ?? 0;
  const multiplier = stars >= 3 ? 1.5 : stars === 2 ? 1.25 : 1;
  return Math.round(base * multiplier);
}

export interface LevelStats {
  total: number;
  level: number;
  currentLevelMin: number;
  nextLevelAt: number;
  expIntoLevel: number;
}

export function levelStats(totalExp: number): LevelStats {
  if (totalExp >= LAST_THRESHOLD + EXP_PER_LEVEL_AFTER_10) {
    const extraLevels = Math.floor(
      (totalExp - LAST_THRESHOLD) / EXP_PER_LEVEL_AFTER_10
    );
    const currentLevelMin =
      LAST_THRESHOLD + extraLevels * EXP_PER_LEVEL_AFTER_10;
    return {
      total: totalExp,
      level: LEVEL_THRESHOLDS.length + extraLevels,
      currentLevelMin,
      nextLevelAt: currentLevelMin + EXP_PER_LEVEL_AFTER_10,
      expIntoLevel: totalExp - currentLevelMin,
    };
  }

  let level = 1;
  for (let i = 0; i < LEVEL_THRESHOLDS.length; i++) {
    if (totalExp >= LEVEL_THRESHOLDS[i]) level = i + 1;
  }
  const currentLevelMin = LEVEL_THRESHOLDS[level - 1];
  return {
    total: totalExp,
    level,
    currentLevelMin,
    nextLevelAt:
      level < LEVEL_THRESHOLDS.length
        ? LEVEL_THRESHOLDS[level]
        : LAST_THRESHOLD + EXP_PER_LEVEL_AFTER_10,
    expIntoLevel: totalExp - currentLevelMin,
  };
}
