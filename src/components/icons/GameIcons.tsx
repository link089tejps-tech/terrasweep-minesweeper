import React from 'react';
import Svg, {
  Circle,
  Defs,
  G,
  Line,
  LinearGradient as SvgLinearGradient,
  Path,
  RadialGradient,
  Rect,
  Stop,
} from 'react-native-svg';
import type { GameTheme } from '../../theme/themes';

interface IconSizeProps {
  size?: number;
  color?: string;
}

interface ThemedIconProps {
  size?: number;
  theme: GameTheme;
  exploded?: boolean;
}

/**
 * Custom vector spiked mine / plasma core / magma orb styled dynamically per theme.
 */
export function MineSvg({ size = 24, theme, exploded = false }: ThemedIconProps) {
  const coreColor = exploded ? '#fef08a' : theme.mineCore;
  const spikeColor = exploded ? '#fee2e2' : theme.mineSpikes;
  const bodyColor = exploded ? '#7f1d1d' : theme.mineBody;

  return (
    <Svg width={size} height={size} viewBox="0 0 32 32">
      <Defs>
        <RadialGradient id="mineOrb" cx="38%" cy="35%" r="65%">
          <Stop offset="0%" stopColor={coreColor} stopOpacity="1" />
          <Stop offset="48%" stopColor={bodyColor} stopOpacity="1" />
          <Stop offset="100%" stopColor="#090d16" stopOpacity="1" />
        </RadialGradient>
      </Defs>
      {/* 8 radial spikes */}
      <G stroke={spikeColor} strokeWidth={2.6} strokeLinecap="round">
        <Line x1="16" y1="3" x2="16" y2="29" />
        <Line x1="3" y1="16" x2="29" y2="16" />
        <Line x1="6.8" y1="6.8" x2="25.2" y2="25.2" />
        <Line x1="25.2" y1="6.8" x2="6.8" y2="25.2" />
      </G>
      {/* Main spherical hull */}
      <Circle cx="16" cy="16" r="9.2" fill="url(#mineOrb)" stroke={spikeColor} strokeWidth="1.2" />
      {/* Glowing energy core */}
      <Circle cx="16" cy="16" r="3.4" fill={coreColor} opacity={0.95} />
      {/* Specular highlight */}
      <Circle cx="12.6" cy="12.4" r="1.9" fill="#ffffff" opacity={0.65} />
    </Svg>
  );
}

/**
 * Custom vector waving banner flag styled dynamically per theme.
 */
export function FlagSvg({ size = 24, theme }: ThemedIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 32 32">
      <Defs>
        <SvgLinearGradient id="flagGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <Stop offset="0%" stopColor={theme.flagSecondary} />
          <Stop offset="100%" stopColor={theme.flagPrimary} />
        </SvgLinearGradient>
      </Defs>
      {/* Ground pedestal */}
      <Path
        d="M7 26.5 C7 24.5, 11 23.5, 16 23.5 C21 23.5, 25 24.5, 25 26.5 Z"
        fill={theme.flagPole}
        opacity={0.85}
      />
      {/* Pole */}
      <Rect x="10.2" y="5" width="2.6" height="19.5" rx="1.3" fill={theme.flagPole} />
      {/* Finial orb */}
      <Circle cx="11.5" cy="5.2" r="2.1" fill={theme.flagSecondary} />
      {/* Waving flag cloth */}
      <Path
        d="M12.5 6.4 C17.5 5.2, 21.5 9.2, 26.5 7.5 L24.5 13.5 L26.8 18.2 C21.5 19.6, 17.5 16.0, 12.5 17.2 Z"
        fill="url(#flagGrad)"
      />
      {/* Highlight stripe */}
      <Path
        d="M14.2 9.2 C17.5 8.6, 20.5 10.8, 23.8 10.0"
        stroke="#ffffff"
        strokeWidth="1.2"
        strokeLinecap="round"
        opacity={0.55}
        fill="none"
      />
    </Svg>
  );
}

/**
 * Wrong-flag cross overlay shown at loss.
 */
export function WrongFlagXSvg({ size = 24 }: IconSizeProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 32 32">
      <Line x1="6" y1="6" x2="26" y2="26" stroke="#ef4444" strokeWidth="3.6" strokeLinecap="round" />
      <Line x1="26" y1="6" x2="6" y2="26" stroke="#ef4444" strokeWidth="3.6" strokeLinecap="round" />
    </Svg>
  );
}

/**
 * Pickaxe / shovel icon for Dig mode toggle.
 */
export function ShovelSvg({ size = 20, color = '#ffffff' }: IconSizeProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M14.5 3.5L20.5 9.5L15 15C13.8 16.2 11.9 16.2 10.7 15L9 13.3C7.8 12.1 7.8 10.2 9 9L14.5 3.5Z"
        fill={color}
        opacity={0.92}
      />
      <Path
        d="M9.8 14.2L4.2 19.8"
        stroke={color}
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <Path
        d="M3.2 18.4L5.6 20.8"
        stroke={color}
        strokeWidth="2.4"
        strokeLinecap="round"
      />
    </Svg>
  );
}

export function SparkleHintSvg({ size = 20, color = '#fde047' }: IconSizeProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M12 2L14.6 9.4L22 12L14.6 14.6L12 22L9.4 14.6L2 12L9.4 9.4L12 2Z"
        fill={color}
      />
    </Svg>
  );
}

export function TrophySvg({ size = 20, color = '#fbbf24' }: IconSizeProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M7 4H17V10C17 12.8 14.8 15 12 15C9.2 15 7 12.8 7 10V4Z"
        fill={color}
      />
      <Path
        d="M7 6H4.5C4.5 9 5.5 11 7.5 11.5M17 6H19.5C19.5 9 18.5 11 16.5 11.5"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
      />
      <Rect x="10.8" y="14.5" width="2.4" height="3.8" fill={color} />
      <Rect x="7.5" y="18.2" width="9" height="2.4" rx="1.2" fill={color} />
    </Svg>
  );
}

export function SlidersSvg({ size = 20, color = '#ffffff' }: IconSizeProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Line x1="4" y1="6" x2="20" y2="6" stroke={color} strokeWidth="2" strokeLinecap="round" />
      <Circle cx="9" cy="6" r="2.4" fill={color} />
      <Line x1="4" y1="12" x2="20" y2="12" stroke={color} strokeWidth="2" strokeLinecap="round" />
      <Circle cx="15.5" cy="12" r="2.4" fill={color} />
      <Line x1="4" y1="18" x2="20" y2="18" stroke={color} strokeWidth="2" strokeLinecap="round" />
      <Circle cx="10.5" cy="18" r="2.4" fill={color} />
    </Svg>
  );
}

export function RestartSvg({ size = 20, color = '#ffffff' }: IconSizeProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M4.5 12A7.5 7.5 0 1 1 6.7 17.3"
        stroke={color}
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <Path
        d="M4.5 6.5V12H10"
        stroke={color}
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function TimerClockSvg({ size = 18, color = '#ffffff' }: IconSizeProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx="12" cy="13" r="8" stroke={color} strokeWidth="2.2" />
      <Path d="M12 9V13L15 15" stroke={color} strokeWidth="2.2" strokeLinecap="round" />
      <Line x1="9" y1="2.5" x2="15" y2="2.5" stroke={color} strokeWidth="2.2" strokeLinecap="round" />
    </Svg>
  );
}
