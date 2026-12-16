import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  type ProgressChallenge,
  computeExp,
  computeProgress,
  computeStars,
  expForChallenge,
  levelStats,
  starsForAttempts,
} from './progress';

describe('computeExp', () => {
  it('sums EXP by difficulty and ignores unknown codes', () => {
    assert.equal(computeExp(['VERY_EASY', 'EASY', 'EXPERT', 'NOPE']), 230);
  });
});

const py = (
  id: string,
  difficulty: string,
  order: number
): ProgressChallenge => ({
  id,
  languageName: 'Python',
  difficulty,
  order,
});
const js = (
  id: string,
  difficulty: string,
  order: number
): ProgressChallenge => ({
  ...py(id, difficulty, order),
  languageName: 'JavaScript',
});

describe('stars', () => {
  it('maps attempts until first pass to 3/2/1 stars', () => {
    assert.equal(starsForAttempts(1), 3);
    assert.equal(starsForAttempts(2), 2);
    assert.equal(starsForAttempts(3), 2);
    assert.equal(starsForAttempts(4), 1);
  });

  it('derives stars chronologically and ignores later submissions', () => {
    const stars = computeStars([
      { challengeId: 'a', status: 'WRONG_ANSWER' },
      { challengeId: 'a', status: 'PASSED' },
      { challengeId: 'a', status: 'PASSED' },
      { challengeId: 'b', status: 'PASSED' },
      { challengeId: 'c', status: 'WRONG_ANSWER' },
    ]);
    assert.equal(stars.get('a'), 2);
    assert.equal(stars.get('b'), 3);
    assert.equal(stars.get('c'), undefined);
  });

  it('applies the EXP multiplier with rounding', () => {
    assert.equal(expForChallenge('EASY', 3), 30);
    assert.equal(expForChallenge('EASY', 2), 25);
    assert.equal(expForChallenge('ADVANCED', 2), 88);
    assert.equal(expForChallenge('EXPERT', 1), 200);
  });
});

describe('computeProgress', () => {
  const challenges = [
    py('py-1', 'VERY_EASY', 1),
    py('py-2', 'EASY', 1),
    js('js-1', 'VERY_EASY', 1),
    js('js-2', 'EASY', 1),
  ];

  it('unlocks only the first challenge of the first planet at the start', () => {
    const progress = computeProgress(challenges, new Set());
    assert.equal(progress.get('py-1')?.unlocked, true);
    assert.equal(progress.get('py-2')?.unlocked, false);
    assert.equal(progress.get('js-1')?.unlocked, false);
  });

  it('completing zone 1 opens zone 2 and the next planet', () => {
    const progress = computeProgress(challenges, new Set(['py-1']));
    assert.equal(progress.get('py-1')?.completed, true);
    assert.equal(progress.get('py-2')?.unlocked, true);
    assert.equal(progress.get('js-1')?.unlocked, true);
    assert.equal(progress.get('js-2')?.unlocked, false);
  });

  it('a completed challenge stays unlocked even if judged later', () => {
    const progress = computeProgress(challenges, new Set(['py-2']));
    assert.equal(progress.get('py-2')?.unlocked, true);
  });
});

describe('levelStats', () => {
  it('maps totals to levels at the documented thresholds', () => {
    assert.equal(levelStats(0).level, 1);
    assert.equal(levelStats(99).level, 1);
    assert.equal(levelStats(100).level, 2);
    assert.equal(levelStats(460).level, 4);
    assert.equal(levelStats(460).nextLevelAt, 700);
    assert.equal(levelStats(3200).level, 10);
    assert.equal(levelStats(4100).level, 11);
    assert.equal(levelStats(4100).currentLevelMin, 4100);
  });
});
