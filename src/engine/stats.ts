import type { DifficultyId, DifficultyStats, GameStatsMap } from '../types/game';

export function createEmptyDifficultyStats(): DifficultyStats {
  return {
    gamesPlayed: 0,
    gamesWon: 0,
    bestTimeSeconds: null,
    currentStreak: 0,
    bestStreak: 0,
  };
}

export function createInitialStats(): GameStatsMap {
  return {
    beginner: createEmptyDifficultyStats(),
    intermediate: createEmptyDifficultyStats(),
    expert: createEmptyDifficultyStats(),
    custom: createEmptyDifficultyStats(),
  };
}

export interface RecordGameResultOutput {
  stats: GameStatsMap;
  isNewBestTime: boolean;
}

export function recordGameResult(
  stats: GameStatsMap,
  difficulty: DifficultyId,
  won: boolean,
  elapsedSeconds: number
): RecordGameResultOutput {
  const prev = stats[difficulty];
  const safeSeconds = Math.max(1, Math.floor(elapsedSeconds));
  let isNewBestTime = false;

  let nextBestTime = prev.bestTimeSeconds;
  if (won && (prev.bestTimeSeconds === null || safeSeconds < prev.bestTimeSeconds)) {
    nextBestTime = safeSeconds;
    isNewBestTime = true;
  }

  const nextStreak = won ? prev.currentStreak + 1 : 0;
  const nextBestStreak = Math.max(prev.bestStreak, nextStreak);

  return {
    isNewBestTime,
    stats: {
      ...stats,
      [difficulty]: {
        gamesPlayed: prev.gamesPlayed + 1,
        gamesWon: prev.gamesWon + (won ? 1 : 0),
        bestTimeSeconds: nextBestTime,
        currentStreak: nextStreak,
        bestStreak: nextBestStreak,
      },
    },
  };
}

export function getWinRatePercent(stat: DifficultyStats): number {
  if (stat.gamesPlayed <= 0) {
    return 0;
  }
  return Math.round((stat.gamesWon / stat.gamesPlayed) * 100);
}

export function formatDuration(seconds: number | null): string {
  if (seconds === null || !Number.isFinite(seconds) || seconds < 0) {
    return '--:--';
  }
  const clamped = Math.min(5999, Math.floor(seconds));
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}
