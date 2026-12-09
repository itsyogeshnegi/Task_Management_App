import React, {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { useColorScheme } from 'react-native';
import { ThemeProvider as StyledThemeProvider } from 'styled-components/native';
import { loadThemePreference, saveThemePreference } from '../services/storage';
import { createTheme } from '../theme/themes';
import type { ThemeContextValue, ThemeMode } from '../types/theme.types';

export const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

interface ThemeProviderProps {
  children: ReactNode;
  fontsLoaded?: boolean;
}

export function ThemeProvider({ children, fontsLoaded = true }: ThemeProviderProps) {
  const systemScheme = useColorScheme();
  const [savedMode, setSavedMode] = useState<ThemeMode | null>(null);
  const [isThemeReady, setIsThemeReady] = useState(false);

  useEffect(() => {
    let active = true;

    async function hydrateTheme() {
      const result = await loadThemePreference();
      if (!active) {
        return;
      }

      if (result.ok && result.data) {
        setSavedMode(result.data);
      }
      setIsThemeReady(true);
    }

    void hydrateTheme();

    return () => {
      active = false;
    };
  }, []);

  const mode: ThemeMode = savedMode ?? (systemScheme === 'dark' ? 'dark' : 'light');

  const setThemeMode = useCallback((nextMode: ThemeMode) => {
    setSavedMode(nextMode);
    void saveThemePreference(nextMode);
  }, []);

  const toggleTheme = useCallback(() => {
    setSavedMode((prev) => {
      const current: ThemeMode = prev ?? (systemScheme === 'dark' ? 'dark' : 'light');
      const next: ThemeMode = current === 'dark' ? 'light' : 'dark';
      void saveThemePreference(next);
      return next;
    });
  }, [systemScheme]);

  const theme = useMemo(() => createTheme(mode, fontsLoaded), [fontsLoaded, mode]);

  const value = useMemo<ThemeContextValue>(
    () => ({
      theme,
      mode,
      isDark: mode === 'dark',
      isThemeReady,
      toggleTheme,
      setThemeMode,
    }),
    [isThemeReady, mode, setThemeMode, theme, toggleTheme]
  );

  return (
    <ThemeContext.Provider value={value}>
      <StyledThemeProvider theme={theme}>{children}</StyledThemeProvider>
    </ThemeContext.Provider>
  );
}
