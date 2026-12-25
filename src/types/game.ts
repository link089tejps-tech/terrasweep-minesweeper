export type DifficultyId = 'beginner' | 'intermediate' | 'expert' | 'custom';

export type ThemeId = 'emerald' | 'neon' | 'magma';

export type GameStatus = 'idle' | 'playing' | 'won' | 'lost';

export type InteractionMode = 'dig' | 'flag';

export interface BoardConfig {
  rows: number;
  cols: number;
  mines: number;
}

export interface DifficultyPreset extends BoardConfig {
  id: Exclude<DifficultyId, 'custom'>;
  label: string;
  subtitle: string;
  badgeColor: string;
}

export interface Cell {
  row: number;
  col: number;
  isMine: boolean;
  isRevealed: boolean;
  isFlagged: boolean;
  adjacentMines: number;
  /** Distance from the originating cell during a flood-fill reveal, used for ripple animations. */
  revealWaveDepth: number;
  /** True on the specific mine tile the player detonated. */
  isExploded: boolean;
  /** True when the game ends and a flag was placed on a safe tile. */
  isWrongFlag: boolean;
}

export interface BoardState {
  config: BoardConfig;
  difficulty: DifficultyId;
  cells: Cell[][];
  status: GameStatus;
  minesPlaced: boolean;
  revealedSafeCount: number;
  totalSafeCount: number;
  flagCount: number;
  /** Sequence counter incremented on every reveal action so ripple animations only trigger on fresh reveals. */
  moveCount: number;
  /** Last coordinates revealed in the most recent action (for particle bursts & animations). */
  lastRevealedCoords: Array<{ row: number; col: number; depth: number }>;
  /** Highlighted cell coordinate suggested by the hint system. */
  hintCoord: { row: number; col: number } | null;
  hintsUsed: number;
}

export interface DifficultyStats {
  gamesPlayed: number;
  gamesWon: number;
  bestTimeSeconds: number | null;
  currentStreak: number;
  bestStreak: number;
}

export type GameStatsMap = Record<DifficultyId, DifficultyStats>;

export interface AppSettings {
  theme: ThemeId;
  difficulty: DifficultyId;
  customConfig: BoardConfig;
  hapticsEnabled: boolean;
  longPressToFlag: boolean;
  chordEnabled: boolean;
  tileZoom: number;
}
