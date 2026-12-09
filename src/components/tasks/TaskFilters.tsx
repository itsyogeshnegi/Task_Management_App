import React, { useState } from 'react';
import { Modal, ScrollView, useWindowDimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { styled } from 'styled-components/native';
import { useTheme } from '../../hooks/useTheme';
import { getElevatedShadow } from '../../theme/shadows';
import type { TaskFilter, TaskSort } from '../../types/task.types';
import { DEFAULT_CATEGORIES, SORT_LABELS } from '../../utils/task.utils';
import { Input } from '../common/Input';

interface TaskFiltersProps {
  filter: TaskFilter;
  filterCounts: Record<TaskFilter, number>;
  onFilterChange: (filter: TaskFilter) => void;
  sortBy: TaskSort;
  onSortChange: (sort: TaskSort) => void;
  selectedCategory: string;
  onCategoryChange: (category: string) => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
}

const Container = styled.View`
  width: 100%;
`;

const SegmentedShell = styled.View`
  flex-direction: row;
  background-color: ${({ theme }) => theme.colors.elevatedSurface};
  border-radius: ${({ theme }) => theme.radii.md}px;
  border-width: 1px;
  border-color: ${({ theme }) => theme.colors.border};
  padding: 4px;
  margin-bottom: ${({ theme }) => theme.spacing.sm}px;
`;

const SegmentButton = styled.Pressable<{ $active: boolean }>`
  flex: 1;
  min-height: 38px;
  padding-horizontal: 10px;
  padding-vertical: 6px;
  border-radius: ${({ theme }) => theme.radii.sm}px;
  background-color: ${({ $active, theme }) =>
    $active ? theme.colors.surface : 'transparent'};
  flex-direction: row;
  align-items: center;
  justify-content: center;
`;

const SegmentLabel = styled.Text<{ $active: boolean }>`
  font-family: ${({ $active, theme }) =>
    $active ? theme.typography.fonts.semiBold : theme.typography.fonts.medium};
  font-size: ${({ theme }) => theme.typography.sizes.sm}px;
  color: ${({ $active, theme }) =>
    $active ? theme.colors.textPrimary : theme.colors.textSecondary};
`;

const CountPill = styled.View<{ $active: boolean }>`
  margin-left: 6px;
  padding-horizontal: 7px;
  padding-vertical: 1px;
  border-radius: ${({ theme }) => theme.radii.pill}px;
  background-color: ${({ $active, theme }) =>
    $active ? theme.colors.primarySoft : theme.colors.surface};
`;

const CountText = styled.Text<{ $active: boolean }>`
  font-family: ${({ theme }) => theme.typography.fonts.semiBold};
  font-size: 11px;
  color: ${({ $active, theme }) =>
    $active ? theme.colors.primary : theme.colors.textSecondary};
`;

const SearchSortRow = styled.View<{ $stacked: boolean }>`
  flex-direction: ${({ $stacked }) => ($stacked ? 'column' : 'row')};
  align-items: ${({ $stacked }) => ($stacked ? 'stretch' : 'center')};
  margin-bottom: ${({ theme }) => theme.spacing.sm}px;
`;

const SearchWrapper = styled.View<{ $stacked: boolean }>`
  flex: 1;
  margin-right: ${({ $stacked, theme }) => ($stacked ? 0 : theme.spacing.sm)}px;
  margin-bottom: ${({ $stacked, theme }) => ($stacked ? theme.spacing.xs : 0)}px;
`;

const SortButton = styled.Pressable`
  min-height: 44px;
  padding-horizontal: 12px;
  border-radius: ${({ theme }) => theme.radii.md}px;
  border-width: 1px;
  border-color: ${({ theme }) => theme.colors.border};
  background-color: ${({ theme }) => theme.colors.surface};
  flex-direction: row;
  align-items: center;
  justify-content: center;
`;

const SortButtonText = styled.Text`
  margin-left: 6px;
  margin-right: 4px;
  font-family: ${({ theme }) => theme.typography.fonts.medium};
  font-size: ${({ theme }) => theme.typography.sizes.sm}px;
  color: ${({ theme }) => theme.colors.textPrimary};
`;

const CategoryChip = styled.Pressable<{ $active: boolean }>`
  min-height: 36px;
  padding-horizontal: 12px;
  padding-vertical: 6px;
  margin-right: 8px;
  border-radius: ${({ theme }) => theme.radii.pill}px;
  border-width: 1px;
  border-color: ${({ $active, theme }) =>
    $active ? theme.colors.primary : theme.colors.border};
  background-color: ${({ $active, theme }) =>
    $active ? theme.colors.primarySoft : theme.colors.surface};
  flex-direction: row;
  align-items: center;
  justify-content: center;
`;

const CategoryText = styled.Text<{ $active: boolean }>`
  font-family: ${({ $active, theme }) =>
    $active ? theme.typography.fonts.semiBold : theme.typography.fonts.medium};
  font-size: ${({ theme }) => theme.typography.sizes.xs}px;
  color: ${({ $active, theme }) =>
    $active ? theme.colors.primary : theme.colors.textSecondary};
`;

const ModalBackdrop = styled.Pressable`
  flex: 1;
  background-color: ${({ theme }) => theme.colors.overlay};
  align-items: center;
  justify-content: center;
  padding: ${({ theme }) => theme.spacing.md}px;
`;

const SortMenuCard = styled.Pressable`
  width: 100%;
  max-width: 320px;
  border-radius: ${({ theme }) => theme.radii.lg}px;
  background-color: ${({ theme }) => theme.colors.surface};
  border-width: 1px;
  border-color: ${({ theme }) => theme.colors.border};
  padding: ${({ theme }) => theme.spacing.sm}px;
`;

const SortMenuTitle = styled.Text`
  padding: 8px 10px;
  font-family: ${({ theme }) => theme.typography.fonts.semiBold};
  font-size: ${({ theme }) => theme.typography.sizes.xs}px;
  color: ${({ theme }) => theme.colors.textSecondary};
  text-transform: uppercase;
  letter-spacing: 0.5px;
`;

const SortOptionRow = styled.Pressable<{ $active: boolean }>`
  min-height: 44px;
  padding-horizontal: 12px;
  border-radius: ${({ theme }) => theme.radii.md}px;
  background-color: ${({ $active, theme }) =>
    $active ? theme.colors.primarySoft : 'transparent'};
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
`;

const SortOptionText = styled.Text<{ $active: boolean }>`
  font-family: ${({ $active, theme }) =>
    $active ? theme.typography.fonts.semiBold : theme.typography.fonts.regular};
  font-size: ${({ theme }) => theme.typography.sizes.md}px;
  color: ${({ $active, theme }) =>
    $active ? theme.colors.primary : theme.colors.textPrimary};
`;

const FILTER_OPTIONS: { key: TaskFilter; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'active', label: 'Active' },
  { key: 'completed', label: 'Completed' },
];

