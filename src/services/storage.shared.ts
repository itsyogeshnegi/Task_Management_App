import type { Task } from '../types/task.types';
import type { ThemeMode } from '../types/theme.types';
import { sanitizeTaskList } from '../utils/task.utils';

export const STORAGE_KEYS = {
  TASKS: '@taskflow/tasks_v1',
  THEME: '@taskflow/theme_v1',
} as const;

export interface StorageResult<T> {
  ok: boolean;
  data: T;
  corrupted?: boolean;
  error?: string;
}

export interface StorageAdapter {
  loadTasks: () => Promise<StorageResult<Task[]>>;
  saveTasks: (tasks: Task[]) => Promise<StorageResult<void>>;
  loadThemePreference: () => Promise<StorageResult<ThemeMode | null>>;
  saveThemePreference: (mode: ThemeMode) => Promise<StorageResult<void>>;
  clearAll: () => Promise<StorageResult<void>>;
}

export function parseStoredTasks(raw: string | null): StorageResult<Task[]> {
  if (raw === null || raw === '') {
    return { ok: true, data: [] };
  }

  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return {
        ok: true,
        data: [],
        corrupted: true,
        error: 'Stored task data had an unexpected format and was safely reset.',
      };
    }

    const sanitized = sanitizeTaskList(parsed);
    return {
      ok: true,
      data: sanitized,
      corrupted: sanitized.length !== parsed.length,
    };
  } catch {
    return {
      ok: true,
      data: [],
      corrupted: true,
      error: 'Saved tasks appeared corrupted and could not be parsed.',
    };
  }
}

export function parseStoredTheme(raw: string | null): StorageResult<ThemeMode | null> {
  if (raw === null || raw === '') {
    return { ok: true, data: null };
  }

  if (raw === 'light' || raw === 'dark') {
    return { ok: true, data: raw };
  }

  try {
    const parsed: unknown = JSON.parse(raw);
    if (parsed === 'light' || parsed === 'dark') {
      return { ok: true, data: parsed };
    }
  } catch {
    // Fall through to corrupted response.
  }

  return {
    ok: true,
    data: null,
    corrupted: true,
  };
}

export function createWriteQueue() {
  let tail: Promise<unknown> = Promise.resolve();

  return function enqueue<T>(operation: () => Promise<T>): Promise<T> {
    const next = tail.then(operation, operation);
    tail = next.catch(() => undefined);
    return next;
  };
}
