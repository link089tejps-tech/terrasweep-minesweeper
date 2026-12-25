import type { ThemeId } from '../types/game';

export interface GameTheme {
  id: ThemeId;
  name: string;
  tagline: string;
  statusBarStyle: 'light' | 'dark';
  backgroundGradient: [string, string, string];
  surface: string;
  surfaceElevated: string;
  surfaceBorder: string;
  boardFrame: string;
  boardInner: string;
  textPrimary: string;
  textSecondary: string;
  accent: string;
  accentGlow: string;
  accentText: string;
  danger: string;
  success: string;
  warning: string;
  /** Unrevealed tile checkerboard colors (3D beveled top + bottom lip). */
  tileHiddenLight: string;
  tileHiddenDark: string;
  tileHiddenHighlight: string;
  tileHiddenShadow: string;
  /** Revealed tile checkerboard colors. */
  tileRevealedLight: string;
  tileRevealedDark: string;
  tileRevealedBorder: string;
  /** Exploded mine tile background. */
  tileExplodedBg: string;
  /** Hint pulse border/glow color. */
  tileHintGlow: string;
  /** Flag & mine palette for custom SVG artwork. */
  flagPrimary: string;
  flagSecondary: string;
  flagPole: string;
  mineBody: string;
  mineCore: string;
  mineSpikes: string;
  /** Crisp number colors for adjacent mine counts 1..8. */
  numberColors: Record<number, string>;
  /** Confetti / cascade particle colors. */
  particleColors: string[];
}

export const GAME_THEMES: Record<ThemeId, GameTheme> = {
  emerald: {
    id: 'emerald',
    name: 'エメラルド草原',
    tagline: '立体芝生タイルとクリスタル旗の王道グラフィック',
    statusBarStyle: 'light',
    backgroundGradient: ['#062c24', '#0b4437', '#051f1a'],
    surface: 'rgba(12, 54, 44, 0.88)',
    surfaceElevated: 'rgba(18, 72, 58, 0.96)',
    surfaceBorder: 'rgba(110, 231, 183, 0.24)',
    boardFrame: '#113a2f',
    boardInner: '#0a241d',
    textPrimary: '#ecfdf5',
    textSecondary: '#a7f3d0',
    accent: '#34d399',
    accentGlow: 'rgba(52, 211, 153, 0.35)',
    accentText: '#052e16',
    danger: '#fb7185',
    success: '#4ade80',
    warning: '#fbbf24',
    tileHiddenLight: '#4ade80',
    tileHiddenDark: '#22c55e',
    tileHiddenHighlight: 'rgba(255, 255, 255, 0.38)',
    tileHiddenShadow: '#15803d',
    tileRevealedLight: '#f4e6cc',
    tileRevealedDark: '#ead7b5',
    tileRevealedBorder: 'rgba(146, 114, 72, 0.28)',
    tileExplodedBg: '#ef4444',
    tileHintGlow: '#fde047',
    flagPrimary: '#f43f5e',
    flagSecondary: '#fda4af',
    flagPole: '#f8fafc',
    mineBody: '#1e293b',
    mineCore: '#fb7185',
    mineSpikes: '#334155',
    numberColors: {
      1: '#2563eb',
      2: '#15803d',
      3: '#dc2626',
      4: '#7c3aed',
      5: '#b45309',
      6: '#0d9488',
      7: '#1e293b',
      8: '#475569',
    },
    particleColors: ['#4ade80', '#fde047', '#38bdf8', '#fb7185', '#f9a8d4'],
  },
  neon: {
    id: 'neon',
    name: 'サイバーネオン',
    tagline: '漆黒のグリッドにシアンとマゼンタが光るSFデザイン',
    statusBarStyle: 'light',
    backgroundGradient: ['#050816', '#0d1330', '#140c2e'],
    surface: 'rgba(15, 23, 56, 0.88)',
    surfaceElevated: 'rgba(24, 34, 78, 0.96)',
    surfaceBorder: 'rgba(56, 189, 248, 0.28)',
    boardFrame: '#0f173a',
    boardInner: '#060a1f',
    textPrimary: '#f0f9ff',
    textSecondary: '#7dd3fc',
    accent: '#22d3ee',
    accentGlow: 'rgba(34, 211, 238, 0.42)',
    accentText: '#082f49',
    danger: '#f43f5e',
    success: '#2dd4bf',
    warning: '#facc15',
    tileHiddenLight: '#1e2b58',
    tileHiddenDark: '#172248',
    tileHiddenHighlight: 'rgba(56, 189, 248, 0.35)',
    tileHiddenShadow: '#0a1026',
    tileRevealedLight: '#0c132c',
    tileRevealedDark: '#090f24',
    tileRevealedBorder: 'rgba(56, 189, 248, 0.16)',
    tileExplodedBg: '#be123c',
    tileHintGlow: '#22d3ee',
    flagPrimary: '#e879f9',
    flagSecondary: '#f5d0fe',
    flagPole: '#38bdf8',
    mineBody: '#1e1b4b',
    mineCore: '#f43f5e',
    mineSpikes: '#fb7185',
    numberColors: {
      1: '#38bdf8',
      2: '#34d399',
      3: '#fb7185',
      4: '#c084fc',
      5: '#fbbf24',
      6: '#2dd4bf',
      7: '#f472b6',
      8: '#cbd5e1',
    },
    particleColors: ['#22d3ee', '#e879f9', '#818cf8', '#34d399', '#fb7185'],
  },
  magma: {
    id: 'magma',
    name: '古代遺跡マグマ',
    tagline: '玄武岩の石板と灼熱のオーブが彩るアドベンチャー調',
    statusBarStyle: 'light',
    backgroundGradient: ['#1c110c', '#2e1a12', '#170d0a'],
    surface: 'rgba(46, 28, 20, 0.90)',
    surfaceElevated: 'rgba(64, 38, 26, 0.96)',
    surfaceBorder: 'rgba(251, 146, 60, 0.28)',
    boardFrame: '#331f16',
    boardInner: '#1b100b',
    textPrimary: '#fff7ed',
    textSecondary: '#fdba74',
    accent: '#fb923c',
    accentGlow: 'rgba(251, 146, 60, 0.38)',
    accentText: '#431407',
    danger: '#ef4444',
    success: '#a3e635',
    warning: '#facc15',
    tileHiddenLight: '#6b4c3b',
    tileHiddenDark: '#593d2f',
    tileHiddenHighlight: 'rgba(254, 215, 170, 0.32)',
    tileHiddenShadow: '#342219',
    tileRevealedLight: '#2c201b',
    tileRevealedDark: '#241915',
    tileRevealedBorder: 'rgba(251, 146, 60, 0.16)',
    tileExplodedBg: '#dc2626',
    tileHintGlow: '#facc15',
    flagPrimary: '#facc15',
    flagSecondary: '#fef08a',
    flagPole: '#fed7aa',
    mineBody: '#292524',
    mineCore: '#f97316',
    mineSpikes: '#ef4444',
    numberColors: {
      1: '#60a5fa',
      2: '#a3e635',
      3: '#f87171',
      4: '#e879f9',
      5: '#fbbf24',
      6: '#2dd4bf',
      7: '#fdba74',
      8: '#d6d3d1',
    },
    particleColors: ['#fb923c', '#facc15', '#f87171', '#fde68a', '#a3e635'],
  },
};

export const THEME_LIST: GameTheme[] = [
  GAME_THEMES.emerald,
  GAME_THEMES.neon,
  GAME_THEMES.magma,
];
