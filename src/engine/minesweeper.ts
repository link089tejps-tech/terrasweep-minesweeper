import type { BoardConfig, BoardState, Cell, DifficultyId } from '../types/game';
import { normalizeBoardConfig } from './difficulties';

export type RandomFn = () => number;

const NEIGHBOR_OFFSETS: ReadonlyArray<readonly [number, number]> = [
  [-1, -1],
  [-1, 0],
  [-1, 1],
  [0, -1],
  [0, 1],
  [1, -1],
  [1, 0],
  [1, 1],
];

export function inBounds(rows: number, cols: number, row: number, col: number): boolean {
  return row >= 0 && row < rows && col >= 0 && col < cols;
}

export function getNeighbors(
  rows: number,
  cols: number,
  row: number,
  col: number
): Array<{ row: number; col: number }> {
  const result: Array<{ row: number; col: number }> = [];
  for (const [dr, dc] of NEIGHBOR_OFFSETS) {
    const nr = row + dr;
    const nc = col + dc;
    if (inBounds(rows, cols, nr, nc)) {
      result.push({ row: nr, col: nc });
    }
  }
  return result;
}

function cloneCells(cells: Cell[][]): Cell[][] {
  return cells.map((row) => row.map((cell) => ({ ...cell })));
}

/**
 * Creates a clean unrevealed Minesweeper board. Mines are placed lazily on the
 * player's first tap so the opening area is guaranteed safe.
 */
export function createBoard(
  rawConfig: BoardConfig,
  difficulty: DifficultyId = 'beginner'
): BoardState {
  const config = normalizeBoardConfig(rawConfig);
  const cells: Cell[][] = [];
  for (let row = 0; row < config.rows; row++) {
    const line: Cell[] = [];
    for (let col = 0; col < config.cols; col++) {
      line.push({
        row,
        col,
        isMine: false,
        isRevealed: false,
        isFlagged: false,
        adjacentMines: 0,
        revealWaveDepth: 0,
        isExploded: false,
        isWrongFlag: false,
      });
    }
    cells.push(line);
  }

  return {
    config,
    difficulty,
    cells,
    status: 'idle',
    minesPlaced: false,
    revealedSafeCount: 0,
    totalSafeCount: config.rows * config.cols - config.mines,
    flagCount: 0,
    moveCount: 0,
    lastRevealedCoords: [],
    hintCoord: null,
    hintsUsed: 0,
  };
}

/**
 * Places mines randomly while keeping a 3x3 safe zone around (safeRow, safeCol)
 * whenever the board has enough cells outside that zone.
 */
export function placeMines(
  cells: Cell[][],
  config: BoardConfig,
  safeRow: number,
  safeCol: number,
  rng: RandomFn = Math.random
): Cell[][] {
  const next = cloneCells(cells);
  const { rows, cols, mines } = config;

  const isInSafeZone = (r: number, c: number) =>
    Math.abs(r - safeRow) <= 1 && Math.abs(c - safeCol) <= 1;

  const candidates: Array<{ row: number; col: number }> = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (!isInSafeZone(r, c)) {
        candidates.push({ row: r, col: c });
      }
    }
  }

  // Fallback for very dense custom boards: only guarantee the exact first cell is safe.
  if (candidates.length < mines) {
    candidates.length = 0;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if (r !== safeRow || c !== safeCol) {
          candidates.push({ row: r, col: c });
        }
      }
    }
  }

  // Fisher-Yates shuffle for uniform mine distribution
  for (let i = candidates.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = candidates[i]!;
    candidates[i] = candidates[j]!;
    candidates[j] = tmp;
  }

  const chosen = candidates.slice(0, mines);
  for (const { row, col } of chosen) {
    next[row]![col]!.isMine = true;
  }

  // Compute adjacent mine counts
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const cell = next[r]![c]!;
      if (cell.isMine) {
        cell.adjacentMines = 0;
        continue;
      }
      let count = 0;
      for (const n of getNeighbors(rows, cols, r, c)) {
        if (next[n.row]![n.col]!.isMine) {
          count++;
        }
      }
      cell.adjacentMines = count;
    }
  }

  return next;
}

