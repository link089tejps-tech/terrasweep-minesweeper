import type { BoardConfig, DifficultyId, DifficultyPreset } from '../types/game';

export const DIFFICULTY_PRESETS: Record<Exclude<DifficultyId, 'custom'>, DifficultyPreset> = {
  beginner: {
    id: 'beginner',
    label: '初級',
    subtitle: '9 × 9・地雷 10',
    rows: 9,
    cols: 9,
    mines: 10,
    badgeColor: '#22c55e',
  },
  intermediate: {
    id: 'intermediate',
    label: '中級',
    subtitle: '14 × 10・地雷 25',
    rows: 14,
    cols: 10,
    mines: 25,
    badgeColor: '#f59e0b',
  },
  expert: {
    id: 'expert',
    label: '上級',
    subtitle: '20 × 12・地雷 52',
    rows: 20,
    cols: 12,
    mines: 52,
    badgeColor: '#ef4444',
  },
};

export const DIFFICULTY_LIST: DifficultyPreset[] = [
  DIFFICULTY_PRESETS.beginner,
  DIFFICULTY_PRESETS.intermediate,
  DIFFICULTY_PRESETS.expert,
];

export const CUSTOM_LIMITS = {
  minRows: 6,
  maxRows: 24,
  minCols: 6,
  maxCols: 18,
  minMines: 5,
} as const;

/**
 * Computes the maximum allowed mines while always leaving at least a 3x3 safe zone
 * around the player's first tap (or at least 1 safe cell for tiny boards).
 */
export function getMaxMines(rows: number, cols: number): number {
  const totalCells = rows * cols;
  const safeReserve = Math.min(9, Math.max(1, totalCells - 1));
  return Math.max(CUSTOM_LIMITS.minMines, totalCells - safeReserve);
}

/**
 * Clamps and normalizes a custom board configuration so it is always valid and playable.
 */
export function normalizeBoardConfig(config: BoardConfig): BoardConfig {
  const rows = Math.min(
    CUSTOM_LIMITS.maxRows,
    Math.max(CUSTOM_LIMITS.minRows, Math.round(config.rows))
  );
  const cols = Math.min(
    CUSTOM_LIMITS.maxCols,
    Math.max(CUSTOM_LIMITS.minCols, Math.round(config.cols))
  );
  const maxMines = getMaxMines(rows, cols);
  const mines = Math.min(maxMines, Math.max(CUSTOM_LIMITS.minMines, Math.round(config.mines)));
  return { rows, cols, mines };
}

export function resolveBoardConfig(
  difficulty: DifficultyId,
  customConfig: BoardConfig
): BoardConfig {
  if (difficulty === 'custom') {
    return normalizeBoardConfig(customConfig);
  }
  const preset = DIFFICULTY_PRESETS[difficulty];
  return {
    rows: preset.rows,
    cols: preset.cols,
    mines: preset.mines,
  };
}
