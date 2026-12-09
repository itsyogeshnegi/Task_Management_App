import type {
  DefaultCategory,
  Task,
  TaskFilter,
  TaskPriority,
  TaskSort,
  TaskStats,
} from '../types/task.types';
import { getDueDateInfo, parseLocalDate } from './date.utils';
import { sanitizeTags } from './validation';

export const DEFAULT_CATEGORIES: readonly DefaultCategory[] = [
  'Personal',
  'Work',
  'Study',
  'Shopping',
  'Other',
] as const;

export const PRIORITY_ORDER: Record<TaskPriority, number> = {
  high: 3,
  medium: 2,
  low: 1,
};

export const PRIORITY_LABELS: Record<TaskPriority, string> = {
  high: 'High',
  medium: 'Medium',
  low: 'Low',
};

export const SORT_LABELS: Record<TaskSort, string> = {
  newest: 'Newest first',
  oldest: 'Oldest first',
  dueDate: 'Due date',
  priority: 'Priority',
};

let idSequence = 0;

export function generateTaskId(): string {
  idSequence = (idSequence + 1) % 1000000;
  const randomPart = Math.random().toString(36).slice(2, 8);
  return `task_${Date.now()}_${idSequence}_${randomPart}`;
}

export function isValidPriority(value: unknown): value is TaskPriority {
  return value === 'low' || value === 'medium' || value === 'high';
}

export function normalizeTask(raw: unknown): Task | null {
  if (!raw || typeof raw !== 'object') {
    return null;
  }

  const candidate = raw as Record<string, unknown>;
  const rawTitle = typeof candidate.title === 'string' ? candidate.title.trim() : '';
  if (!rawTitle) {
    return null;
  }

  const id =
    typeof candidate.id === 'string' && candidate.id.trim()
      ? candidate.id.trim()
      : generateTaskId();

  const nowIso = new Date().toISOString();
  const createdAt =
    typeof candidate.createdAt === 'string' && !Number.isNaN(Date.parse(candidate.createdAt))
      ? candidate.createdAt
      : nowIso;
  const updatedAt =
    typeof candidate.updatedAt === 'string' && !Number.isNaN(Date.parse(candidate.updatedAt))
      ? candidate.updatedAt
      : createdAt;

  const completed = typeof candidate.completed === 'boolean' ? candidate.completed : false;
  const completedAt =
    completed &&
    typeof candidate.completedAt === 'string' &&
    !Number.isNaN(Date.parse(candidate.completedAt))
      ? candidate.completedAt
      : undefined;

  const description =
    typeof candidate.description === 'string' && candidate.description.trim()
      ? candidate.description.trim()
      : undefined;

  const priority: TaskPriority = isValidPriority(candidate.priority)
    ? candidate.priority
    : 'medium';

  const category =
    typeof candidate.category === 'string' && candidate.category.trim()
      ? candidate.category.trim()
      : 'Personal';

  const tags = Array.isArray(candidate.tags)
    ? sanitizeTags(candidate.tags.filter((item): item is string => typeof item === 'string'))
    : [];

  const parsedDue =
    typeof candidate.dueDate === 'string' && parseLocalDate(candidate.dueDate)
      ? candidate.dueDate.trim()
      : undefined;

  return {
    id,
    title: rawTitle,
    description,
    completed,
    priority,
    category,
    tags,
    dueDate: parsedDue,
    createdAt,
    updatedAt,
    completedAt,
  };
}

export function sanitizeTaskList(raw: unknown): Task[] {
  if (!Array.isArray(raw)) {
    return [];
  }

  const seenIds = new Set<string>();
  const tasks: Task[] = [];

  for (const item of raw) {
    const normalized = normalizeTask(item);
    if (normalized && !seenIds.has(normalized.id)) {
      seenIds.add(normalized.id);
      tasks.push(normalized);
    }
  }

  return tasks;
}

export interface FilterCriteria {
  filter: TaskFilter;
  category: string;
  searchQuery: string;
}

export function filterTasks(tasks: Task[], criteria: FilterCriteria): Task[] {
  const { filter, category, searchQuery } = criteria;
  const normalizedQuery = searchQuery.trim().toLowerCase();

  return tasks.filter((task) => {
    if (filter === 'active' && task.completed) {
      return false;
    }
    if (filter === 'completed' && !task.completed) {
      return false;
    }
    if (category !== 'All' && task.category !== category) {
      return false;
    }
    if (normalizedQuery) {
      const titleMatch = task.title.toLowerCase().includes(normalizedQuery);
      const descriptionMatch = task.description?.toLowerCase().includes(normalizedQuery) ?? false;
      const tagsMatch = task.tags.some((tag) => tag.toLowerCase().includes(normalizedQuery));
      const categoryMatch = task.category.toLowerCase().includes(normalizedQuery);
      if (!titleMatch && !descriptionMatch && !tagsMatch && !categoryMatch) {
        return false;
      }
    }
    return true;
  });
}

function getDueTimestamp(dueDate?: string): number {
  const parsed = parseLocalDate(dueDate);
  return parsed ? parsed.getTime() : Number.POSITIVE_INFINITY;
}

function getCreatedTimestamp(createdAt: string): number {
  const parsed = Date.parse(createdAt);
  return Number.isNaN(parsed) ? 0 : parsed;
}

export function sortTasks(tasks: Task[], sortBy: TaskSort): Task[] {
  const copy = [...tasks];

  copy.sort((a, b) => {
    switch (sortBy) {
      case 'oldest': {
        return getCreatedTimestamp(a.createdAt) - getCreatedTimestamp(b.createdAt);
      }
      case 'dueDate': {
        const dueA = getDueTimestamp(a.dueDate);
        const dueB = getDueTimestamp(b.dueDate);
        if (dueA !== dueB) {
          return dueA - dueB;
        }
        return getCreatedTimestamp(b.createdAt) - getCreatedTimestamp(a.createdAt);
      }
      case 'priority': {
        const prioDiff = PRIORITY_ORDER[b.priority] - PRIORITY_ORDER[a.priority];
        if (prioDiff !== 0) {
          return prioDiff;
        }
        const dueA = getDueTimestamp(a.dueDate);
        const dueB = getDueTimestamp(b.dueDate);
        if (dueA !== dueB) {
          return dueA - dueB;
        }
        return getCreatedTimestamp(b.createdAt) - getCreatedTimestamp(a.createdAt);
      }
      case 'newest':
      default: {
        return getCreatedTimestamp(b.createdAt) - getCreatedTimestamp(a.createdAt);
      }
    }
  });

  return copy;
}

export function computeTaskStats(tasks: Task[], now: Date = new Date()): TaskStats {
  const total = tasks.length;
  let completed = 0;
  let overdue = 0;

  for (const task of tasks) {
    if (task.completed) {
      completed += 1;
    } else if (getDueDateInfo(task.dueDate, false, now).isOverdue) {
      overdue += 1;
    }
  }

  const active = total - completed;
  const completionPercentage = total === 0 ? 0 : Math.round((completed / total) * 100);

  return {
    total,
    active,
    completed,
    completionPercentage,
    overdue,
  };
}

export function computeFilterCounts(tasks: Task[]): Record<TaskFilter, number> {
  let completed = 0;
  for (const task of tasks) {
    if (task.completed) {
      completed += 1;
    }
  }

  return {
    all: tasks.length,
    active: tasks.length - completed,
    completed,
  };
}
