import React, { useMemo } from 'react';
import { ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import type { BoardState } from '../types/game';
import type { GameTheme } from '../theme/themes';
import { TileCell } from './TileCell';
import { ParticleOverlay } from './ParticleOverlay';

interface GameBoardProps {
  board: BoardState;
  theme: GameTheme;
  tileZoom: number;
  burstKey: number;
  burstKind: 'cascade' | 'victory';
  onTilePress: (row: number, col: number) => void;
  onTileLongPress: (row: number, col: number) => void;
}

export function GameBoard({
  board,
  theme,
  tileZoom,
  burstKey,
  burstKind,
  onTilePress,
  onTileLongPress,
}: GameBoardProps) {
  const { width: screenWidth } = useWindowDimensions();

  const tileSize = useMemo(() => {
    const horizontalPadding = 36;
    const fitWidth = Math.floor((screenWidth - horizontalPadding) / board.config.cols);
    const baseSize = Math.max(30, Math.min(44, fitWidth));
    return Math.round(baseSize * tileZoom);
  }, [screenWidth, board.config.cols, tileZoom]);

  const gridWidth = tileSize * board.config.cols;
  const gridHeight = tileSize * board.config.rows;

  return (
    <View style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.outerScrollContent}
        showsVerticalScrollIndicator={false}
        bounces={false}
      >
        <ScrollView
          horizontal
          contentContainerStyle={styles.innerScrollContent}
          showsHorizontalScrollIndicator={false}
          bounces={false}
        >
          <View
            style={[
              styles.boardFrame,
              {
                backgroundColor: theme.boardFrame,
                borderColor: theme.surfaceBorder,
                shadowColor: theme.accent,
              },
            ]}
          >
            <View
              style={[
                styles.boardInner,
                {
                  width: gridWidth + 8,
                  height: gridHeight + 8,
                  backgroundColor: theme.boardInner,
                },
              ]}
            >
              {board.cells.map((rowCells, rowIdx) => (
                <View key={rowIdx} style={styles.row}>
                  {rowCells.map((cell) => {
                    const isHinted =
                      board.hintCoord !== null &&
                      board.hintCoord.row === cell.row &&
                      board.hintCoord.col === cell.col;

                    return (
                      <TileCell
                        key={`${cell.row}-${cell.col}`}
                        cell={cell}
                        tileSize={tileSize}
                        theme={theme}
                        isHinted={isHinted}
                        onPress={onTilePress}
                        onLongPress={onTileLongPress}
                      />
                    );
                  })}
                </View>
              ))}

              <ParticleOverlay
                burstKey={burstKey}
                kind={burstKind}
                colors={theme.particleColors}
              />
            </View>
          </View>
        </ScrollView>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
  },
  outerScrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingVertical: 10,
  },
  innerScrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: 12,
  },
  boardFrame: {
    padding: 8,
    borderRadius: 22,
    borderWidth: 1.5,
    elevation: 10,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.24,
    shadowRadius: 14,
  },
  boardInner: {
    padding: 4,
    borderRadius: 14,
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
  },
});
