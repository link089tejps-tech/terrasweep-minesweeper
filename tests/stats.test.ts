import test from 'node:test';
import assert from 'node:assert/strict';
import { getMaxMines, normalizeBoardConfig, resolveBoardConfig } from '../src/engine/difficulties';
import {
  createInitialStats,
  formatDuration,
  getWinRatePercent,
  recordGameResult,
} from '../src/engine/stats';

test('normalizeBoardConfig clamps dimensions and ensures safe mine ceiling', () => {
  const normalized = normalizeBoardConfig({ rows: 2, cols: 50, mines: 999 });
  assert.equal(normalized.rows, 6);
  assert.equal(normalized.cols, 18);
  assert.equal(normalized.mines, getMaxMines(6, 18));
});

test('resolveBoardConfig returns preset values for standard difficulties', () => {
  const expert = resolveBoardConfig('expert', { rows: 10, cols: 10, mines: 15 });
  assert.deepEqual(expert, { rows: 20, cols: 12, mines: 52 });
});

test('recordGameResult tracks best times, streaks, and win rate accurately', () => {
  let stats = createInitialStats();

  const r1 = recordGameResult(stats, 'beginner', true, 48);
  assert.equal(r1.isNewBestTime, true);
  assert.equal(r1.stats.beginner.bestTimeSeconds, 48);
  assert.equal(r1.stats.beginner.currentStreak, 1);
  assert.equal(r1.stats.beginner.bestStreak, 1);
  assert.equal(getWinRatePercent(r1.stats.beginner), 100);

  const r2 = recordGameResult(r1.stats, 'beginner', true, 32);
  assert.equal(r2.isNewBestTime, true);
  assert.equal(r2.stats.beginner.bestTimeSeconds, 32);
  assert.equal(r2.stats.beginner.currentStreak, 2);
  assert.equal(r2.stats.beginner.bestStreak, 2);

  const r3 = recordGameResult(r2.stats, 'beginner', false, 15);
  assert.equal(r3.isNewBestTime, false);
  assert.equal(r3.stats.beginner.bestTimeSeconds, 32);
  assert.equal(r3.stats.beginner.currentStreak, 0);
  assert.equal(r3.stats.beginner.bestStreak, 2);
  assert.equal(r3.stats.beginner.gamesPlayed, 3);
  assert.equal(r3.stats.beginner.gamesWon, 2);
  assert.equal(getWinRatePercent(r3.stats.beginner), 67);
});

test('formatDuration renders mm:ss cleanly', () => {
  assert.equal(formatDuration(null), '--:--');
  assert.equal(formatDuration(0), '00:00');
  assert.equal(formatDuration(65), '01:05');
  assert.equal(formatDuration(605), '10:05');
});
