export type TaskPriority = 'low' | 'medium' | 'high';

export type TaskFilter = 'all' | 'active' | 'completed';

export type TaskSort = 'newest' | 'oldest' | 'dueDate' | 'priority';

export type DefaultCategory = 'Personal' | 'Work' | 'Study' | 'Shopping' | 'Other';

export interface Task {
  id: string;
  title: string;
  description?: string;
  completed: boolean;
  priority: TaskPriority;
  category: string;
  tags: string[];
  dueDate?: string;
  createdAt: string;
  updatedAt: string;
  completedAt?: string;
}

export interface CreateTaskInput {
  title: string;
  description?: string;
  priority?: TaskPriority;
  category?: string;
  tags?: string[];
  dueDate?: string;
}

export interface UpdateTaskInput {
  id: string;
  title?: string;
  description?: string;
  priority?: TaskPriority;
  category?: string;
  tags?: string[];
  dueDate?: string;
}

export type TaskAction =
  | { type: 'HYDRATE_TASKS'; payload: Task[] }
  | { type: 'ADD_TASK'; payload: Task }
  | { type: 'UPDATE_TASK'; payload: UpdateTaskInput & { updatedAt: string } }
  | { type: 'DELETE_TASK'; payload: { id: string } }
  | {
      type: 'TOGGLE_TASK';
      payload: { id: string; completedAt?: string; updatedAt: string };
    };

export interface TaskStats {
  total: number;
  active: number;
  completed: number;
  completionPercentage: number;
  overdue: number;
}

export type ToastType = 'success' | 'error' | 'info';

export interface ToastMessage {
  id: string;
  type: ToastType;
  message: string;
}

export interface TaskContextValue {
  tasks: Task[];
  filteredTasks: Task[];
  stats: TaskStats;
  filterCounts: Record<TaskFilter, number>;
  filter: TaskFilter;
  setFilter: (filter: TaskFilter) => void;
  sortBy: TaskSort;
  setSortBy: (sort: TaskSort) => void;
  selectedCategory: string;
  setSelectedCategory: (category: string) => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  isLoading: boolean;
  storageError: string | null;
  dismissStorageError: () => void;
  toast: ToastMessage | null;
  showToast: (type: ToastType, message: string) => void;
  dismissToast: () => void;
  addTask: (input: CreateTaskInput) => Task | null;
  updateTask: (input: UpdateTaskInput) => boolean;
  deleteTask: (id: string) => void;
  toggleTask: (id: string) => void;
  clearFilters: () => void;
}
