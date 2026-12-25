import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, View } from 'react-native';

interface ParticleSpec {
  id: number;
  dx: number;
  dy: number;
  size: number;
  color: string;
  rotate: string;
}

interface ParticleOverlayProps {
  /** Incrementing trigger token to fire a new burst. */
  burstKey: number;
  /** 'cascade' for medium sparkle burst, 'victory' for full celebration confetti. */
  kind: 'cascade' | 'victory';
  colors: string[];
}

export function ParticleOverlay({ burstKey, kind, colors }: ParticleOverlayProps) {
  const progress = useRef(new Animated.Value(1)).current;
  const particlesRef = useRef<ParticleSpec[]>([]);

  if (burstKey > 0) {
    const count = kind === 'victory' ? 28 : 12;
    const specs: ParticleSpec[] = [];
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + ((burstKey * 17 + i * 31) % 10) * 0.06;
      const radius = kind === 'victory' ? 90 + ((i * 37) % 110) : 42 + ((i * 23) % 55);
      specs.push({
        id: i,
        dx: Math.cos(angle) * radius,
        dy: Math.sin(angle) * radius - (kind === 'victory' ? 40 : 12),
        size: kind === 'victory' ? 7 + (i % 5) : 5 + (i % 3),
        color: colors[i % colors.length] ?? '#34d399',
        rotate: `${(i * 45) % 360}deg`,
      });
    }
    particlesRef.current = specs;
  }

  useEffect(() => {
    if (burstKey <= 0) {
      return;
    }
    progress.setValue(0);
    Animated.timing(progress, {
      toValue: 1,
      duration: kind === 'victory' ? 950 : 520,
      useNativeDriver: true,
    }).start();
  }, [burstKey, kind, progress]);

  if (burstKey <= 0) {
    return null;
  }

  return (
    <View pointerEvents="none" style={styles.overlay}>
      {particlesRef.current.map((p) => {
        const translateX = progress.interpolate({
          inputRange: [0, 1],
          outputRange: [0, p.dx],
        });
        const translateY = progress.interpolate({
          inputRange: [0, 0.7, 1],
          outputRange: [0, p.dy, p.dy + (kind === 'victory' ? 65 : 18)],
        });
        const opacity = progress.interpolate({
          inputRange: [0, 0.2, 0.85, 1],
          outputRange: [0, 1, 0.9, 0],
        });
        const scale = progress.interpolate({
          inputRange: [0, 0.35, 1],
          outputRange: [0.3, 1.15, 0.4],
        });

        return (
          <Animated.View
            key={`${burstKey}-${p.id}`}
            style={[
              styles.particle,
              {
                width: p.size,
                height: kind === 'victory' ? p.size * 1.4 : p.size,
                borderRadius: kind === 'victory' ? 2 : 99,
                backgroundColor: p.color,
                opacity,
                transform: [{ translateX }, { translateY }, { scale }, { rotate: p.rotate }],
              },
            ]}
          />
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  particle: {
    position: 'absolute',
  },
});
