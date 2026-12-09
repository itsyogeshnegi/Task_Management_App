import React from 'react';
import { Platform } from 'react-native';
import { afterEach, describe, expect, it, jest } from '@jest/globals';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { BrandLogo } from '../src/components/common/BrandLogo';
import { TaskCard } from '../src/components/tasks/TaskCard';
import { ThemeProvider } from '../src/context/ThemeContext';
import type { Task } from '../src/types/task.types';

const sampleTask: Task = {
  id: 'task_strike_1',
  title: 'Practice Match',
  description: 'Review highlights',
  completed: true,
  priority: 'high',
  category: 'Personal',
  tags: [],
  createdAt: '2026-12-09T10:00:00.000Z',
  updatedAt: '2026-12-09T10:00:00.000Z',
  completedAt: '2026-12-09T10:05:00.000Z',
};

describe('TaskCard strikethrough behavior', () => {
  const originalPlatform = Platform.OS;

  afterEach(() => {
    Object.defineProperty(Platform, 'OS', {
      value: originalPlatform,
      configurable: true,
    });
  });

  it('renders measured strikethrough overlay on Android when completed', async () => {
    Object.defineProperty(Platform, 'OS', {
      value: 'android',
      configurable: true,
    });

    await render(
      <ThemeProvider fontsLoaded={false}>
        <TaskCard
          task={sampleTask}
          onToggle={jest.fn()}
          onEdit={jest.fn()}
          onDelete={jest.fn()}
        />
      </ThemeProvider>
    );

    const titleNode = await screen.findByText('Practice Match');

    await fireEvent(titleNode, 'textLayout', {
      nativeEvent: {
        lines: [
          {
            text: 'Practice Match',
            x: 0,
            y: 0,
            width: 112,
            height: 22,
            ascender: 16,
            descender: -4,
            capHeight: 11,
            xHeight: 8,
          },
        ],
      },
    });

    expect(screen.getByTestId('title-strike-bar-0').props.style).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          left: 0,
          width: 112,
        }),
      ])
    );
  });

  it('uses a css-to-react-native compatible web fallback font before Inter loads', async () => {
    Object.defineProperty(Platform, 'OS', {
      value: 'web',
      configurable: true,
    });

    const { getTypography } = require('../src/theme/typography');
    const { toStyleSheet, css } = require('styled-components/native');
    const webFonts = getTypography(false).fonts;
    expect(webFonts.bold).toBe('sans-serif');
    const style = toStyleSheet(css`
      font-family: ${webFonts.bold};
    `);
    expect(style.fontFamily).toBe('sans-serif');

    await render(
      <ThemeProvider fontsLoaded={false}>
        <BrandLogo />
      </ThemeProvider>
    );

    expect(await screen.findByText('TaskFlow')).toBeTruthy();
  });
});
