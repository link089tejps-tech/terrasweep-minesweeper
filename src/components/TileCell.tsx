import React, { memo, useEffect, useRef } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import type { Cell } from '../types/game';
import type { GameTheme } from '../theme/themes';
import { FlagSvg, MineSvg, WrongFlagXSvg } from './icons/GameIcons';

interface TileCellProps {
  cell: Cell;
  tileSize: number;
  theme: GameTheme;
  isHinted: boolean;
  onPress: (row: number, col: number) => void;
  onLongPress: (row: number, col: number) => void;
}

function TileCellComponent({
  cell,
  tileSize,
  theme,
  isHinted,
  onPress,
  onLongPress,
}: TileCellProps) {
  const revealAnim = useRef(new Animated.Value(cell.isRevealed ? 1 : 0)).current;
  const pressScale = useRef(new Animated.Value(1)).current;
  const flagScale = useRef(new Animated.Value(cell.isFlagged ? 1 : 0)).current;
  const hintPulse = useRef(new Animated.Value(0)).current;

  const isLightSquare = (cell.row + cell.col) % 2 === 0;

  useEffect(() => {
    if (cell.isRevealed) {
      const delay = Math.min(260, cell.revealWaveDepth * 28);
      revealAnim.setValue(0.35);
      Animated.sequence([
        Animated.delay(delay),
        Animated.spring(revealAnim, {
          toValue: 1,
          friction: 6,
          tension: 150,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      revealAnim.setValue(0);
    }
  }, [cell.isRevealed, cell.revealWaveDepth, revealAnim]);

  useEffect(() => {
    Animated.spring(flagScale, {
      toValue: cell.isFlagged ? 1 : 0,
      friction: 5,
      tension: 180,
      useNativeDriver: true,
    }).start();
  }, [cell.isFlagged, flagScale]);

  useEffect(() => {
    if (!isHinted) {
      hintPulse.setValue(0);
      return;
    }
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(hintPulse, {
          toValue: 1,
          duration: 500,
          useNativeDriver: true,
        }),
        Animated.timing(hintPulse, {
          toValue: 0.2,
          duration: 500,
          useNativeDriver: true,
        }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [isHinted, hintPulse]);

  const handlePressIn = () => {
    Animated.spring(pressScale, {
      toValue: 0.88,
      friction: 7,
      tension: 240,
      useNativeDriver: true,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(pressScale, {
      toValue: 1,
      friction: 6,
      tension: 200,
      useNativeDriver: true,
    }).start();
  };

  const iconSize = Math.max(16, Math.round(tileSize * 0.68));
  const fontSize = Math.max(13, Math.round(tileSize * 0.54));
  const cornerRadius = Math.max(5, Math.round(tileSize * 0.2));

  const renderContent = () => {
    if (cell.isRevealed) {
      if (cell.isMine) {
        return <MineSvg size={iconSize} theme={theme} exploded={cell.isExploded} />;
      }
      if (cell.adjacentMines > 0) {
        const numberColor = theme.numberColors[cell.adjacentMines] ?? theme.textPrimary;
        return (
          <Text
            style={[
              styles.numberText,
              {
                fontSize,
                color: numberColor,
              },
            ]}
          >
            {cell.adjacentMines}
          </Text>
        );
      }
      return null;
    }

    if (cell.isFlagged) {
      return (
        <Animated.View
          style={[
            styles.centered,
            {
              transform: [{ scale: flagScale }],
            },
          ]}
        >
          <FlagSvg size={iconSize} theme={theme} />
          {cell.isWrongFlag ? (
            <View style={StyleSheet.absoluteFillObject}>
              <View style={styles.centered}>
                <WrongFlagXSvg size={iconSize} />
              </View>
            </View>
          ) : null}
        </Animated.View>
      );
    }

    return null;
  };

  const hiddenBg = isLightSquare ? theme.tileHiddenLight : theme.tileHiddenDark;
  const revealedBg = cell.isExploded
    ? theme.tileExplodedBg
    : isLightSquare
      ? theme.tileRevealedLight
      : theme.tileRevealedDark;

  return (
    <Pressable
      onPress={() => onPress(cell.row, cell.col)}
      onLongPress={() => onLongPress(cell.row, cell.col)}
      delayLongPress={240}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      accessibilityRole="button"
      accessibilityLabel={`行${cell.row + 1}列${cell.col + 1}`}
      style={{
        width: tileSize,
        height: tileSize,
        padding: 1.5,
      }}
    >
      <Animated.View
        style={[
          styles.tileShell,
          {
            borderRadius: cornerRadius,
            transform: [
              { scale: pressScale },
              ...(cell.isRevealed
                ? [
                    {
                      scale: revealAnim.interpolate({
                        inputRange: [0, 0.7, 1],
                        outputRange: [0.76, 1.06, 1],
                      }),
                    },
                  ]
                : []),
            ],
            backgroundColor: cell.isRevealed ? revealedBg : theme.tileHiddenShadow,
            borderColor: cell.isRevealed ? theme.tileRevealedBorder : 'transparent',
            borderWidth: cell.isRevealed ? 1 : 0,
          },
        ]}
      >
        {!cell.isRevealed ? (
          <View
            style={[
              styles.raisedFace,
              {
                backgroundColor: hiddenBg,
                borderRadius: Math.max(4, cornerRadius - 1),
                borderTopColor: theme.tileHiddenHighlight,
              },
            ]}
          >
            {/* Subtle glossy diagonal specular dot */}
            <View
              style={[
                styles.glossDot,
                {
                  width: Math.max(5, tileSize * 0.22),
                  height: Math.max(3, tileSize * 0.1),
                  backgroundColor: theme.tileHiddenHighlight,
                },
              ]}
            />
            {renderContent()}
          </View>
        ) : (
          <View style={styles.revealedFace}>{renderContent()}</View>
        )}

        {isHinted && !cell.isRevealed ? (
          <Animated.View
            pointerEvents="none"
            style={[
              StyleSheet.absoluteFillObject,
              {
                borderRadius: cornerRadius,
                borderWidth: 2.5,
                borderColor: theme.tileHintGlow,
                opacity: hintPulse,
              },
            ]}
          />
        ) : null}
      </Animated.View>
    </Pressable>
  );
}

export const TileCell = memo(TileCellComponent);

const styles = StyleSheet.create({
  tileShell: {
    flex: 1,
    overflow: 'hidden',
  },
  raisedFace: {
    flex: 1,
    marginBottom: 3,
    borderTopWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  glossDot: {
    position: 'absolute',
    top: 3,
    left: 4,
    borderRadius: 99,
    opacity: 0.5,
  },
  revealedFace: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  numberText: {
    fontWeight: '900',
    includeFontPadding: false,
    textAlign: 'center',
  },
});
