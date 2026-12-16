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
