import { describe, expect, it } from '@jest/globals';
import { taskReducer } from '../src/reducers/taskReducer';
import type { Task } from '../src/types/task.types';

const baseTask: Task = {
  id: 'task_1',
  title: 'Review pull requests',
  description: 'Focus on accessibility changes',
  completed: false,
  priority: 'high',
  category: 'Work',
  tags: ['review', 'frontend'],
  dueDate: '2026-12-10',
  createdAt: '2026-12-09T09:00:00.000Z',
  updatedAt: '2026-12-09T09:00:00.000Z',
};

describe('taskReducer', () => {
  it('hydrates tasks immutably', () => {
    const incoming = [baseTask];
    const next = taskReducer([], { type: 'HYDRATE_TASKS', payload: incoming });

    expect(next).toEqual([baseTask]);
    expect(next).not.toBe(incoming);
  });

  it('prepends a newly added task without mutating previous state', () => {
    const initial = [baseTask];
    const newTask: Task = {
      ...baseTask,
      id: 'task_2',
      title: 'Write unit tests',
    };

    const next = taskReducer(initial, { type: 'ADD_TASK', payload: newTask });

    expect(next).toHaveLength(2);
    expect(next[0].id).toBe('task_2');
    expect(initial).toHaveLength(1);
  });

  it('toggles completion status in both directions', () => {
    const completedState = taskReducer([baseTask], {
      type: 'TOGGLE_TASK',
      payload: {
        id: 'task_1',
        completedAt: '2026-12-09T11:00:00.000Z',
        updatedAt: '2026-12-09T11:00:00.000Z',
      },
    });

    expect(completedState[0].completed).toBe(true);
    expect(completedState[0].completedAt).toBe('2026-12-09T11:00:00.000Z');

    const reactivatedState = taskReducer(completedState, {
      type: 'TOGGLE_TASK',
      payload: {
        id: 'task_1',
        completedAt: '2026-12-09T12:00:00.000Z',
        updatedAt: '2026-12-09T12:00:00.000Z',
      },
    });

    expect(reactivatedState[0].completed).toBe(false);
    expect(reactivatedState[0].completedAt).toBeUndefined();
    expect(reactivatedState[0].updatedAt).toBe('2026-12-09T12:00:00.000Z');
  });

  it('updates the matching task and preserves untouched fields', () => {
    const secondTask: Task = {
      ...baseTask,
      id: 'task_2',
      title: 'Buy groceries',
      category: 'Shopping',
    };

    const updated = taskReducer([baseTask, secondTask], {
      type: 'UPDATE_TASK',
      payload: {
        id: 'task_2',
        title: '  Buy organic groceries  ',
        priority: 'low',
        tags: ['food', 'FOOD', 'market'],
        updatedAt: '2026-12-09T13:00:00.000Z',
      },
    });

    expect(updated[0]).toEqual(baseTask);
    expect(updated[1].title).toBe('Buy organic groceries');
    expect(updated[1].priority).toBe('low');
    expect(updated[1].tags).toEqual(['food', 'market']);
    expect(updated[1].createdAt).toBe(secondTask.createdAt);
  });

  it('deletes only the matching task', () => {
    const secondTask: Task = { ...baseTask, id: 'task_2', title: 'Keep me' };
    const next = taskReducer([baseTask, secondTask], {
      type: 'DELETE_TASK',
      payload: { id: 'task_1' },
    });

    expect(next).toHaveLength(1);
    expect(next[0].id).toBe('task_2');
  });
});
