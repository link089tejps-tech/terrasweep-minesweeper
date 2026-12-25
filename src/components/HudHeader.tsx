import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { DifficultyId, GameStatus } from '../types/game';
import type { GameTheme } from '../theme/themes';
import { DIFFICULTY_PRESETS } from '../engine/difficulties';
import { formatDuration } from '../engine/stats';
import { MineSvg, RestartSvg, TimerClockSvg, TrophySvg } from './icons/GameIcons';

interface HudHeaderProps {
  theme: GameTheme;
  difficulty: DifficultyId;
  remainingMines: number;
  elapsedSeconds: number;
  bestTimeSeconds: number | null;
  progressRatio: number;
  status: GameStatus;
  onRestart: () => void;
  onOpenSettings: () => void;
  onOpenStats: () => void;
}

export function HudHeader({
  theme,
  difficulty,
  remainingMines,
  elapsedSeconds,
  bestTimeSeconds,
  progressRatio,
  status,
  onRestart,
  onOpenSettings,
  onOpenStats,
}: HudHeaderProps) {
  const diffLabel =
    difficulty === 'custom' ? 'カスタム' : DIFFICULTY_PRESETS[difficulty].label;
  const percentText = `${Math.round(progressRatio * 100)}%`;

  const statusBadgeText =
    status === 'won'
      ? 'CLEAR!'
      : status === 'lost'
        ? 'BOOM'
        : status === 'playing'
          ? 'SWEEPING'
          : 'READY';

  const statusBadgeColor =
    status === 'won'
      ? theme.success
      : status === 'lost'
        ? theme.danger
        : theme.accent;

  return (
    <View style={styles.wrapper}>
      {/* Top title + difficulty + quick stats row */}
      <View style={styles.topRow}>
        <View style={styles.brandGroup}>
          <Text style={[styles.title, { color: theme.textPrimary }]}>TerraSweep</Text>
          <Pressable
            onPress={onOpenSettings}
            style={[
              styles.diffChip,
              {
                backgroundColor: theme.surfaceElevated,
                borderColor: theme.surfaceBorder,
              },
            ]}
          >
            <View style={[styles.dot, { backgroundColor: statusBadgeColor }]} />
            <Text style={[styles.diffChipText, { color: theme.textPrimary }]}>
              {diffLabel}
            </Text>
          </Pressable>
        </View>

        <Pressable
          onPress={onOpenStats}
          style={[
            styles.bestChip,
            {
              backgroundColor: theme.surface,
              borderColor: theme.surfaceBorder,
            },
          ]}
        >
          <TrophySvg size={15} color={theme.warning} />
          <Text style={[styles.bestChipText, { color: theme.textSecondary }]}>
            BEST {formatDuration(bestTimeSeconds)}
          </Text>
        </Pressable>
      </View>

      {/* Main HUD counters + restart orb */}
      <View
        style={[
          styles.hudCard,
          {
            backgroundColor: theme.surface,
            borderColor: theme.surfaceBorder,
          },
        ]}
      >
        <View style={styles.counterBox}>
          <MineSvg size={20} theme={theme} />
          <View>
            <Text style={[styles.counterLabel, { color: theme.textSecondary }]}>残り地雷</Text>
            <Text
              style={[
                styles.counterValue,
                {
                  color: remainingMines < 0 ? theme.danger : theme.textPrimary,
                },
              ]}
            >
              {remainingMines}
            </Text>
          </View>
        </View>

        <Pressable
          onPress={onRestart}
          accessibilityRole="button"
          accessibilityLabel="リスタート"
          style={({ pressed }) => [
            styles.restartButton,
            {
              backgroundColor: statusBadgeColor,
              shadowColor: statusBadgeColor,
              transform: [{ scale: pressed ? 0.92 : 1 }],
            },
          ]}
        >
          <RestartSvg size={20} color={theme.accentText} />
          <Text style={[styles.statusOrbLabel, { color: theme.accentText }]}>
            {statusBadgeText}
          </Text>
        </Pressable>

        <View style={[styles.counterBox, styles.counterRight]}>
          <View style={styles.alignRight}>
            <Text style={[styles.counterLabel, { color: theme.textSecondary }]}>タイム</Text>
            <Text style={[styles.counterValue, { color: theme.textPrimary }]}>
              {formatDuration(elapsedSeconds)}
            </Text>
          </View>
          <TimerClockSvg size={20} color={theme.accent} />
        </View>
      </View>

      {/* Slim completion progress bar */}
      <View style={styles.progressRow}>
        <View
          style={[
            styles.progressTrack,
            {
              backgroundColor: theme.boardInner,
              borderColor: theme.surfaceBorder,
            },
          ]}
        >
          <View
            style={[
              styles.progressFill,
              {
                width: `${Math.round(progressRatio * 100)}%`,
                backgroundColor: status === 'lost' ? theme.danger : theme.accent,
              },
            ]}
          />
        </View>
        <Text style={[styles.progressLabel, { color: theme.textSecondary }]}>
          {percentText}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    paddingHorizontal: 14,
    paddingTop: 6,
    gap: 8,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  brandGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  title: {
    fontSize: 20,
    fontWeight: '900',
    letterSpacing: 0.4,
  },
  diffChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 99,
    borderWidth: 1,
  },
  dot: {
    width: 7,
    height: 7,
    borderRadius: 99,
  },
  diffChipText: {
    fontSize: 12,
    fontWeight: '700',
  },
  bestChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 99,
    borderWidth: 1,
  },
  bestChipText: {
    fontSize: 11,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  hudCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 18,
    borderWidth: 1,
  },
  counterBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    minWidth: 92,
  },
  counterRight: {
    justifyContent: 'flex-end',
  },
  alignRight: {
    alignItems: 'flex-end',
  },
  counterLabel: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
  counterValue: {
    fontSize: 18,
    fontWeight: '900',
    fontVariant: ['tabular-nums'],
  },
  restartButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 99,
    elevation: 4,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.35,
    shadowRadius: 6,
  },
  statusOrbLabel: {
    fontSize: 12,
    fontWeight: '900',
    letterSpacing: 0.6,
  },
  progressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  progressTrack: {
    flex: 1,
    height: 7,
    borderRadius: 99,
    borderWidth: 1,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 99,
  },
  progressLabel: {
    fontSize: 11,
    fontWeight: '800',
    width: 34,
    textAlign: 'right',
    fontVariant: ['tabular-nums'],
  },
});
