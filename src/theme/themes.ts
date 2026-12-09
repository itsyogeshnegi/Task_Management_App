import type { AppTheme, ThemeMode } from '../types/theme.types';
import { darkColors, lightColors } from './colors';
import { radii, spacing } from './spacing';
import { getTypography } from './typography';

export const createTheme = (mode: ThemeMode, fontsLoaded = true): AppTheme => ({
  mode,
  colors: mode === 'dark' ? darkColors : lightColors,
  spacing,
  radii,
  typography: getTypography(fontsLoaded),
});

export const lightTheme: AppTheme = createTheme('light', true);
export const darkTheme: AppTheme = createTheme('dark', true);
