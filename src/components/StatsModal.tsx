import React from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import type { DifficultyId, GameStatsMap } from '../types/game';
import type { GameTheme } from '../theme/themes';
import { DIFFICULTY_PRESETS } from '../engine/difficulties';
import { formatDuration, getWinRatePercent } from '../engine/stats';
import { TrophySvg } from './icons/GameIcons';

interface StatsModalProps {
  visible: boolean;
  theme: GameTheme;
  stats: GameStatsMap;
  onResetStats: () => void;
  onClose: () => void;
}

const ORDERED_DIFFICULTIES: DifficultyId[] = ['beginner', 'intermediate', 'expert', 'custom'];

export function StatsModal({
  visible,
  theme,
  stats,
  onResetStats,
  onClose,
}: StatsModalProps) {
  return (
    <Modal transparent visible={visible} animationType="slide" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View
          style={[
            styles.sheet,
            {
              backgroundColor: theme.surfaceElevated,
              borderColor: theme.surfaceBorder,
            },
          ]}
        >
          <View style={styles.header}>
            <View style={styles.titleRow}>
              <TrophySvg size={22} color={theme.warning} />
              <Text style={[styles.title, { color: theme.textPrimary }]}>プレイ戦績・ベスト</Text>
            </View>
            <Pressable
              onPress={onClose}
              style={[styles.closeBtn, { backgroundColor: theme.surface }]}
            >
              <Text style={[styles.closeText, { color: theme.textPrimary }]}>閉じる</Text>
            </Pressable>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.list}>
            {ORDERED_DIFFICULTIES.map((diffId) => {
              const stat = stats[diffId];
              const label =
                diffId === 'custom' ? 'カスタム' : DIFFICULTY_PRESETS[diffId].label;
              const winRate = getWinRatePercent(stat);

              return (
                <View
                  key={diffId}
                  style={[
                    styles.card,
                    {
                      backgroundColor: theme.boardInner,
                      borderColor: theme.surfaceBorder,
                    },
                  ]}
                >
                  <View style={styles.cardHeader}>
                    <Text style={[styles.cardTitle, { color: theme.textPrimary }]}>{label}</Text>
                    <Text style={[styles.bestBadge, { color: theme.warning }]}>
                      BEST {formatDuration(stat.bestTimeSeconds)}
                    </Text>
                  </View>

                  <View style={styles.statGrid}>
                    <View style={styles.statItem}>
                      <Text style={[styles.statLabel, { color: theme.textSecondary }]}>プレイ</Text>
                      <Text style={[styles.statVal, { color: theme.textPrimary }]}>
                        {stat.gamesPlayed}
                      </Text>
                    </View>
                    <View style={styles.statItem}>
                      <Text style={[styles.statLabel, { color: theme.textSecondary }]}>クリア</Text>
                      <Text style={[styles.statVal, { color: theme.success }]}>
                        {stat.gamesWon}
                      </Text>
                    </View>
                    <View style={styles.statItem}>
                      <Text style={[styles.statLabel, { color: theme.textSecondary }]}>勝率</Text>
                      <Text style={[styles.statVal, { color: theme.accent }]}>{winRate}%</Text>
                    </View>
                    <View style={styles.statItem}>
                      <Text style={[styles.statLabel, { color: theme.textSecondary }]}>最大連勝</Text>
                      <Text style={[styles.statVal, { color: theme.textPrimary }]}>
                        {stat.bestStreak}
                      </Text>
                    </View>
                  </View>
                </View>
              );
            })}

            <Pressable
              onPress={onResetStats}
              style={[
                styles.resetBtn,
                { borderColor: theme.danger, backgroundColor: 'rgba(239, 68, 68, 0.14)' },
              ]}
            >
              <Text style={[styles.resetText, { color: theme.danger }]}>戦績データをリセット</Text>
            </Pressable>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(2, 6, 23, 0.72)',
    justifyContent: 'flex-end',
  },
  sheet: {
    maxHeight: '82%',
    borderTopLeftRadius: 26,
    borderTopRightRadius: 26,
    borderTopWidth: 1.5,
    paddingHorizontal: 18,
    paddingTop: 18,
    paddingBottom: 24,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  title: {
    fontSize: 20,
    fontWeight: '900',
  },
  closeBtn: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 99,
  },
  closeText: {
    fontSize: 13,
    fontWeight: '800',
  },
  list: {
    gap: 10,
    paddingBottom: 16,
  },
  card: {
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
    gap: 10,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '900',
  },
  bestBadge: {
    fontSize: 13,
    fontWeight: '900',
    fontVariant: ['tabular-nums'],
  },
  statGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  statItem: {
    alignItems: 'center',
    flex: 1,
    gap: 2,
  },
  statLabel: {
    fontSize: 11,
    fontWeight: '700',
  },
  statVal: {
    fontSize: 17,
    fontWeight: '900',
    fontVariant: ['tabular-nums'],
  },
  resetBtn: {
    marginTop: 8,
    paddingVertical: 12,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: 'center',
  },
  resetText: {
    fontSize: 13,
    fontWeight: '800',
  },
});
