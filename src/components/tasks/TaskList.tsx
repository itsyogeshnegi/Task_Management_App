import React, { type ReactElement, useCallback } from 'react';
import { FlatList, type ListRenderItem } from 'react-native';
import type { Task } from '../../types/task.types';
import { EmptyState, type EmptyStateVariant } from '../common/EmptyState';
import { TaskCard } from './TaskCard';

interface TaskListProps {
  tasks: Task[];
  emptyVariant: EmptyStateVariant;
  onEmptyAction: () => void;
  onToggleTask: (id: string) => void;
  onEditTask: (task: Task) => void;
  onDeleteTask: (task: Task) => void;
  ListHeaderComponent: ReactElement;
  horizontalPadding: number;
  maxContentWidth: number;
  bottomPadding: number;
}

export function TaskList({
  tasks,
  emptyVariant,
  onEmptyAction,
  onToggleTask,
  onEditTask,
  onDeleteTask,
  ListHeaderComponent,
  horizontalPadding,
  maxContentWidth,
  bottomPadding,
}: TaskListProps) {
  const renderItem = useCallback<ListRenderItem<Task>>(
    ({ item }) => (
      <TaskCard
        task={item}
        onToggle={onToggleTask}
        onEdit={onEditTask}
        onDelete={onDeleteTask}
      />
    ),
    [onDeleteTask, onEditTask, onToggleTask]
  );

  const keyExtractor = useCallback((item: Task) => item.id, []);

  return (
    <FlatList
      data={tasks}
      renderItem={renderItem}
      keyExtractor={keyExtractor}
      ListHeaderComponent={ListHeaderComponent}
      ListEmptyComponent={
        <EmptyState variant={emptyVariant} onAction={onEmptyAction} />
      }
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
      removeClippedSubviews={false}
      initialNumToRender={12}
      maxToRenderPerBatch={12}
      windowSize={7}
      contentContainerStyle={{
        width: '100%',
        maxWidth: maxContentWidth,
        alignSelf: 'center',
        paddingHorizontal: horizontalPadding,
        paddingTop: 12,
        paddingBottom: bottomPadding,
      }}
    />
  );
}
