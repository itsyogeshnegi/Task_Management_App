import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Task } from '../types/task.types';
import type { ThemeMode } from '../types/theme.types';
import {
  STORAGE_KEYS,
  createWriteQueue,
  parseStoredTasks,
  parseStoredTheme,
  type StorageAdapter,
  type StorageResult,
} from './storage.shared';

export type { StorageAdapter, StorageResult } from './storage.shared';

const enqueueWrite = createWriteQueue();

export async function loadTasks(): Promise<StorageResult<Task[]>> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEYS.TASKS);
    return parseStoredTasks(raw);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : 'Unable to read tasks from device storage.';
    return {
      ok: false,
      data: [],
      error: message,
    };
  }
}

export function saveTasks(tasks: Task[]): Promise<StorageResult<void>> {
  const serialized = JSON.stringify(tasks);
  return enqueueWrite(async () => {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.TASKS, serialized);
      return { ok: true, data: undefined };
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Unable to save tasks to device storage.';
      return {
        ok: false,
        data: undefined,
        error: message,
      };
    }
  });
}

export async function loadThemePreference(): Promise<StorageResult<ThemeMode | null>> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEYS.THEME);
    return parseStoredTheme(raw);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : 'Unable to read theme preference.';
    return {
      ok: false,
      data: null,
      error: message,
    };
  }
}

export function saveThemePreference(mode: ThemeMode): Promise<StorageResult<void>> {
  return enqueueWrite(async () => {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.THEME, mode);
      return { ok: true, data: undefined };
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Unable to save theme preference.';
      return {
        ok: false,
        data: undefined,
        error: message,
      };
    }
  });
}

export function clearAll(): Promise<StorageResult<void>> {
  return enqueueWrite(async () => {
    try {
      await AsyncStorage.multiRemove([STORAGE_KEYS.TASKS, STORAGE_KEYS.THEME]);
      return { ok: true, data: undefined };
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unable to clear storage.';
      return {
        ok: false,
        data: undefined,
        error: message,
      };
    }
  });
}

export const storageService: StorageAdapter = {
  loadTasks,
  saveTasks,
  loadThemePreference,
  saveThemePreference,
  clearAll,
};
