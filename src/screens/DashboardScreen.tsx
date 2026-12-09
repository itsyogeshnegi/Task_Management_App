import React, { useCallback, useMemo, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  View,
  useWindowDimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { styled } from 'styled-components/native';
import { BrandLogo } from '../components/common/BrandLogo';
import { ConfirmDialog } from '../components/common/ConfirmDialog';
import type { EmptyStateVariant } from '../components/common/EmptyState';
import { LoadingState } from '../components/common/LoadingState';
import { ToastBanner } from '../components/common/ToastBanner';
import { QuickAddBar } from '../components/tasks/QuickAddBar';
import { TaskFilters } from '../components/tasks/TaskFilters';
import { TaskForm } from '../components/tasks/TaskForm';
import { TaskList } from '../components/tasks/TaskList';
import { TaskStats } from '../components/tasks/TaskStats';
import { useTasks } from '../hooks/useTasks';
import { useTheme } from '../hooks/useTheme';
import type { CreateTaskInput, Task } from '../types/task.types';
import { formatHeaderDate } from '../utils/date.utils';

const ScreenRoot = styled.View`
  flex: 1;
  background-color: ${({ theme }) => theme.colors.background};
`;

const TopBrandBar = styled.View`
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  margin-bottom: ${({ theme }) => theme.spacing.md}px;
`;

const DatePill = styled.View`
  min-height: 36px;
  padding-horizontal: 12px;
  border-radius: ${({ theme }) => theme.radii.pill}px;
  background-color: ${({ theme }) => theme.colors.surface};
  border-width: 1px;
  border-color: ${({ theme }) => theme.colors.border};
  flex-direction: row;
  align-items: center;
  margin-right: 8px;
`;

const DateText = styled.Text`
  margin-left: 6px;
  font-family: ${({ theme }) => theme.typography.fonts.medium};
  font-size: ${({ theme }) => theme.typography.sizes.xs}px;
  color: ${({ theme }) => theme.colors.textSecondary};
`;

const ThemeToggleButton = styled.Pressable`
  min-width: 44px;
  min-height: 44px;
  padding-horizontal: 12px;
  border-radius: ${({ theme }) => theme.radii.pill}px;
  border-width: 1px;
  border-color: ${({ theme }) => theme.colors.border};
  background-color: ${({ theme }) => theme.colors.surface};
  flex-direction: row;
  align-items: center;
  justify-content: center;
`;

const ThemeToggleLabel = styled.Text`
  margin-left: 6px;
  font-family: ${({ theme }) => theme.typography.fonts.medium};
  font-size: ${({ theme }) => theme.typography.sizes.xs}px;
  color: ${({ theme }) => theme.colors.textPrimary};
`;

const HeroHeading = styled.Text`
  font-family: ${({ theme }) => theme.typography.fonts.bold};
  font-size: ${({ theme }) => theme.typography.sizes.display}px;
  line-height: ${({ theme }) => theme.typography.lineHeights.display}px;
  color: ${({ theme }) => theme.colors.textPrimary};
  letter-spacing: -0.6px;
`;

const HeroSubtitle = styled.Text`
  margin-top: 4px;
  font-family: ${({ theme }) => theme.typography.fonts.regular};
  font-size: ${({ theme }) => theme.typography.sizes.md}px;
  line-height: ${({ theme }) => theme.typography.lineHeights.md}px;
  color: ${({ theme }) => theme.colors.textSecondary};
`;

const ErrorBanner = styled.View`
  flex-direction: row;
  align-items: center;
  padding: 12px 14px;
  border-radius: ${({ theme }) => theme.radii.md}px;
  background-color: ${({ theme }) => theme.colors.errorSoft};
  border-width: 1px;
  border-color: ${({ theme }) => theme.colors.error};
`;

const ErrorBannerText = styled.Text`
  flex: 1;
  margin-left: 8px;
  margin-right: 8px;
  font-family: ${({ theme }) => theme.typography.fonts.medium};
  font-size: ${({ theme }) => theme.typography.sizes.xs}px;
  color: ${({ theme }) => theme.colors.error};
`;

const ListSectionTitle = styled.Text`
  font-family: ${({ theme }) => theme.typography.fonts.semiBold};
  font-size: ${({ theme }) => theme.typography.sizes.sm}px;
  color: ${({ theme }) => theme.colors.textSecondary};
  text-transform: uppercase;
  letter-spacing: 0.5px;
  margin-top: 4px;
`;

const ToastOverlay = styled.View<{ $bottom: number }>`
  position: absolute;
  left: 16px;
  right: 16px;
  bottom: ${({ $bottom }) => $bottom}px;
  align-items: center;
`;

export function DashboardScreen() {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const { theme, isDark, toggleTheme } = useTheme();
  const {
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
    dismissToast,
    addTask,
    updateTask,
    deleteTask,
    toggleTask,
    clearFilters,
  } = useTasks();

  const [formVisible, setFormVisible] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [draftTitle, setDraftTitle] = useState('');
  const [taskToDelete, setTaskToDelete] = useState<Task | null>(null);

  const isWide = width >= 768;
  const isCompactHeader = width < 520;
  const horizontalPadding = isWide ? 24 : 16;
  const todayLabel = useMemo(() => formatHeaderDate(), []);

  const handleQuickAdd = useCallback(
    (title: string, category: string): boolean => Boolean(addTask({ title, category })),
    [addTask]
  );

  const handleOpenCreateModal = useCallback((initialDraft = '') => {
    setEditingTask(null);
    setDraftTitle(initialDraft);
    setFormVisible(true);
  }, []);

  const handleOpenEditModal = useCallback((task: Task) => {
    setEditingTask(task);
    setDraftTitle('');
    setFormVisible(true);
  }, []);

  const handleFormSubmit = useCallback(
    (values: CreateTaskInput, editingId?: string): boolean =>
      editingId ? updateTask({ id: editingId, ...values }) : Boolean(addTask(values)),
    [addTask, updateTask]
  );

  const handleConfirmDelete = useCallback(() => {
    if (!taskToDelete) return;
    deleteTask(taskToDelete.id);
    setTaskToDelete(null);
  }, [deleteTask, taskToDelete]);

  const emptyVariant = useMemo<EmptyStateVariant>(() => {
    if (tasks.length === 0) return 'no-tasks';
    if (searchQuery.trim() || selectedCategory !== 'All') return 'no-results';
    if (filter === 'active') return 'no-active';
    if (filter === 'completed') return 'no-completed';
    return 'no-results';
  }, [filter, searchQuery, selectedCategory, tasks.length]);

  const handleEmptyAction = useCallback(() => {
    if (emptyVariant === 'no-tasks' || emptyVariant === 'no-active') {
      handleOpenCreateModal('');
      return;
    }
    if (emptyVariant === 'no-completed') {
      setFilter('active');
      return;
    }
    clearFilters();
  }, [clearFilters, emptyVariant, handleOpenCreateModal, setFilter]);

  if (isLoading) {
    return <LoadingState />;
  }

  const headerContent = (
    <View style={{ gap: theme.spacing.md, marginBottom: theme.spacing.sm }}>
      <View>
        <TopBrandBar>
          <BrandLogo size={isCompactHeader ? 'sm' : 'md'} showText />

          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            {!isCompactHeader ? (
              <DatePill>
                <Ionicons name="calendar-outline" size={14} color={theme.colors.primary} />
                <DateText>{todayLabel}</DateText>
              </DatePill>
            ) : null}

            <ThemeToggleButton
              onPress={toggleTheme}
              style={({ pressed }) => (pressed ? { opacity: 0.78 } : undefined)}
              accessibilityRole="button"
              accessibilityLabel={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
            >
              <Ionicons
                name={isDark ? 'sunny-outline' : 'moon-outline'}
                size={18}
                color={isDark ? theme.colors.warning : theme.colors.primary}
              />
              {!isCompactHeader ? (
                <ThemeToggleLabel>{isDark ? 'Light' : 'Dark'}</ThemeToggleLabel>
              ) : null}
            </ThemeToggleButton>
          </View>
        </TopBrandBar>

        {isCompactHeader ? (
          <DatePill style={{ alignSelf: 'flex-start', marginBottom: 12 }}>
            <Ionicons name="calendar-outline" size={14} color={theme.colors.primary} />
            <DateText>{todayLabel}</DateText>
          </DatePill>
        ) : null}

        <HeroHeading accessibilityRole="header">My Tasks</HeroHeading>
        <HeroSubtitle>A little progress every day adds up.</HeroSubtitle>
      </View>

      {storageError ? (
        <ErrorBanner accessibilityRole="alert">
          <Ionicons name="alert-circle-outline" size={18} color={theme.colors.error} />
          <ErrorBannerText>{storageError}</ErrorBannerText>
          <Pressable
            onPress={dismissStorageError}
            accessibilityRole="button"
            accessibilityLabel="Dismiss storage warning"
            hitSlop={8}
          >
            <Ionicons name="close" size={16} color={theme.colors.error} />
          </Pressable>
        </ErrorBanner>
      ) : null}

      <TaskStats stats={stats} />

      <QuickAddBar
        defaultCategory={selectedCategory}
        onQuickAdd={handleQuickAdd}
        onOpenDetailedForm={handleOpenCreateModal}
      />

      <TaskFilters
        filter={filter}
        filterCounts={filterCounts}
        onFilterChange={setFilter}
        sortBy={sortBy}
        onSortChange={setSortBy}
        selectedCategory={selectedCategory}
        onCategoryChange={setSelectedCategory}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
      />

      <ListSectionTitle>
        {filteredTasks.length === 1 ? '1 Task' : `${filteredTasks.length} Tasks`}
      </ListSectionTitle>
    </View>
  );

  return (
    <ScreenRoot style={{ paddingTop: insets.top }}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={{ flex: 1 }}
      >
        <TaskList
          tasks={filteredTasks}
          emptyVariant={emptyVariant}
          onEmptyAction={handleEmptyAction}
          onToggleTask={toggleTask}
          onEditTask={handleOpenEditModal}
          onDeleteTask={setTaskToDelete}
          ListHeaderComponent={headerContent}
          horizontalPadding={horizontalPadding}
          maxContentWidth={840}
          bottomPadding={Math.max(insets.bottom + 84, 96)}
        />
      </KeyboardAvoidingView>

      <TaskForm
        visible={formVisible}
        editingTask={editingTask}
        initialTitle={draftTitle}
        initialCategory={selectedCategory}
        onClose={() => setFormVisible(false)}
        onSubmit={handleFormSubmit}
      />

      <ConfirmDialog
        visible={Boolean(taskToDelete)}
        title="Delete Task?"
        message={
          taskToDelete
            ? `Are you sure you want to permanently delete "${taskToDelete.title}"? This action cannot be undone.`
            : ''
        }
        confirmLabel="Delete"
        cancelLabel="Cancel"
        destructive
        onConfirm={handleConfirmDelete}
        onCancel={() => setTaskToDelete(null)}
      />

      <ToastOverlay pointerEvents="box-none" $bottom={Math.max(insets.bottom + 16, 20)}>
        <ToastBanner toast={toast} onDismiss={dismissToast} />
      </ToastOverlay>
    </ScreenRoot>
  );
}
