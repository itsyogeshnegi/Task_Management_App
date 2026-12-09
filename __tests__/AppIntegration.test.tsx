import React from 'react';
import { AccessibilityInfo } from 'react-native';
import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { TaskProvider } from '../src/context/TaskContext';
import { ThemeProvider } from '../src/context/ThemeContext';
import { DashboardScreen } from '../src/screens/DashboardScreen';
import { STORAGE_KEYS } from '../src/services/storage.shared';
import type { Task } from '../src/types/task.types';

const initialMetrics = {
  frame: { x: 0, y: 0, width: 390, height: 844 },
  insets: { top: 0, left: 0, right: 0, bottom: 0 },
};

async function renderApp() {
  return render(
    <SafeAreaProvider initialMetrics={initialMetrics}>
      <ThemeProvider fontsLoaded={false}>
        <TaskProvider>
          <DashboardScreen />
        </TaskProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}

describe('TaskFlow integration tests', () => {
  beforeEach(async () => {
    jest.spyOn(AccessibilityInfo, 'isReduceMotionEnabled').mockResolvedValue(true);
    await AsyncStorage.clear();
  });

  it('restores saved tasks on startup without overwriting them with empty state', async () => {
    const savedTask: Task = {
      id: 'saved_1',
      title: 'Existing persisted task',
      completed: false,
      priority: 'high',
      category: 'Work',
      tags: ['interview'],
      createdAt: '2026-12-09T09:00:00.000Z',
      updatedAt: '2026-12-09T09:00:00.000Z',
    };
    await AsyncStorage.setItem(STORAGE_KEYS.TASKS, JSON.stringify([savedTask]));

    await renderApp();

    expect(await screen.findByText('Existing persisted task')).toBeTruthy();

    const storedAfterHydrate = await AsyncStorage.getItem(STORAGE_KEYS.TASKS);
    expect(JSON.parse(storedAfterHydrate ?? '[]')).toHaveLength(1);
  });

  it('validates empty input, adds a task, toggles completion, filters, edits, and handles delete confirmation', async () => {
    await renderApp();

    expect(await screen.findByText('Your workspace is clear')).toBeTruthy();

    // Reject whitespace-only task
    const quickInput = screen.getByPlaceholderText('What needs to be done?');
    await fireEvent.changeText(quickInput, '   ');
    await fireEvent.press(screen.getByText('Add Task'));
    expect(screen.getByText('Task title cannot be empty.')).toBeTruthy();

    // Add valid task
    await fireEvent.changeText(quickInput, '  Ship TaskFlow v1  ');
    await fireEvent.press(screen.getByText('Add Task'));

    expect(await screen.findByText('Ship TaskFlow v1')).toBeTruthy();
    expect(quickInput.props.value).toBe('');
    expect(screen.getByText('0 of 1 tasks completed')).toBeTruthy();

    // Toggle completed
    await fireEvent.press(screen.getByLabelText('Mark "Ship TaskFlow v1" as completed'));
    await waitFor(() => {
      expect(screen.getByText('All tasks completed')).toBeTruthy();
      expect(screen.getByText('100%')).toBeTruthy();
      expect(screen.getByText('Ship TaskFlow v1').props.style).toEqual(
        expect.arrayContaining([expect.objectContaining({ textDecorationLine: 'line-through' })])
      );
    });

    // Toggle back to active and then back to completed
    await fireEvent.press(screen.getByLabelText('Mark "Ship TaskFlow v1" as active'));
    await waitFor(() => {
      expect(screen.getByText('0 of 1 tasks completed')).toBeTruthy();
      expect(screen.getByText('0%')).toBeTruthy();
      expect(screen.getByText('Ship TaskFlow v1').props.style).toEqual(
        expect.arrayContaining([expect.objectContaining({ textDecorationLine: 'none' })])
      );
    });

    await fireEvent.press(screen.getByLabelText('Mark "Ship TaskFlow v1" as completed'));
    await waitFor(() => {
      expect(screen.getByText('All tasks completed')).toBeTruthy();
    });

    // Active filter shows empty state
    await fireEvent.press(screen.getByLabelText('Active tasks, 0'));
    expect(screen.getByText('All caught up')).toBeTruthy();

    // Completed filter shows task
    await fireEvent.press(screen.getByLabelText('Completed tasks, 1'));
    expect(screen.getByText('Ship TaskFlow v1')).toBeTruthy();

    // Edit task
    await fireEvent.press(screen.getByLabelText('Edit task Ship TaskFlow v1'));
    const editTitleInput = await screen.findByDisplayValue('Ship TaskFlow v1');
    await fireEvent.changeText(editTitleInput, 'Ship TaskFlow Release');
    await fireEvent.press(screen.getByText('Save Changes'));
    expect(await screen.findByText('Ship TaskFlow Release')).toBeTruthy();

    // Delete cancel preserves task
    await fireEvent.press(screen.getByLabelText('Delete task Ship TaskFlow Release'));
    expect(await screen.findByText('Delete Task?')).toBeTruthy();
    await fireEvent.press(screen.getByText('Cancel'));
    expect(screen.getByText('Ship TaskFlow Release')).toBeTruthy();

    // Delete confirm removes task
    await fireEvent.press(screen.getByLabelText('Delete task Ship TaskFlow Release'));
    await fireEvent.press(await screen.findByText('Delete'));

    await waitFor(() => {
      expect(screen.queryByText('Ship TaskFlow Release')).toBeNull();
      expect(screen.getByText('Your workspace is clear')).toBeTruthy();
    });
  });

  it('toggles and persists theme preference', async () => {
    await renderApp();

    const toggleBtn = await screen.findByRole('button', {
      name: /Switch to (dark|light) theme/,
    });
    await fireEvent.press(toggleBtn);

    await waitFor(async () => {
      const storedTheme = await AsyncStorage.getItem(STORAGE_KEYS.THEME);
      expect(storedTheme).toBe('dark');
    });
  });
});
