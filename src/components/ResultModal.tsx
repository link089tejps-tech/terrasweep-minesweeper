import React from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import type { GameTheme } from '../theme/themes';
import { formatDuration } from '../engine/stats';
import { MineSvg, RestartSvg, TrophySvg } from './icons/GameIcons';

interface ResultModalProps {
  visible: boolean;
  won: boolean;
  theme: GameTheme;
  elapsedSeconds: number;
  bestTimeSeconds: number | null;
  isNewBestTime: boolean;
  hintsUsed: number;
  onPlayAgain: () => void;
  onClose: () => void;
}

export function ResultModal({
  visible,
  won,
  theme,
  elapsedSeconds,
  bestTimeSeconds,
  isNewBestTime,
  hintsUsed,
  onPlayAgain,
  onClose,
}: ResultModalProps) {
  return (
    <Modal transparent visible={visible} animationType="fade" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View
          style={[
            styles.card,
            {
              backgroundColor: theme.surfaceElevated,
              borderColor: won ? theme.success : theme.danger,
            },
          ]}
        >
          <View
            style={[
              styles.iconRing,
              {
                backgroundColor: won ? theme.accentGlow : 'rgba(239, 68, 68, 0.22)',
                borderColor: won ? theme.success : theme.danger,
              },
            ]}
          >
            {won ? (
              <TrophySvg size={38} color={theme.warning} />
            ) : (
              <MineSvg size={40} theme={theme} exploded />
            )}
          </View>

          <Text style={[styles.heading, { color: theme.textPrimary }]}>
            {won ? 'ステージクリア！' : '地雷を踏んでしまった…'}
          </Text>

          {won && isNewBestTime ? (
            <View style={[styles.recordBadge, { backgroundColor: theme.warning }]}>
              <Text style={styles.recordBadgeText}>NEW BEST RECORD</Text>
            </View>
          ) : null}

          <View style={styles.metricsRow}>
            <View
              style={[
                styles.metricBox,
                { backgroundColor: theme.boardInner, borderColor: theme.surfaceBorder },
              ]}
            >
              <Text style={[styles.metricLabel, { color: theme.textSecondary }]}>クリアタイム</Text>
              <Text style={[styles.metricValue, { color: theme.textPrimary }]}>
                {formatDuration(elapsedSeconds)}
              </Text>
            </View>
            <View
              style={[
                styles.metricBox,
                { backgroundColor: theme.boardInner, borderColor: theme.surfaceBorder },
              ]}
            >
              <Text style={[styles.metricLabel, { color: theme.textSecondary }]}>自己ベスト</Text>
              <Text style={[styles.metricValue, { color: theme.accent }]}>
                {formatDuration(bestTimeSeconds)}
              </Text>
            </View>
          </View>

          {hintsUsed > 0 ? (
            <Text style={[styles.hintNote, { color: theme.textSecondary }]}>
              使用したヒント: {hintsUsed} 回
            </Text>
          ) : null}

          <View style={styles.btnRow}>
            <Pressable
              onPress={onClose}
              style={[
                styles.secondaryBtn,
                { borderColor: theme.surfaceBorder, backgroundColor: theme.surface },
              ]}
            >
              <Text style={[styles.secondaryBtnText, { color: theme.textPrimary }]}>
                盤面を見る
              </Text>
            </Pressable>

            <Pressable
              onPress={onPlayAgain}
              style={[styles.primaryBtn, { backgroundColor: theme.accent }]}
            >
              <RestartSvg size={18} color={theme.accentText} />
              <Text style={[styles.primaryBtnText, { color: theme.accentText }]}>
                もう一戦
              </Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(2, 6, 23, 0.72)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 22,
  },
  card: {
    width: '100%',
    maxWidth: 360,
    borderRadius: 24,
    borderWidth: 1.5,
    padding: 22,
    alignItems: 'center',
    gap: 12,
  },
  iconRing: {
    width: 72,
    height: 72,
    borderRadius: 99,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heading: {
    fontSize: 22,
    fontWeight: '900',
    textAlign: 'center',
  },
  recordBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 99,
  },
  recordBadgeText: {
    fontSize: 11,
    fontWeight: '900',
    color: '#422006',
    letterSpacing: 0.8,
  },
  metricsRow: {
    flexDirection: 'row',
    gap: 10,
    width: '100%',
    marginTop: 4,
  },
  metricBox: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 10,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: 'center',
    gap: 4,
  },
  metricLabel: {
    fontSize: 11,
    fontWeight: '700',
  },
  metricValue: {
    fontSize: 20,
    fontWeight: '900',
    fontVariant: ['tabular-nums'],
  },
  hintNote: {
    fontSize: 12,
    fontWeight: '600',
  },
  btnRow: {
    flexDirection: 'row',
    gap: 10,
    width: '100%',
    marginTop: 6,
  },
  secondaryBtn: {
    flex: 1,
    paddingVertical: 13,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryBtnText: {
    fontSize: 14,
    fontWeight: '700',
  },
  primaryBtn: {
    flex: 1.2,
    flexDirection: 'row',
    gap: 6,
    paddingVertical: 13,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryBtnText: {
    fontSize: 14,
    fontWeight: '900',
  },
});
