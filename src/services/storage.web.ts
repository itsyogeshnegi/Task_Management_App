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

function getBrowserStorage(): Storage | null {
  try {
    if (typeof window === 'undefined' || typeof window.localStorage === 'undefined') {
      return null;
    }
    return window.localStorage;
  } catch {
    return null;
  }
}

export async function loadTasks(): Promise<StorageResult<Task[]>> {
  const storage = getBrowserStorage();
  if (!storage) {
    return {
      ok: false,
      data: [],
      error: 'Browser localStorage is unavailable in this environment.',
    };
  }

  try {
    const raw = storage.getItem(STORAGE_KEYS.TASKS);
    return parseStoredTasks(raw);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : 'Unable to read tasks from browser storage.';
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
    const storage = getBrowserStorage();
    if (!storage) {
      return {
        ok: false,
        data: undefined,
        error: 'Browser localStorage is unavailable in this environment.',
      };
    }

    try {
      storage.setItem(STORAGE_KEYS.TASKS, serialized);
      return { ok: true, data: undefined };
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Unable to save tasks to browser storage.';
      return {
        ok: false,
        data: undefined,
        error: message,
      };
    }
  });
}

export async function loadThemePreference(): Promise<StorageResult<ThemeMode | null>> {
  const storage = getBrowserStorage();
  if (!storage) {
    return {
      ok: false,
      data: null,
      error: 'Browser localStorage is unavailable.',
    };
  }

  try {
    const raw = storage.getItem(STORAGE_KEYS.THEME);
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
    const storage = getBrowserStorage();
    if (!storage) {
      return {
        ok: false,
        data: undefined,
        error: 'Browser localStorage is unavailable.',
      };
    }

    try {
      storage.setItem(STORAGE_KEYS.THEME, mode);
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
    const storage = getBrowserStorage();
    if (!storage) {
      return {
        ok: false,
        data: undefined,
        error: 'Browser localStorage is unavailable.',
      };
    }

    try {
      storage.removeItem(STORAGE_KEYS.TASKS);
      storage.removeItem(STORAGE_KEYS.THEME);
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
