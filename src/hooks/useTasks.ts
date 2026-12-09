import { useContext } from 'react';
import { TaskContext } from '../context/TaskContext';
import type { TaskContextValue } from '../types/task.types';

export function useTasks(): TaskContextValue {
  const context = useContext(TaskContext);
  if (!context) {
    throw new Error('useTasks must be used within a TaskProvider');
  }
  return context;
}