function finalizeLoss(
  cells: Cell[][],
  detonatedCoords: Array<{ row: number; col: number }>
): void {
  const explodedSet = new Set(detonatedCoords.map((p) => `${p.row},${p.col}`));
  for (const row of cells) {
    for (const cell of row) {
      const key = `${cell.row},${cell.col}`;
      if (explodedSet.has(key)) {
        cell.isExploded = true;
        cell.isRevealed = true;
      } else if (cell.isMine && !cell.isFlagged) {
        cell.isRevealed = true;
      } else if (!cell.isMine && cell.isFlagged) {
        cell.isWrongFlag = true;
      }
    }
  }
}

function finalizeWin(cells: Cell[][]): number {
  let flagCount = 0;
  for (const row of cells) {
    for (const cell of row) {
      if (cell.isMine) {
        cell.isFlagged = true;
      }
      if (cell.isFlagged) {
        flagCount++;
      }
    }
  }
  return flagCount;
}

/**
 * Reveals a cell and performs BFS flood-fill when the revealed cell has 0 adjacent mines.
 * Tracks BFS wave depth on newly revealed cells so the UI can animate outward ripples.
 */
export function revealCell(
  state: BoardState,
  row: number,
  col: number,
  rng: RandomFn = Math.random
): BoardState {
  if (state.status === 'won' || state.status === 'lost') {
    return state;
  }
  const { rows, cols } = state.config;
  if (!inBounds(rows, cols, row, col)) {
    return state;
  }

  const target = state.cells[row]![col]!;
  if (target.isRevealed || target.isFlagged) {
    return state;
  }

  let nextCells = state.minesPlaced
    ? cloneCells(state.cells)
    : placeMines(state.cells, state.config, row, col, rng);

  const startCell = nextCells[row]![col]!;
  if (startCell.isMine) {
    finalizeLoss(nextCells, [{ row, col }]);
    return {
      ...state,
      cells: nextCells,
      status: 'lost',
      minesPlaced: true,
      moveCount: state.moveCount + 1,
      lastRevealedCoords: [{ row, col, depth: 0 }],
      hintCoord: null,
    };
  }

  const queue: Array<{ row: number; col: number; depth: number }> = [{ row, col, depth: 0 }];
  const newlyRevealed: Array<{ row: number; col: number; depth: number }> = [];
  let revealedSafeCount = state.revealedSafeCount;
  let flagCount = state.flagCount;

  while (queue.length > 0) {
    const current = queue.shift()!;
    const cell = nextCells[current.row]![current.col]!;

    if (cell.isRevealed || cell.isMine) {
      continue;
    }

    if (cell.isFlagged) {
      cell.isFlagged = false;
      flagCount = Math.max(0, flagCount - 1);
    }

    cell.isRevealed = true;
    cell.revealWaveDepth = current.depth;
    revealedSafeCount++;
    newlyRevealed.push(current);

    if (cell.adjacentMines === 0) {
      for (const n of getNeighbors(rows, cols, current.row, current.col)) {
        const neighbor = nextCells[n.row]![n.col]!;
        if (!neighbor.isRevealed && !neighbor.isMine && !neighbor.isFlagged) {
          queue.push({ row: n.row, col: n.col, depth: current.depth + 1 });
        }
      }
    }
  }

  const didWin = revealedSafeCount >= state.totalSafeCount;
  if (didWin) {
    flagCount = finalizeWin(nextCells);
  }

  return {
    ...state,
    cells: nextCells,
    status: didWin ? 'won' : 'playing',
    minesPlaced: true,
    revealedSafeCount,
    flagCount,
    moveCount: state.moveCount + 1,
    lastRevealedCoords: newlyRevealed,
    hintCoord: null,
  };
}

/**
 * Toggles a flag on an unrevealed cell.
 */
export function toggleFlag(state: BoardState, row: number, col: number): BoardState {
  if (state.status === 'won' || state.status === 'lost') {
    return state;
  }
  const { rows, cols } = state.config;
  if (!inBounds(rows, cols, row, col)) {
    return state;
  }

  const target = state.cells[row]![col]!;
  if (target.isRevealed) {
    return state;
  }

  const nextCells = cloneCells(state.cells);
  const cell = nextCells[row]![col]!;
  cell.isFlagged = !cell.isFlagged;

  return {
    ...state,
    cells: nextCells,
    flagCount: state.flagCount + (cell.isFlagged ? 1 : -1),
    lastRevealedCoords: [],
    hintCoord:
      state.hintCoord && state.hintCoord.row === row && state.hintCoord.col === col
        ? null
        : state.hintCoord,
  };
}

