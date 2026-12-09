import { Platform, type ViewStyle } from 'react-native';
import type { ThemeMode } from '../types/theme.types';

export function getCardShadow(mode: ThemeMode): ViewStyle {
  if (Platform.OS === 'web') {
    return {
      boxShadow:
        mode === 'dark'
          ? '0px 4px 16px rgba(2, 6, 23, 0.35)'
          : '0px 2px 10px rgba(15, 23, 42, 0.05)',
    } as ViewStyle;
  }

  if (Platform.OS === 'android') {
    return {
      elevation: mode === 'dark' ? 3 : 2,
    };
  }

  return {
    shadowColor: mode === 'dark' ? '#020617' : '#0F172A',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: mode === 'dark' ? 0.32 : 0.06,
    shadowRadius: 8,
  };
}

export function getElevatedShadow(mode: ThemeMode): ViewStyle {
  if (Platform.OS === 'web') {
    return {
      boxShadow:
        mode === 'dark'
          ? '0px 12px 32px rgba(2, 6, 23, 0.6)'
          : '0px 12px 28px rgba(15, 23, 42, 0.12)',
    } as ViewStyle;
  }

  if (Platform.OS === 'android') {
    return {
      elevation: 8,
    };
  }

  return {
    shadowColor: '#020617',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: mode === 'dark' ? 0.45 : 0.14,
    shadowRadius: 18,
  };
}
