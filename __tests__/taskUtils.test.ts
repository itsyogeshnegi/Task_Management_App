import { describe, expect, it } from '@jest/globals';
import type { Task } from '../src/types/task.types';
import {
  computeFilterCounts,
  computeTaskStats,
  filterTasks,
  generateTaskId,
  sanitizeTaskList,
  sortTasks,
} from '../src/utils/task.utils';

const sampleTasks: Task[] = [
  {
    id: 't1',
    title: 'Prepare architecture slides',
    description: 'Include state flow diagram',
    completed: false,
    priority: 'high',
    category: 'Work',
    tags: ['slides', 'q4'],
    dueDate: '2026-12-08',
    createdAt: '2026-12-08T10:00:00.000Z',
    updatedAt: '2026-12-08T10:00:00.000Z',
  },
  {
    id: 't2',
    title: 'Study TypeScript generics',
    completed: true,
    priority: 'medium',
    category: 'Study',
    tags: ['ts'],
    dueDate: '2026-12-10',
    createdAt: '2026-12-09T08:00:00.000Z',
    updatedAt: '2026-12-09T09:00:00.000Z',
    completedAt: '2026-12-09T09:00:00.000Z',
  },
  {
    id: 't3',
    title: 'Order coffee beans',
    completed: false,
    priority: 'low',
    category: 'Shopping',
    tags: ['pantry'],
    createdAt: '2026-12-09T11:00:00.000Z',
    updatedAt: '2026-12-09T11:00:00.000Z',
  },
];

describe('task.utils', () => {
  it('generates unique IDs even in tight synchronous loops', () => {
    const ids = new Set<string>();
    for (let i = 0; i < 200; i += 1) {
      ids.add(generateTaskId());
    }
    expect(ids.size).toBe(200);
  });

  it('filters by status, category, and search query', () => {
    expect(
      filterTasks(sampleTasks, { filter: 'all', category: 'All', searchQuery: '' })
    ).toHaveLength(3);

    expect(
      filterTasks(sampleTasks, { filter: 'active', category: 'All', searchQuery: '' }).map(
        (t) => t.id
      )
    ).toEqual(['t1', 't3']);

    expect(
      filterTasks(sampleTasks, { filter: 'completed', category: 'All', searchQuery: '' }).map(
        (t) => t.id
      )
    ).toEqual(['t2']);

    expect(
      filterTasks(sampleTasks, { filter: 'all', category: 'Work', searchQuery: '' }).map(
        (t) => t.id
      )
    ).toEqual(['t1']);

    expect(
      filterTasks(sampleTasks, {
        filter: 'all',
        category: 'All',
        searchQuery: 'diagram',
      }).map((t) => t.id)
    ).toEqual(['t1']);

    expect(
      filterTasks(sampleTasks, {
        filter: 'all',
        category: 'All',
        searchQuery: 'pantry',
      }).map((t) => t.id)
    ).toEqual(['t3']);
  });

  it('sorts tasks by newest, oldest, priority, and dueDate consistently', () => {
    expect(sortTasks(sampleTasks, 'newest').map((t) => t.id)).toEqual(['t3', 't2', 't1']);
    expect(sortTasks(sampleTasks, 'oldest').map((t) => t.id)).toEqual(['t1', 't2', 't3']);
    expect(sortTasks(sampleTasks, 'priority').map((t) => t.id)).toEqual(['t1', 't2', 't3']);
    expect(sortTasks(sampleTasks, 'dueDate').map((t) => t.id)).toEqual(['t1', 't2', 't3']);
  });

  it('computes stats safely for empty and populated lists', () => {
    const now = new Date(2026, 11, 9, 12, 0, 0);
    expect(computeTaskStats([], now)).toEqual({
      total: 0,
      active: 0,
      completed: 0,
      completionPercentage: 0,
      overdue: 0,
    });

    expect(computeTaskStats(sampleTasks, now)).toEqual({
      total: 3,
      active: 2,
      completed: 1,
      completionPercentage: 33,
      overdue: 1,
    });

    expect(computeFilterCounts(sampleTasks)).toEqual({
      all: 3,
      active: 2,
      completed: 1,
    });
  });

  it('sanitizes corrupted or partial task entries without crashing', () => {
    const raw = [
      null,
      { title: '   ' },
      { id: 'valid_1', title: '  Clean entry  ', priority: 'invalid', tags: [123, 'ops'] },
      { id: 'valid_1', title: 'Duplicate id should be ignored' },
    ];

    const sanitized = sanitizeTaskList(raw);
    expect(sanitized).toHaveLength(1);
    expect(sanitized[0].id).toBe('valid_1');
    expect(sanitized[0].title).toBe('Clean entry');
    expect(sanitized[0].priority).toBe('medium');
    expect(sanitized[0].category).toBe('Personal');
    expect(sanitized[0].tags).toEqual(['ops']);
  });
});
