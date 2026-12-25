import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { InteractionMode } from '../types/game';
import type { GameTheme } from '../theme/themes';
import { FlagSvg, ShovelSvg, SlidersSvg, SparkleHintSvg } from './icons/GameIcons';

interface ControlBarProps {
  theme: GameTheme;
  mode: InteractionMode;
  tileZoom: number;
  disabledHint: boolean;
  onChangeMode: (mode: InteractionMode) => void;
  onHint: () => void;
  onZoomOut: () => void;
  onZoomIn: () => void;
  onOpenSettings: () => void;
}

export function ControlBar({
  theme,
  mode,
  tileZoom,
  disabledHint,
  onChangeMode,
  onHint,
  onZoomOut,
  onZoomIn,
  onOpenSettings,
}: ControlBarProps) {
  const isDig = mode === 'dig';

  return (
    <View
      style={[
        styles.bar,
        {
          backgroundColor: theme.surface,
          borderColor: theme.surfaceBorder,
        },
      ]}
    >
      {/* Primary thumb-friendly Dig / Flag segmented switch */}
      <View
        style={[
          styles.modeSwitch,
          {
            backgroundColor: theme.boardInner,
            borderColor: theme.surfaceBorder,
          },
        ]}
      >
        <Pressable
          onPress={() => onChangeMode('dig')}
          accessibilityRole="button"
          accessibilityLabel="掘るモード"
          style={[
            styles.modePill,
            isDig && {
              backgroundColor: theme.accent,
            },
          ]}
        >
          <ShovelSvg size={18} color={isDig ? theme.accentText : theme.textSecondary} />
          <Text
            style={[
              styles.modeText,
              { color: isDig ? theme.accentText : theme.textSecondary },
            ]}
          >
            掘る
          </Text>
        </Pressable>

        <Pressable
          onPress={() => onChangeMode('flag')}
          accessibilityRole="button"
          accessibilityLabel="旗モード"
          style={[
            styles.modePill,
            !isDig && {
              backgroundColor: theme.flagPrimary,
            },
          ]}
        >
          <FlagSvg size={18} theme={theme} />
          <Text
            style={[
              styles.modeText,
              { color: !isDig ? '#ffffff' : theme.textSecondary },
            ]}
          >
            旗
          </Text>
        </Pressable>
      </View>

      {/* Secondary actions: Hint, Zoom -/+, Settings */}
      <View style={styles.actions}>
        <Pressable
          onPress={onHint}
          disabled={disabledHint}
          accessibilityRole="button"
          accessibilityLabel="ヒントを表示"
          style={({ pressed }) => [
            styles.iconBtn,
            {
              backgroundColor: theme.surfaceElevated,
              borderColor: theme.surfaceBorder,
              opacity: disabledHint ? 0.4 : pressed ? 0.8 : 1,
            },
          ]}
        >
          <SparkleHintSvg size={19} color={theme.warning} />
        </Pressable>

        <View
          style={[
            styles.zoomGroup,
            {
              backgroundColor: theme.surfaceElevated,
              borderColor: theme.surfaceBorder,
            },
          ]}
        >
          <Pressable
            onPress={onZoomOut}
            disabled={tileZoom <= 0.85}
            style={styles.zoomBtn}
            accessibilityLabel="縮小"
          >
            <Text
              style={[
                styles.zoomSymbol,
                {
                  color: tileZoom <= 0.85 ? theme.textSecondary : theme.textPrimary,
                  opacity: tileZoom <= 0.85 ? 0.4 : 1,
                },
              ]}
            >
              −
            </Text>
          </Pressable>
          <Pressable
            onPress={onZoomIn}
            disabled={tileZoom >= 1.45}
            style={styles.zoomBtn}
            accessibilityLabel="拡大"
          >
            <Text
              style={[
                styles.zoomSymbol,
                {
                  color: tileZoom >= 1.45 ? theme.textSecondary : theme.textPrimary,
                  opacity: tileZoom >= 1.45 ? 0.4 : 1,
                },
              ]}
            >
              +
            </Text>
          </Pressable>
        </View>

        <Pressable
          onPress={onOpenSettings}
          accessibilityRole="button"
          accessibilityLabel="設定とテーマ"
          style={({ pressed }) => [
            styles.iconBtn,
            {
              backgroundColor: theme.surfaceElevated,
              borderColor: theme.surfaceBorder,
              opacity: pressed ? 0.8 : 1,
            },
          ]}
        >
          <SlidersSvg size={19} color={theme.textPrimary} />
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    marginHorizontal: 14,
    marginBottom: 10,
    padding: 8,
    borderRadius: 20,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  modeSwitch: {
    flexDirection: 'row',
    padding: 3,
    borderRadius: 14,
    borderWidth: 1,
    gap: 4,
  },
  modePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 11,
  },
  modeText: {
    fontSize: 13,
    fontWeight: '800',
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  zoomGroup: {
    flexDirection: 'row',
    borderRadius: 12,
    borderWidth: 1,
    overflow: 'hidden',
  },
  zoomBtn: {
    width: 34,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  zoomSymbol: {
    fontSize: 18,
    fontWeight: '800',
  },
});
