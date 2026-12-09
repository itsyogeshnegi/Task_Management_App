import type { Task, TaskAction } from '../types/task.types';
import { sanitizeTags } from '../utils/validation';

export function taskReducer(state: Task[], action: TaskAction): Task[] {
  switch (action.type) {
    case 'HYDRATE_TASKS': {
      return [...action.payload];
    }

    case 'ADD_TASK': {
      return [action.payload, ...state];
    }

    case 'UPDATE_TASK': {
      const { id, title, description, priority, category, tags, dueDate, updatedAt } =
        action.payload;

      return state.map((task) => {
        if (task.id !== id) {
          return task;
        }

        const nextTitle = typeof title === 'string' ? title.trim() : task.title;
        if (!nextTitle) {
          return task;
        }

        const nextDescription =
          description !== undefined
            ? description.trim() || undefined
            : task.description;

        const nextCategory =
          category !== undefined ? category.trim() || 'Personal' : task.category;

        const nextTags = tags !== undefined ? sanitizeTags(tags) : task.tags;

        const nextDueDate =
          dueDate !== undefined ? dueDate.trim() || undefined : task.dueDate;

        return {
          ...task,
          title: nextTitle,
          description: nextDescription,
          priority: priority ?? task.priority,
          category: nextCategory,
          tags: nextTags,
          dueDate: nextDueDate,
          updatedAt,
        };
      });
    }

    case 'DELETE_TASK': {
      return state.filter((task) => task.id !== action.payload.id);
    }

    case 'TOGGLE_TASK': {
      const { id, completedAt, updatedAt } = action.payload;
      return state.map((task) => {
        if (task.id !== id) {
          return task;
        }

        const nextCompleted = !task.completed;
        return {
          ...task,
          completed: nextCompleted,
          completedAt: nextCompleted ? completedAt ?? updatedAt : undefined,
          updatedAt,
        };
      });
    }

    default: {
      return state;
    }
  }
}
