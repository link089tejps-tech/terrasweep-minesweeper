import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaView } from 'react-native-safe-area-context';
import type {
  AppSettings,
  BoardState,
  GameStatsMap,
  InteractionMode,
} from '../types/game';
import { GAME_THEMES } from '../theme/themes';
import { resolveBoardConfig } from '../engine/difficulties';
import {
  applyHint,
  chordReveal,
  createBoard,
  getCompletionRatio,
  getRemainingMines,
  revealCell,
  toggleFlag,
} from '../engine/minesweeper';
import { createInitialStats, recordGameResult } from '../engine/stats';
import {
  DEFAULT_SETTINGS,
  loadSettings,
  loadStats,
  saveSettings,
  saveStats,
} from '../storage/storage';
import { triggerHaptic } from '../utils/haptics';
import { HudHeader } from '../components/HudHeader';
import { GameBoard } from '../components/GameBoard';
import { ControlBar } from '../components/ControlBar';
import { ResultModal } from '../components/ResultModal';
import { SettingsModal } from '../components/SettingsModal';
import { StatsModal } from '../components/StatsModal';

export function GameScreen() {
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [stats, setStats] = useState<GameStatsMap>(() => createInitialStats());
  const [board, setBoard] = useState<BoardState>(() =>
    createBoard(
      resolveBoardConfig(DEFAULT_SETTINGS.difficulty, DEFAULT_SETTINGS.customConfig),
      DEFAULT_SETTINGS.difficulty
    )
  );
  const [mode, setMode] = useState<InteractionMode>('dig');
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [resultModalVisible, setResultModalVisible] = useState(false);
  const [isNewBestTime, setIsNewBestTime] = useState(false);
  const [settingsVisible, setSettingsVisible] = useState(false);
  const [statsVisible, setStatsVisible] = useState(false);
  const [burstKey, setBurstKey] = useState(0);
  const [burstKind, setBurstKind] = useState<'cascade' | 'victory'>('cascade');

  const shakeAnim = useRef(new Animated.Value(0)).current;
  const elapsedRef = useRef(0);
  elapsedRef.current = elapsedSeconds;

  const theme = GAME_THEMES[settings.theme];

  // Hydrate persisted offline settings & stats on mount
  useEffect(() => {
    let mounted = true;
    (async () => {
      const [loadedSettings, loadedStats] = await Promise.all([loadSettings(), loadStats()]);
      if (!mounted) {
        return;
      }
      setSettings(loadedSettings);
      setStats(loadedStats);
      setBoard(
        createBoard(
          resolveBoardConfig(loadedSettings.difficulty, loadedSettings.customConfig),
          loadedSettings.difficulty
        )
      );
    })();
    return () => {
      mounted = false;
    };
  }, []);

  // Live 1-second game timer while playing
  useEffect(() => {
    if (board.status !== 'playing') {
      return;
    }
    const timer = setInterval(() => {
      setElapsedSeconds((prev) => Math.min(5999, prev + 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [board.status]);

  const triggerShake = useCallback(() => {
    shakeAnim.setValue(0);
    Animated.sequence([
      Animated.timing(shakeAnim, { toValue: 10, duration: 45, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: -10, duration: 45, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 7, duration: 45, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: -7, duration: 45, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 0, duration: 45, useNativeDriver: true }),
    ]).start();
  }, [shakeAnim]);

  const startFreshGame = useCallback(
    (nextSettings: AppSettings = settings) => {
      const config = resolveBoardConfig(nextSettings.difficulty, nextSettings.customConfig);
      setBoard(createBoard(config, nextSettings.difficulty));
      setElapsedSeconds(0);
      setResultModalVisible(false);
      setIsNewBestTime(false);
      setMode('dig');
    },
    [settings]
  );

  const finalizeOutcome = useCallback(
    (nextBoard: BoardState) => {
      if (nextBoard.status !== 'won' && nextBoard.status !== 'lost') {
        return;
      }
      const won = nextBoard.status === 'won';
      const timeUsed = Math.max(1, elapsedRef.current);

      setStats((prevStats) => {
        const { stats: updated, isNewBestTime: recordBroken } = recordGameResult(
          prevStats,
          nextBoard.difficulty,
          won,
          timeUsed
        );
        setIsNewBestTime(recordBroken);
        void saveStats(updated);
        return updated;
      });

      if (won) {
        triggerHaptic('win', settings.hapticsEnabled);
        setBurstKind('victory');
        setBurstKey((k) => k + 1);
      } else {
        triggerHaptic('lose', settings.hapticsEnabled);
        triggerShake();
      }

      setTimeout(() => {
        setResultModalVisible(true);
      }, won ? 480 : 520);
    },
    [settings.hapticsEnabled, triggerShake]
  );

  const handleTilePress = useCallback(
    (row: number, col: number) => {
      setBoard((prev) => {
        if (prev.status === 'won' || prev.status === 'lost') {
          return prev;
        }
        const target = prev.cells[row]?.[col];
        if (!target) {
          return prev;
        }

        // Chording on an already-revealed number
        if (target.isRevealed) {
          if (!settings.chordEnabled || target.adjacentMines <= 0) {
            return prev;
          }
          const next = chordReveal(prev, row, col);
          if (next === prev) {
            return prev;
          }
          if (next.status === 'won' || next.status === 'lost') {
            finalizeOutcome(next);
          } else if (next.lastRevealedCoords.length >= 6) {
            triggerHaptic('cascade', settings.hapticsEnabled);
            setBurstKind('cascade');
            setBurstKey((k) => k + 1);
          } else {
            triggerHaptic('dig', settings.hapticsEnabled);
          }
          return next;
        }

        // Flag mode tap
        if (mode === 'flag') {
          triggerHaptic('flag', settings.hapticsEnabled);
          return toggleFlag(prev, row, col);
        }

        // Dig mode tap
        if (target.isFlagged) {
          return prev;
        }
        const next = revealCell(prev, row, col);
        if (next === prev) {
          return prev;
        }
        if (next.status === 'won' || next.status === 'lost') {
          finalizeOutcome(next);
        } else if (next.lastRevealedCoords.length >= 7) {
          triggerHaptic('cascade', settings.hapticsEnabled);
          setBurstKind('cascade');
          setBurstKey((k) => k + 1);
        } else {
          triggerHaptic('dig', settings.hapticsEnabled);
        }
        return next;
      });
    },
    [mode, settings.chordEnabled, settings.hapticsEnabled, finalizeOutcome]
  );

  const handleTileLongPress = useCallback(
    (row: number, col: number) => {
      if (!settings.longPressToFlag) {
        return;
      }
      setBoard((prev) => {
        if (prev.status === 'won' || prev.status === 'lost') {
          return prev;
        }
        const target = prev.cells[row]?.[col];
        if (!target || target.isRevealed) {
          return prev;
        }
        triggerHaptic('flag', settings.hapticsEnabled);
        return toggleFlag(prev, row, col);
      });
    },
    [settings.longPressToFlag, settings.hapticsEnabled]
  );

  const handleHint = useCallback(() => {
    setBoard((prev) => {
      const next = applyHint(prev);
      if (next !== prev) {
        triggerHaptic('hint', settings.hapticsEnabled);
      }
      return next;
    });
  }, [settings.hapticsEnabled]);

  const handleUpdateSettings = useCallback(
    (partial: Partial<AppSettings>, restartBoard = false) => {
      setSettings((prev) => {
        const merged: AppSettings = { ...prev, ...partial };
        void saveSettings(merged);
        if (restartBoard) {
          startFreshGame(merged);
        }
        return merged;
      });
    },
    [startFreshGame]
  );

  const handleZoomChange = useCallback(
    (delta: number) => {
      const nextZoom = Number(Math.min(1.45, Math.max(0.85, settings.tileZoom + delta)).toFixed(2));
      handleUpdateSettings({ tileZoom: nextZoom }, false);
    },
    [settings.tileZoom, handleUpdateSettings]
  );

  const handleResetStats = useCallback(() => {
    const empty = createInitialStats();
    setStats(empty);
    void saveStats(empty);
  }, []);

  const currentBest = stats[board.difficulty].bestTimeSeconds;

  return (
    <LinearGradient colors={theme.backgroundGradient} style={styles.gradient}>
      <StatusBar style={theme.statusBarStyle} />
      <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
        <HudHeader
          theme={theme}
          difficulty={board.difficulty}
          remainingMines={getRemainingMines(board)}
          elapsedSeconds={elapsedSeconds}
          bestTimeSeconds={currentBest}
          progressRatio={getCompletionRatio(board)}
          status={board.status}
          onRestart={() => startFreshGame(settings)}
          onOpenSettings={() => setSettingsVisible(true)}
          onOpenStats={() => setStatsVisible(true)}
        />

        <Animated.View
          style={[
            styles.boardStage,
            {
              transform: [{ translateX: shakeAnim }],
            },
          ]}
        >
          <GameBoard
            board={board}
            theme={theme}
            tileZoom={settings.tileZoom}
            burstKey={burstKey}
            burstKind={burstKind}
            onTilePress={handleTilePress}
            onTileLongPress={handleTileLongPress}
          />
        </Animated.View>

        <View style={styles.tipBar}>
          <Text style={[styles.tipText, { color: theme.textSecondary }]}>
            {board.status === 'idle'
              ? '最初のタップは必ず安全！ 周囲3×3が開きます'
              : mode === 'dig'
                ? 'タップで掘削・長押しで旗・数字タップで一括開放'
                : '旗モード中：タップで旗を設置／解除'}
          </Text>
        </View>

        <ControlBar
          theme={theme}
          mode={mode}
          tileZoom={settings.tileZoom}
          disabledHint={board.status === 'won' || board.status === 'lost'}
          onChangeMode={setMode}
          onHint={handleHint}
          onZoomOut={() => handleZoomChange(-0.15)}
          onZoomIn={() => handleZoomChange(0.15)}
          onOpenSettings={() => setSettingsVisible(true)}
        />

        <ResultModal
          visible={resultModalVisible}
          won={board.status === 'won'}
          theme={theme}
          elapsedSeconds={elapsedSeconds}
          bestTimeSeconds={currentBest}
          isNewBestTime={isNewBestTime}
          hintsUsed={board.hintsUsed}
          onPlayAgain={() => startFreshGame(settings)}
          onClose={() => setResultModalVisible(false)}
        />

        <SettingsModal
          visible={settingsVisible}
          theme={theme}
          settings={settings}
          onUpdateSettings={handleUpdateSettings}
          onClose={() => setSettingsVisible(false)}
        />

        <StatsModal
          visible={statsVisible}
          theme={theme}
          stats={stats}
          onResetStats={handleResetStats}
          onClose={() => setStatsVisible(false)}
        />
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  gradient: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  boardStage: {
    flex: 1,
  },
  tipBar: {
    alignItems: 'center',
    paddingVertical: 4,
    paddingHorizontal: 16,
  },
  tipText: {
    fontSize: 11,
    fontWeight: '600',
    opacity: 0.85,
  },
});
