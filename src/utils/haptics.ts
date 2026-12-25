import { Platform } from 'react-native';
import * as Haptics from 'expo-haptics';

export type HapticKind = 'dig' | 'cascade' | 'flag' | 'hint' | 'win' | 'lose';

export function triggerHaptic(kind: HapticKind, enabled: boolean): void {
  if (!enabled || Platform.OS === 'web') {
    return;
  }

  try {
    switch (kind) {
      case 'dig':
        void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        break;
      case 'cascade':
        void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        break;
      case 'flag':
        void Haptics.selectionAsync();
        break;
      case 'hint':
        void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Soft);
        break;
      case 'win':
        void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        break;
      case 'lose':
        void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
        break;
    }
  } catch {
    // Ignore haptic errors on devices without vibrator support
  }
}
