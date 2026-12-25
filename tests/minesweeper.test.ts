import test from 'node:test';
import assert from 'node:assert/strict';
import {
  applyHint,
  chordReveal,
  computeHint,
  createBoard,
  getCompletionRatio,
  getRemainingMines,
  revealCell,
  toggleFlag,
} from '../src/engine/minesweeper';

function createDeterministicRng(seed = 42): () => number {
  let state = seed >>> 0;
  return () => {
    state = (1664525 * state + 1013904223) >>> 0;
    return state / 0x100000000;
  };
}

test('createBoard initializes clean idle board with normalized totals', () => {
  const board = createBoard({ rows: 9, cols: 9, mines: 10 }, 'beginner');
  assert.equal(board.status, 'idle');
  assert.equal(board.minesPlaced, false);
  assert.equal(board.cells.length, 9);
  assert.equal(board.cells[0]?.length, 9);
  assert.equal(board.totalSafeCount, 71);
  assert.equal(getRemainingMines(board), 10);
  assert.equal(getCompletionRatio(board), 0);
});

test('first reveal guarantees a 3x3 safe zone and places exact mine count', () => {
  const rng = createDeterministicRng(1337);
  const initial = createBoard({ rows: 9, cols: 9, mines: 10 }, 'beginner');
  const after = revealCell(initial, 4, 4, rng);

  assert.equal(after.minesPlaced, true);
  assert.equal(after.status, 'playing');

  let mineCount = 0;
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      const cell = after.cells[r]![c]!;
      if (cell.isMine) {
        mineCount++;
        const inSafeZone = Math.abs(r - 4) <= 1 && Math.abs(c - 4) <= 1;
        assert.equal(inSafeZone, false, `Mine should not be placed in 3x3 safe zone at (${r},${c})`);
      }
    }
  }
  assert.equal(mineCount, 10);
  assert.equal(after.cells[4]![4]!.isRevealed, true);
  assert.equal(after.cells[4]![4]!.adjacentMines, 0);
  assert.ok(after.revealedSafeCount >= 9, '3x3 safe zone should cascade at least 9 tiles');
  assert.ok(
    after.lastRevealedCoords.some((c) => c.depth > 0),
    'Flood fill should assign positive wave depths'
  );
});

test('toggleFlag increments and decrements flag count and prevents accidental dig', () => {
  const rng = createDeterministicRng(7);
  let board = createBoard({ rows: 9, cols: 9, mines: 10 }, 'beginner');
  board = toggleFlag(board, 0, 0);
  assert.equal(board.flagCount, 1);
  assert.equal(board.cells[0]![0]!.isFlagged, true);
  assert.equal(getRemainingMines(board), 9);

  // Attempting to reveal a flagged tile is a no-op
  const unchanged = revealCell(board, 0, 0, rng);
  assert.equal(unchanged.cells[0]![0]!.isRevealed, false);
  assert.equal(unchanged.minesPlaced, false);

  // Unflag
  board = toggleFlag(board, 0, 0);
  assert.equal(board.flagCount, 0);
  assert.equal(board.cells[0]![0]!.isFlagged, false);
});

test('revealing all safe cells transitions to won and auto-flags all mines', () => {
  const rng = createDeterministicRng(99);
  let board = createBoard({ rows: 6, cols: 6, mines: 5 }, 'custom');
  board = revealCell(board, 0, 0, rng);

  for (let r = 0; r < board.config.rows; r++) {
    for (let c = 0; c < board.config.cols; c++) {
      const cell = board.cells[r]![c]!;
      if (!cell.isMine && !cell.isRevealed) {
        board = revealCell(board, r, c, rng);
      }
    }
  }

  assert.equal(board.status, 'won');
  assert.equal(board.revealedSafeCount, board.totalSafeCount);
  assert.equal(getCompletionRatio(board), 1);
  assert.equal(board.flagCount, 5);
  for (const row of board.cells) {
    for (const cell of row) {
      if (cell.isMine) {
        assert.equal(cell.isFlagged, true);
      }
    }
  }
});

