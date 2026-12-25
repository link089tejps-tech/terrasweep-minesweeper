import React from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from 'react-native';
import type { AppSettings, BoardConfig, DifficultyId, ThemeId } from '../types/game';
import { THEME_LIST, type GameTheme } from '../theme/themes';
import {
  CUSTOM_LIMITS,
  DIFFICULTY_LIST,
  getMaxMines,
  normalizeBoardConfig,
} from '../engine/difficulties';

interface SettingsModalProps {
  visible: boolean;
  theme: GameTheme;
  settings: AppSettings;
  onUpdateSettings: (partial: Partial<AppSettings>, restartBoard?: boolean) => void;
  onClose: () => void;
}

interface StepperRowProps {
  label: string;
  value: number;
  min: number;
  max: number;
  theme: GameTheme;
  onChange: (next: number) => void;
}

function StepperRow({ label, value, min, max, theme, onChange }: StepperRowProps) {
  return (
    <View style={styles.stepperRow}>
      <Text style={[styles.stepperLabel, { color: theme.textPrimary }]}>{label}</Text>
      <View style={styles.stepperControls}>
        <Pressable
          onPress={() => onChange(Math.max(min, value - 1))}
          style={[
            styles.stepperBtn,
            { backgroundColor: theme.surface, borderColor: theme.surfaceBorder },
          ]}
        >
          <Text style={[styles.stepperBtnText, { color: theme.textPrimary }]}>−</Text>
        </Pressable>
        <Text style={[styles.stepperVal, { color: theme.accent }]}>{value}</Text>
        <Pressable
          onPress={() => onChange(Math.min(max, value + 1))}
          style={[
            styles.stepperBtn,
            { backgroundColor: theme.surface, borderColor: theme.surfaceBorder },
          ]}
        >
          <Text style={[styles.stepperBtnText, { color: theme.textPrimary }]}>+</Text>
        </Pressable>
      </View>
    </View>
  );
}