const SORT_OPTIONS: { key: TaskSort; label: string }[] = [
  { key: 'newest', label: SORT_LABELS.newest },
  { key: 'oldest', label: SORT_LABELS.oldest },
  { key: 'dueDate', label: SORT_LABELS.dueDate },
  { key: 'priority', label: 'Highest priority first' },
];

export function TaskFilters({
  filter,
  filterCounts,
  onFilterChange,
  sortBy,
  onSortChange,
  selectedCategory,
  onCategoryChange,
  searchQuery,
  onSearchChange,
}: TaskFiltersProps) {
  const { theme, mode } = useTheme();
  const { width } = useWindowDimensions();
  const isStacked = width < 460;

  const [sortModalOpen, setSortModalOpen] = useState(false);

  const categories = ['All', ...DEFAULT_CATEGORIES];

  return (
    <Container>
      <SegmentedShell accessibilityRole="tablist">
        {FILTER_OPTIONS.map((option) => {
          const active = filter === option.key;
          return (
            <SegmentButton
              key={option.key}
              $active={active}
              onPress={() => onFilterChange(option.key)}
              accessibilityRole="tab"
              accessibilityState={{ selected: active }}
              accessibilityLabel={`${option.label} tasks, ${filterCounts[option.key]}`}
            >
              <SegmentLabel $active={active}>{option.label}</SegmentLabel>
              <CountPill $active={active}>
                <CountText $active={active}>{filterCounts[option.key]}</CountText>
              </CountPill>
            </SegmentButton>
          );
        })}
      </SegmentedShell>

      <SearchSortRow $stacked={isStacked}>
        <SearchWrapper $stacked={isStacked}>
          <Input
            value={searchQuery}
            onChangeText={onSearchChange}
            placeholder="Search tasks by title, description, or tag..."
            leftIcon="search-outline"
            onClear={() => onSearchChange('')}
            returnKeyType="search"
            accessibilityLabel="Search tasks"
          />
        </SearchWrapper>

        <SortButton
          onPress={() => setSortModalOpen(true)}
          style={({ pressed }) => (pressed ? { opacity: 0.78 } : undefined)}
          accessibilityRole="button"
          accessibilityLabel={`Sort tasks, currently ${SORT_LABELS[sortBy]}`}
        >
          <Ionicons name="swap-vertical-outline" size={16} color={theme.colors.primary} />
          <SortButtonText>{SORT_LABELS[sortBy]}</SortButtonText>
          <Ionicons name="chevron-down" size={14} color={theme.colors.textMuted} />
        </SortButton>
      </SearchSortRow>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ paddingVertical: 2 }}
      >
        {categories.map((category) => {
          const active = selectedCategory === category;
          return (
            <CategoryChip
              key={category}
              $active={active}
              onPress={() => onCategoryChange(category)}
              accessibilityRole="button"
              accessibilityState={{ selected: active }}
              accessibilityLabel={`Filter by ${category} category`}
            >
              <CategoryText $active={active}>{category}</CategoryText>
            </CategoryChip>
          );
        })}
      </ScrollView>

      <Modal
        visible={sortModalOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setSortModalOpen(false)}
        statusBarTranslucent
      >
        <ModalBackdrop
          onPress={() => setSortModalOpen(false)}
          accessibilityLabel="Close sort menu"
        >
          <SortMenuCard
            onPress={(event) => event.stopPropagation()}
            style={getElevatedShadow(mode)}
          >
            <SortMenuTitle>Sort Tasks By</SortMenuTitle>
            {SORT_OPTIONS.map((option) => {
              const active = sortBy === option.key;
              return (
                <SortOptionRow
                  key={option.key}
                  $active={active}
                  onPress={() => {
                    onSortChange(option.key);
                    setSortModalOpen(false);
                  }}
                  accessibilityRole="button"
                  accessibilityState={{ selected: active }}
                >
                  <SortOptionText $active={active}>{option.label}</SortOptionText>
                  {active ? (
                    <Ionicons name="checkmark" size={18} color={theme.colors.primary} />
                  ) : null}
                </SortOptionRow>
              );
            })}
          </SortMenuCard>
        </ModalBackdrop>
      </Modal>
    </Container>
  );
}