test('revealing a mine transitions to lost, marks exploded mine, and highlights wrong flags', () => {
  const rng = createDeterministicRng(123);
  let board = createBoard({ rows: 6, cols: 6, mines: 6 }, 'custom');
  board = revealCell(board, 0, 0, rng);

  let mineCoord: { row: number; col: number } | null = null;
  let hiddenSafeCoord: { row: number; col: number } | null = null;

  for (let r = 0; r < board.config.rows; r++) {
    for (let c = 0; c < board.config.cols; c++) {
      const cell = board.cells[r]![c]!;
      if (cell.isMine && !mineCoord) {
        mineCoord = { row: r, col: c };
      } else if (!cell.isMine && !cell.isRevealed && !hiddenSafeCoord) {
        hiddenSafeCoord = { row: r, col: c };
      }
    }
  }

  assert.ok(mineCoord, 'Expected at least one mine');
  if (hiddenSafeCoord) {
    board = toggleFlag(board, hiddenSafeCoord.row, hiddenSafeCoord.col);
  }

  board = revealCell(board, mineCoord.row, mineCoord.col, rng);
  assert.equal(board.status, 'lost');
  assert.equal(board.cells[mineCoord.row]![mineCoord.col]!.isExploded, true);
  if (hiddenSafeCoord) {
    assert.equal(board.cells[hiddenSafeCoord.row]![hiddenSafeCoord.col]!.isWrongFlag, true);
  }
});

test('chordReveal opens unflagged neighbors when adjacent flags match number', () => {
  const rng = createDeterministicRng(2026);
  let board = createBoard({ rows: 8, cols: 8, mines: 10 }, 'custom');
  board = revealCell(board, 3, 3, rng);

  // Locate a revealed numbered cell that still has hidden neighbors
  let chordTarget: { row: number; col: number } | null = null;
  for (let r = 0; r < 8 && !chordTarget; r++) {
    for (let c = 0; c < 8 && !chordTarget; c++) {
      const cell = board.cells[r]![c]!;
      if (cell.isRevealed && cell.adjacentMines > 0) {
        chordTarget = { row: r, col: c };
      }
    }
  }

  assert.ok(chordTarget, 'Expected a revealed numbered cell');
  // Correctly flag all actual mines around chordTarget
  for (let dr = -1; dr <= 1; dr++) {
    for (let dc = -1; dc <= 1; dc++) {
      const nr = chordTarget.row + dr;
      const nc = chordTarget.col + dc;
      if (nr >= 0 && nr < 8 && nc >= 0 && nc < 8) {
        if (board.cells[nr]![nc]!.isMine && !board.cells[nr]![nc]!.isFlagged) {
          board = toggleFlag(board, nr, nc);
        }
      }
    }
  }

  const prevRevealed = board.revealedSafeCount;
  const afterChord = chordReveal(board, chordTarget.row, chordTarget.col);
  assert.notEqual(afterChord.status, 'lost');
  assert.ok(afterChord.revealedSafeCount >= prevRevealed);
});

test('computeHint and applyHint return a valid unrevealed safe coordinate', () => {
  const rng = createDeterministicRng(55);
  const idleBoard = createBoard({ rows: 9, cols: 9, mines: 10 }, 'beginner');
  const firstHint = computeHint(idleBoard);
  assert.deepEqual(firstHint, { row: 4, col: 4 });

  let playing = revealCell(idleBoard, 4, 4, rng);
  playing = applyHint(playing);
  assert.equal(playing.hintsUsed, 1);
  assert.ok(playing.hintCoord);
  const hintedCell = playing.cells[playing.hintCoord.row]![playing.hintCoord.col]!;
  assert.equal(hintedCell.isMine, false);
  assert.equal(hintedCell.isRevealed, false);
});