export function SettingsModal({
  visible,
  theme,
  settings,
  onUpdateSettings,
  onClose,
}: SettingsModalProps) {
  const handleSelectDifficulty = (difficulty: DifficultyId) => {
    onUpdateSettings({ difficulty }, true);
  };

  const handleSelectTheme = (themeId: ThemeId) => {
    onUpdateSettings({ theme: themeId }, false);
  };

  const handleCustomChange = (patch: Partial<BoardConfig>) => {
    const nextConfig = normalizeBoardConfig({
      ...settings.customConfig,
      ...patch,
    });
    onUpdateSettings({ difficulty: 'custom', customConfig: nextConfig }, true);
  };

  const maxMines = getMaxMines(settings.customConfig.rows, settings.customConfig.cols);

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
            <Text style={[styles.title, { color: theme.textPrimary }]}>テーマ・設定</Text>
            <Pressable
              onPress={onClose}
              style={[styles.closeBtn, { backgroundColor: theme.surface }]}
            >
              <Text style={[styles.closeText, { color: theme.textPrimary }]}>閉じる</Text>
            </Pressable>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
            {/* Visual Theme Selector */}
            <Text style={[styles.sectionTitle, { color: theme.textSecondary }]}>
              グラフィックテーマ
            </Text>
            <View style={styles.themeGrid}>
              {THEME_LIST.map((item) => {
                const selected = item.id === settings.theme;
                return (
                  <Pressable
                    key={item.id}
                    onPress={() => handleSelectTheme(item.id)}
                    style={[
                      styles.themeCard,
                      {
                        backgroundColor: item.boardFrame,
                        borderColor: selected ? item.accent : item.surfaceBorder,
                        borderWidth: selected ? 2.5 : 1,
                      },
                    ]}
                  >
                    <View style={styles.swatchRow}>
                      <View
                        style={[styles.swatchTile, { backgroundColor: item.tileHiddenLight }]}
                      />
                      <View
                        style={[styles.swatchTile, { backgroundColor: item.tileHiddenDark }]}
                      />
                      <View
                        style={[styles.swatchTile, { backgroundColor: item.tileRevealedLight }]}
                      />
                      <View style={[styles.swatchTile, { backgroundColor: item.flagPrimary }]} />
                    </View>
                    <Text style={[styles.themeName, { color: item.textPrimary }]}>{item.name}</Text>
                    <Text style={[styles.themeTagline, { color: item.textSecondary }]}>
                      {item.tagline}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            {/* Difficulty Presets */}
            <Text style={[styles.sectionTitle, { color: theme.textSecondary }]}>難易度</Text>
            <View style={styles.diffList}>
              {DIFFICULTY_LIST.map((preset) => {
                const selected = settings.difficulty === preset.id;
                return (
                  <Pressable
                    key={preset.id}
                    onPress={() => handleSelectDifficulty(preset.id)}
                    style={[
                      styles.diffCard,
                      {
                        backgroundColor: selected ? theme.accentGlow : theme.boardInner,
                        borderColor: selected ? theme.accent : theme.surfaceBorder,
                      },
                    ]}
                  >
                    <View style={styles.diffLeft}>
                      <View style={[styles.diffBadge, { backgroundColor: preset.badgeColor }]} />
                      <View>
                        <Text style={[styles.diffTitle, { color: theme.textPrimary }]}>
                          {preset.label}
                        </Text>
                        <Text style={[styles.diffSub, { color: theme.textSecondary }]}>
                          {preset.subtitle}
                        </Text>
                      </View>
                    </View>
                    {selected ? (
                      <Text style={[styles.selectedTag, { color: theme.accent }]}>選択中</Text>
                    ) : null}
                  </Pressable>
                );
              })}

              {/* Custom Board Card */}
              <Pressable
                onPress={() => handleSelectDifficulty('custom')}
                style={[
                  styles.diffCard,
                  {
                    backgroundColor:
                      settings.difficulty === 'custom' ? theme.accentGlow : theme.boardInner,
                    borderColor:
                      settings.difficulty === 'custom' ? theme.accent : theme.surfaceBorder,
                  },
                ]}
              >
                <View style={styles.diffLeft}>
                  <View style={[styles.diffBadge, { backgroundColor: '#a855f7' }]} />
                  <View>
                    <Text style={[styles.diffTitle, { color: theme.textPrimary }]}>カスタム</Text>
                    <Text style={[styles.diffSub, { color: theme.textSecondary }]}>
                      {settings.customConfig.rows} × {settings.customConfig.cols}・地雷{' '}
                      {settings.customConfig.mines}
                    </Text>
                  </View>
                </View>
                {settings.difficulty === 'custom' ? (
                  <Text style={[styles.selectedTag, { color: theme.accent }]}>選択中</Text>
                ) : null}
              </Pressable>

              {settings.difficulty === 'custom' ? (
                <View
                  style={[
                    styles.customBox,
                    { backgroundColor: theme.boardInner, borderColor: theme.surfaceBorder },
                  ]}
                >
                  <StepperRow
                    label="行数 (縦)"
                    value={settings.customConfig.rows}
                    min={CUSTOM_LIMITS.minRows}
                    max={CUSTOM_LIMITS.maxRows}
                    theme={theme}
                    onChange={(rows) => handleCustomChange({ rows })}
                  />
                  <StepperRow
                    label="列数 (横)"
                    value={settings.customConfig.cols}
                    min={CUSTOM_LIMITS.minCols}
                    max={CUSTOM_LIMITS.maxCols}
                    theme={theme}
                    onChange={(cols) => handleCustomChange({ cols })}
                  />
                  <StepperRow
                    label="地雷数"
                    value={settings.customConfig.mines}
                    min={CUSTOM_LIMITS.minMines}
                    max={maxMines}
                    theme={theme}
                    onChange={(mines) => handleCustomChange({ mines })}
                  />
                </View>
              ) : null}
            </View>

            {/* Gameplay Controls */}
            <Text style={[styles.sectionTitle, { color: theme.textSecondary }]}>操作・演出</Text>
            <View
              style={[
                styles.toggleCard,
                { backgroundColor: theme.boardInner, borderColor: theme.surfaceBorder },
              ]}
            >
              <View style={styles.toggleRow}>
                <View style={styles.toggleTextWrap}>
                  <Text style={[styles.toggleTitle, { color: theme.textPrimary }]}>
                    ハプティクス振動
                  </Text>
                  <Text style={[styles.toggleSub, { color: theme.textSecondary }]}>
                    掘削・旗立て・クリア時の心地よい振動フィードバック
                  </Text>
                </View>
                <Switch
                  value={settings.hapticsEnabled}
                  onValueChange={(hapticsEnabled) => onUpdateSettings({ hapticsEnabled })}
                  trackColor={{ false: '#334155', true: theme.accent }}
                />
              </View>

              <View style={[styles.divider, { backgroundColor: theme.surfaceBorder }]} />

              <View style={styles.toggleRow}>
                <View style={styles.toggleTextWrap}>
                  <Text style={[styles.toggleTitle, { color: theme.textPrimary }]}>
                    長押しで旗を立てる
                  </Text>
                  <Text style={[styles.toggleSub, { color: theme.textSecondary }]}>
                    掘るモードのまま長押しで素早く旗を切り替え
                  </Text>
                </View>
                <Switch
                  value={settings.longPressToFlag}
                  onValueChange={(longPressToFlag) => onUpdateSettings({ longPressToFlag })}
                  trackColor={{ false: '#334155', true: theme.accent }}
                />
              </View>

              <View style={[styles.divider, { backgroundColor: theme.surfaceBorder }]} />

              <View style={styles.toggleRow}>
                <View style={styles.toggleTextWrap}>
                  <Text style={[styles.toggleTitle, { color: theme.textPrimary }]}>
                    数字タップで周囲一括開放
                  </Text>
                  <Text style={[styles.toggleSub, { color: theme.textSecondary }]}>
                    周囲の旗数が数字と一致したとき残りの安全マスを一括展開
                  </Text>
                </View>
                <Switch
                  value={settings.chordEnabled}
                  onValueChange={(chordEnabled) => onUpdateSettings({ chordEnabled })}
                  trackColor={{ false: '#334155', true: theme.accent }}
                />
              </View>
            </View>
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
    maxHeight: '86%',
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
  content: {
    gap: 12,
    paddingBottom: 20,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 0.6,
    marginTop: 6,
  },
  themeGrid: {
    gap: 10,
  },
  themeCard: {
    padding: 12,
    borderRadius: 16,
    gap: 6,
  },
  swatchRow: {
    flexDirection: 'row',
    gap: 6,
  },
  swatchTile: {
    width: 24,
    height: 14,
    borderRadius: 4,
  },
  themeName: {
    fontSize: 15,
    fontWeight: '900',
  },
  themeTagline: {
    fontSize: 12,
    fontWeight: '600',
  },
  diffList: {
    gap: 8,
  },
  diffCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 12,
    borderRadius: 14,
    borderWidth: 1.2,
  },
  diffLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  diffBadge: {
    width: 10,
    height: 28,
    borderRadius: 99,
  },
  diffTitle: {
    fontSize: 15,
    fontWeight: '800',
  },
  diffSub: {
    fontSize: 12,
    fontWeight: '600',
  },
  selectedTag: {
    fontSize: 12,
    fontWeight: '900',
  },
  customBox: {
    padding: 12,
    borderRadius: 14,
    borderWidth: 1,
    gap: 10,
  },
  stepperRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  stepperLabel: {
    fontSize: 14,
    fontWeight: '700',
  },
  stepperControls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  stepperBtn: {
    width: 34,
    height: 34,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepperBtnText: {
    fontSize: 18,
    fontWeight: '800',
  },
  stepperVal: {
    width: 34,
    textAlign: 'center',
    fontSize: 16,
    fontWeight: '900',
    fontVariant: ['tabular-nums'],
  },
  toggleCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 12,
    gap: 12,
  },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  toggleTextWrap: {
    flex: 1,
    gap: 2,
  },
  toggleTitle: {
    fontSize: 14,
    fontWeight: '800',
  },
  toggleSub: {
    fontSize: 11,
    fontWeight: '600',
  },
  divider: {
    height: 1,
  },
});
