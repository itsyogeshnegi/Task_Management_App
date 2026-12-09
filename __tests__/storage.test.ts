import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as nativeStorage from '../src/services/storage';
import { STORAGE_KEYS } from '../src/services/storage.shared';
import type { Task } from '../src/types/task.types';

const webStorage = require('../src/services/storage.web') as typeof nativeStorage;

const sampleTask: Task = {
  id: 'task_persist_1',
  title: 'Persist across restarts',
  completed: false,
  priority: 'medium',
  category: 'Work',
  tags: ['offline'],
  createdAt: '2026-12-09T10:00:00.000Z',
  updatedAt: '2026-12-09T10:00:00.000Z',
};

describe('native storage adapter (AsyncStorage)', () => {
  beforeEach(async () => {
    jest.restoreAllMocks();
    await AsyncStorage.clear();
  });

  it('saves and restores tasks and theme preference', async () => {
    const saveResult = await nativeStorage.saveTasks([sampleTask]);
    expect(saveResult.ok).toBe(true);

    const loadResult = await nativeStorage.loadTasks();
    expect(loadResult.ok).toBe(true);
    expect(loadResult.data).toEqual([sampleTask]);

    await nativeStorage.saveThemePreference('dark');
    const themeResult = await nativeStorage.loadThemePreference();
    expect(themeResult.ok).toBe(true);
    expect(themeResult.data).toBe('dark');
  });

  it('handles corrupted JSON safely without crashing', async () => {
    await AsyncStorage.setItem(STORAGE_KEYS.TASKS, '{broken-json');
    const result = await nativeStorage.loadTasks();

    expect(result.ok).toBe(true);
    expect(result.corrupted).toBe(true);
    expect(result.data).toEqual([]);
  });

  it('handles storage read/write errors gracefully', async () => {
    jest.spyOn(AsyncStorage, 'getItem').mockRejectedValueOnce(new Error('Disk unavailable'));
    const readErr = await nativeStorage.loadTasks();
    expect(readErr.ok).toBe(false);
    expect(readErr.data).toEqual([]);
    expect(readErr.error).toContain('Disk unavailable');

    jest.spyOn(AsyncStorage, 'setItem').mockRejectedValueOnce(new Error('Quota exceeded'));
    const writeErr = await nativeStorage.saveTasks([sampleTask]);
    expect(writeErr.ok).toBe(false);
    expect(writeErr.error).toContain('Quota exceeded');
  });

  it('serializes rapid writes so the latest state always persists last', async () => {
    const secondTask: Task = { ...sampleTask, id: 'task_persist_2', title: 'Latest' };

    await Promise.all([
      nativeStorage.saveTasks([sampleTask]),
      nativeStorage.saveTasks([sampleTask, secondTask]),
      nativeStorage.saveTasks([secondTask]),
    ]);

    const restored = await nativeStorage.loadTasks();
    expect(restored.data).toEqual([secondTask]);
  });
});

describe('web storage adapter (localStorage)', () => {
  beforeEach(() => {
    jest.restoreAllMocks();
  });

  it('handles unavailable window/localStorage gracefully without throwing', async () => {
    const originalWindow = (globalThis as { window?: unknown }).window;
    Object.defineProperty(globalThis, 'window', {
      value: undefined,
      configurable: true,
      writable: true,
    });

    const loadRes = await webStorage.loadTasks();
    expect(loadRes.ok).toBe(false);
    expect(loadRes.data).toEqual([]);

    const saveRes = await webStorage.saveTasks([sampleTask]);
    expect(saveRes.ok).toBe(false);

    Object.defineProperty(globalThis, 'window', {
      value: originalWindow,
      configurable: true,
      writable: true,
    });
  });

  it('saves, restores, and recovers from corrupted localStorage data', async () => {
    const store = new Map<string, string>();
    const mockLocalStorage = {
      getItem: (key: string) => store.get(key) ?? null,
      setItem: (key: string, val: string) => {
        store.set(key, val);
      },
      removeItem: (key: string) => {
        store.delete(key);
      },
      clear: () => store.clear(),
      key: () => null,
      length: 0,
    };

    Object.defineProperty(globalThis, 'window', {
      value: { localStorage: mockLocalStorage },
      configurable: true,
      writable: true,
    });

    await webStorage.saveTasks([sampleTask]);
    await webStorage.saveThemePreference('dark');

    const loaded = await webStorage.loadTasks();
    expect(loaded.ok).toBe(true);
    expect(loaded.data).toEqual([sampleTask]);

    const theme = await webStorage.loadThemePreference();
    expect(theme.data).toBe('dark');

    store.set(STORAGE_KEYS.TASKS, 'not-an-array');
    const corrupted = await webStorage.loadTasks();
    expect(corrupted.ok).toBe(true);
    expect(corrupted.corrupted).toBe(true);
    expect(corrupted.data).toEqual([]);
  });
});