/**
 * Chording: tapping an already-revealed numbered cell whose adjacent flag count
 * equals its adjacent mine count automatically reveals all remaining unflagged neighbors.
 */
export function chordReveal(state: BoardState, row: number, col: number): BoardState {
  if (state.status !== 'playing') {
    return state;
  }
  const { rows, cols } = state.config;
  if (!inBounds(rows, cols, row, col)) {
    return state;
  }

  const center = state.cells[row]![col]!;
  if (!center.isRevealed || center.adjacentMines <= 0) {
    return state;
  }

  const neighbors = getNeighbors(rows, cols, row, col);
  let adjacentFlags = 0;
  const unflaggedHidden: Array<{ row: number; col: number }> = [];

  for (const n of neighbors) {
    const cell = state.cells[n.row]![n.col]!;
    if (cell.isFlagged) {
      adjacentFlags++;
    } else if (!cell.isRevealed) {
      unflaggedHidden.push(n);
    }
  }

  if (adjacentFlags !== center.adjacentMines || unflaggedHidden.length === 0) {
    return state;
  }

  const hitMines = unflaggedHidden.filter((n) => state.cells[n.row]![n.col]!.isMine);
  if (hitMines.length > 0) {
    const nextCells = cloneCells(state.cells);
    finalizeLoss(nextCells, hitMines);
    return {
      ...state,
      cells: nextCells,
      status: 'lost',
      moveCount: state.moveCount + 1,
      lastRevealedCoords: hitMines.map((m) => ({ row: m.row, col: m.col, depth: 0 })),
      hintCoord: null,
    };
  }

  let nextState = state;
  const combinedRevealed: Array<{ row: number; col: number; depth: number }> = [];
  for (const target of unflaggedHidden) {
    const prevMoveCount = nextState.moveCount;
    nextState = revealCell(nextState, target.row, target.col);
    if (nextState.moveCount > prevMoveCount) {
      combinedRevealed.push(...nextState.lastRevealedCoords);
    }
    if (nextState.status === 'won' || nextState.status === 'lost') {
      break;
    }
  }

  return {
    ...nextState,
    lastRevealedCoords: combinedRevealed,
  };
}

/**
 * Finds a helpful guaranteed safe cell to highlight as a hint.
 * Prefers safe frontier cells adjacent to revealed numbers; falls back to any unrevealed safe cell.
 */
export function computeHint(state: BoardState): { row: number; col: number } | null {
  if (state.status === 'won' || state.status === 'lost') {
    return null;
  }
  const { rows, cols } = state.config;

  // Before the first tap, suggest the center tile for a strong opening cascade.
  if (!state.minesPlaced) {
    return {
      row: Math.floor(rows / 2),
      col: Math.floor(cols / 2),
    };
  }

  const frontierSafe: Array<{ row: number; col: number }> = [];
  const otherSafe: Array<{ row: number; col: number }> = [];

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const cell = state.cells[r]![c]!;
      if (cell.isRevealed || cell.isMine || cell.isFlagged) {
        continue;
      }
      const touchesRevealed = getNeighbors(rows, cols, r, c).some(
        (n) => state.cells[n.row]![n.col]!.isRevealed
      );
      if (touchesRevealed) {
        frontierSafe.push({ row: r, col: c });
      } else {
        otherSafe.push({ row: r, col: c });
      }
    }
  }

  if (frontierSafe.length > 0) {
    // Prefer a zero-adjacent safe cell on the frontier for maximum helpfulness
    const zeroFrontier = frontierSafe.find(
      (p) => state.cells[p.row]![p.col]!.adjacentMines === 0
    );
    return zeroFrontier ?? frontierSafe[0]!;
  }
  return otherSafe[0] ?? null;
}

export function applyHint(state: BoardState): BoardState {
  const hintCoord = computeHint(state);
  if (!hintCoord) {
    return state;
  }
  return {
    ...state,
    hintCoord,
    hintsUsed: state.hintsUsed + 1,
  };
}

export function getRemainingMines(state: BoardState): number {
  return state.config.mines - state.flagCount;
}

export function getCompletionRatio(state: BoardState): number {
  if (state.totalSafeCount <= 0) {
    return 0;
  }
  return Math.min(1, Math.max(0, state.revealedSafeCount / state.totalSafeCount));
}
