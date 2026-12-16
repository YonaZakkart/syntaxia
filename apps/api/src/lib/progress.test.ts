import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { computeExp, levelStats } from './progress';

describe('computeExp', () => {
  it('sums EXP by difficulty and ignores unknown codes', () => {
    assert.equal(computeExp(['VERY_EASY', 'EASY', 'EXPERT', 'NOPE']), 230);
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
