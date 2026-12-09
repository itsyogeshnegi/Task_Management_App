import React, {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { taskReducer } from '../reducers/taskReducer';
import { loadTasks, saveTasks } from '../services/storage';
import type {
  CreateTaskInput,
  Task,
  TaskContextValue,
  TaskFilter,
  TaskSort,
  ToastMessage,
  ToastType,
  UpdateTaskInput,
} from '../types/task.types';
import { triggerLightHaptic, triggerSuccessHaptic } from '../utils/haptics';
import {
  computeFilterCounts,
  computeTaskStats,
  filterTasks,
  generateTaskId,
  sortTasks,
} from '../utils/task.utils';
import { sanitizeTags, validateTaskTitle } from '../utils/validation';

export const TaskContext = createContext<TaskContextValue | undefined>(undefined);

interface TaskProviderProps {
  children: ReactNode;
}

export function TaskProvider({ children }: TaskProviderProps) {
  const [tasks, dispatch] = useReducer(taskReducer, []);
  const [filter, setFilter] = useState<TaskFilter>('all');
  const [sortBy, setSortBy] = useState<TaskSort>('newest');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [storageError, setStorageError] = useState<string | null>(null);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const isHydratedRef = useRef(false);
  const skipNextSaveRef = useRef(false);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const dismissToast = useCallback(() => {
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
      toastTimerRef.current = null;
    }
    setToast(null);
  }, []);

  const showToast = useCallback((type: ToastType, message: string) => {
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
    }

    setToast({
      id: `${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      type,
      message,
    });

    toastTimerRef.current = setTimeout(() => {
      setToast(null);
      toastTimerRef.current = null;
    }, 3200);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) {
        clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    let active = true;

    async function hydrate() {
      const result = await loadTasks();
      if (!active) {
        return;
      }

      if (!result.ok && result.error) {
        setStorageError(result.error);
      } else if (result.corrupted && result.error) {
        setStorageError(result.error);
      }

      skipNextSaveRef.current = !result.corrupted;
      isHydratedRef.current = true;
      dispatch({ type: 'HYDRATE_TASKS', payload: result.data });
      setIsLoading(false);
    }

    void hydrate();

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!isHydratedRef.current) {
      return;
    }

    if (skipNextSaveRef.current) {
      skipNextSaveRef.current = false;
      return;
    }

    let active = true;
    void saveTasks(tasks).then((result) => {
      if (!active) {
        return;
      }
      if (!result.ok && result.error) {
        setStorageError(result.error);
      }
    });

    return () => {
      active = false;
    };
  }, [tasks]);

  const dismissStorageError = useCallback(() => {
    setStorageError(null);
  }, []);

  const addTask = useCallback(
    (input: CreateTaskInput): Task | null => {
      const validation = validateTaskTitle(input.title);
      if (!validation.valid) {
        return null;
      }

      const nowIso = new Date().toISOString();
      const newTask: Task = {
        id: generateTaskId(),
        title: input.title.trim(),
        description: input.description?.trim() || undefined,
        completed: false,
        priority: input.priority ?? 'medium',
        category: input.category?.trim() || 'Personal',
        tags: sanitizeTags(input.tags ?? []),
        dueDate: input.dueDate?.trim() || undefined,
        createdAt: nowIso,
        updatedAt: nowIso,
      };

      dispatch({ type: 'ADD_TASK', payload: newTask });

      if (filter === 'completed') {
        setFilter('all');
      }
      if (selectedCategory !== 'All' && newTask.category !== selectedCategory) {
        setSelectedCategory('All');
      }
      if (searchQuery.trim()) {
        const q = searchQuery.trim().toLowerCase();
        const matches =
          newTask.title.toLowerCase().includes(q) ||
          (newTask.description?.toLowerCase().includes(q) ?? false);
        if (!matches) {
          setSearchQuery('');
        }
      }

      void triggerSuccessHaptic();
      showToast('success', 'Task added');
      return newTask;
    },
    [filter, searchQuery, selectedCategory, showToast]
  );

  const updateTask = useCallback(
    (input: UpdateTaskInput): boolean => {
      if (input.title !== undefined) {
        const validation = validateTaskTitle(input.title);
        if (!validation.valid) {
          return false;
        }
      }

      dispatch({
        type: 'UPDATE_TASK',
        payload: {
          ...input,
          updatedAt: new Date().toISOString(),
        },
      });
      void triggerLightHaptic();
      showToast('success', 'Task updated');
      return true;
    },
    [showToast]
  );

  const deleteTask = useCallback(
    (id: string) => {
      dispatch({ type: 'DELETE_TASK', payload: { id } });
      void triggerLightHaptic();
      showToast('success', 'Task deleted');
    },
    [showToast]
  );

  const toggleTask = useCallback((id: string) => {
    const nowIso = new Date().toISOString();
    dispatch({
      type: 'TOGGLE_TASK',
      payload: {
        id,
        completedAt: nowIso,
        updatedAt: nowIso,
      },
    });
    void triggerLightHaptic();
  }, []);

  const clearFilters = useCallback(() => {
    setFilter('all');
    setSelectedCategory('All');
    setSearchQuery('');
  }, []);

  const filteredTasks = useMemo(() => {
    const matching = filterTasks(tasks, {
      filter,
      category: selectedCategory,
      searchQuery,
    });
    return sortTasks(matching, sortBy);
  }, [filter, searchQuery, selectedCategory, sortBy, tasks]);

  const stats = useMemo(() => computeTaskStats(tasks), [tasks]);
  const filterCounts = useMemo(() => computeFilterCounts(tasks), [tasks]);

  const value = useMemo<TaskContextValue>(
    () => ({
      tasks,
      filteredTasks,
      stats,
      filterCounts,
      filter,
      setFilter,
      sortBy,
      setSortBy,
      selectedCategory,
      setSelectedCategory,
      searchQuery,
      setSearchQuery,
      isLoading,
      storageError,
      dismissStorageError,
      toast,
      showToast,
      dismissToast,
      addTask,
      updateTask,
      deleteTask,
      toggleTask,
      clearFilters,
    }),
    [
      addTask,
      clearFilters,
      deleteTask,
      dismissStorageError,
      dismissToast,
      filter,
      filterCounts,
      filteredTasks,
      isLoading,
      searchQuery,
      selectedCategory,
      showToast,
      sortBy,
      stats,
      storageError,
      tasks,
      toast,
      toggleTask,
      updateTask,
    ]
  );

  return <TaskContext.Provider value={value}>{children}</TaskContext.Provider>;
}
