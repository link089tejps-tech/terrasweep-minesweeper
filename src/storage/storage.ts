import AsyncStorage from '@react-native-async-storage/async-storage';
import type { AppSettings, DifficultyId, GameStatsMap, ThemeId } from '../types/game';
import { normalizeBoardConfig } from '../engine/difficulties';
import { createInitialStats } from '../engine/stats';

const SETTINGS_KEY = '@terrasweep/settings_v1';
const STATS_KEY = '@terrasweep/stats_v1';

export const DEFAULT_SETTINGS: AppSettings = {
  theme: 'emerald',
  difficulty: 'beginner',
  customConfig: {
    rows: 12,
    cols: 10,
    mines: 20,
  },
  hapticsEnabled: true,
  longPressToFlag: true,
  chordEnabled: true,
  tileZoom: 1,
};

const VALID_THEMES: ReadonlySet<ThemeId> = new Set(['emerald', 'neon', 'magma']);
const VALID_DIFFICULTIES: ReadonlySet<DifficultyId> = new Set([
  'beginner',
  'intermediate',
  'expert',
  'custom',
]);

export async function loadSettings(): Promise<AppSettings> {
  try {
    const raw = await AsyncStorage.getItem(SETTINGS_KEY);
    if (!raw) {
      return DEFAULT_SETTINGS;
    }
    const parsed = JSON.parse(raw) as Partial<AppSettings>;
    const theme = parsed.theme && VALID_THEMES.has(parsed.theme) ? parsed.theme : DEFAULT_SETTINGS.theme;
    const difficulty =
      parsed.difficulty && VALID_DIFFICULTIES.has(parsed.difficulty)
        ? parsed.difficulty
        : DEFAULT_SETTINGS.difficulty;

    const customConfig = parsed.customConfig
      ? normalizeBoardConfig(parsed.customConfig)
      : DEFAULT_SETTINGS.customConfig;

    const tileZoom =
      typeof parsed.tileZoom === 'number' && Number.isFinite(parsed.tileZoom)
        ? Math.min(1.5, Math.max(0.8, parsed.tileZoom))
        : DEFAULT_SETTINGS.tileZoom;

    return {
      theme,
      difficulty,
      customConfig,
      hapticsEnabled:
        typeof parsed.hapticsEnabled === 'boolean'
          ? parsed.hapticsEnabled
          : DEFAULT_SETTINGS.hapticsEnabled,
      longPressToFlag:
        typeof parsed.longPressToFlag === 'boolean'
          ? parsed.longPressToFlag
          : DEFAULT_SETTINGS.longPressToFlag,
      chordEnabled:
        typeof parsed.chordEnabled === 'boolean'
          ? parsed.chordEnabled
          : DEFAULT_SETTINGS.chordEnabled,
      tileZoom,
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export async function saveSettings(settings: AppSettings): Promise<void> {
  try {
    await AsyncStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // Ignore storage write errors gracefully
  }
}

export async function loadStats(): Promise<GameStatsMap> {
  const fallback = createInitialStats();
  try {
    const raw = await AsyncStorage.getItem(STATS_KEY);
    if (!raw) {
      return fallback;
    }
    const parsed = JSON.parse(raw) as Partial<GameStatsMap>;
    const difficulties: DifficultyId[] = ['beginner', 'intermediate', 'expert', 'custom'];
    const merged: GameStatsMap = { ...fallback };

    for (const diff of difficulties) {
      const entry = parsed[diff];
      if (entry && typeof entry === 'object') {
        merged[diff] = {
          gamesPlayed: typeof entry.gamesPlayed === 'number' ? Math.max(0, entry.gamesPlayed) : 0,
          gamesWon: typeof entry.gamesWon === 'number' ? Math.max(0, entry.gamesWon) : 0,
          bestTimeSeconds:
            typeof entry.bestTimeSeconds === 'number' && entry.bestTimeSeconds >= 0
              ? entry.bestTimeSeconds
              : null,
          currentStreak:
            typeof entry.currentStreak === 'number' ? Math.max(0, entry.currentStreak) : 0,
          bestStreak: typeof entry.bestStreak === 'number' ? Math.max(0, entry.bestStreak) : 0,
        };
      }
    }
    return merged;
  } catch {
    return fallback;
  }
}

export async function saveStats(stats: GameStatsMap): Promise<void> {
  try {
    await AsyncStorage.setItem(STATS_KEY, JSON.stringify(stats));
  } catch {
    // Ignore storage write errors gracefully
  }
}
