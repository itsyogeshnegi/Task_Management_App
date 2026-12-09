import { Platform } from 'react-native';
import * as Haptics from 'expo-haptics';

export async function triggerLightHaptic(): Promise<void> {
  if (Platform.OS === 'web') {
    return;
  }
  try {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  } catch {
    // Haptics may not be supported on simulators or certain devices.
  }
}

export async function triggerSuccessHaptic(): Promise<void> {
  if (Platform.OS === 'web') {
    return;
  }
  try {
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  } catch {
    // Gracefully ignore unsupported haptic calls.
  }
}

export async function triggerSelectionHaptic(): Promise<void> {
  if (Platform.OS === 'web') {
    return;
  }
  try {
    await Haptics.selectionAsync();
  } catch {
    // Gracefully ignore unsupported haptic calls.
  }
}
