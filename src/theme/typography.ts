import { Platform } from 'react-native';
import type { ThemeTypography } from '../types/theme.types';

export const getTypography = (fontsLoaded: boolean): ThemeTypography => {
  const fallbackFont = Platform.OS === 'web' ? 'sans-serif' : 'System';

  return {
    fonts: {
      regular: fontsLoaded ? 'Inter_400Regular' : fallbackFont,
      medium: fontsLoaded ? 'Inter_500Medium' : fallbackFont,
      semiBold: fontsLoaded ? 'Inter_600SemiBold' : fallbackFont,
      bold: fontsLoaded ? 'Inter_700Bold' : fallbackFont,
    },
    sizes: {
      xs: 12,
      sm: 13,
      md: 15,
      lg: 17,
      xl: 20,
      xxl: 24,
      display: 30,
    },
    lineHeights: {
      xs: 16,
      sm: 18,
      md: 22,
      lg: 24,
      xl: 28,
      xxl: 32,
      display: 36,
    },
  };
};
