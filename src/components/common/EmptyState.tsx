import React from 'react';
import { Ionicons } from '@expo/vector-icons';
import { styled } from 'styled-components/native';
import { useTheme } from '../../hooks/useTheme';
import { getCardShadow } from '../../theme/shadows';
import { Button } from './Button';

export type EmptyStateVariant =
  | 'no-tasks'
  | 'no-active'
  | 'no-completed'
  | 'no-results';

interface EmptyStateProps {
  variant: EmptyStateVariant;
  onAction?: () => void;
}

const Container = styled.View`
  align-items: center;
  justify-content: center;
  padding: ${({ theme }) => theme.spacing.xl}px ${({ theme }) => theme.spacing.lg}px;
  border-radius: ${({ theme }) => theme.radii.lg}px;
  background-color: ${({ theme }) => theme.colors.surface};
  border-width: 1px;
  border-color: ${({ theme }) => theme.colors.border};
`;

const IconCircle = styled.View<{ $tone: 'primary' | 'success' | 'neutral' }>`
  width: 60px;
  height: 60px;
  border-radius: 30px;
  align-items: center;
  justify-content: center;
  margin-bottom: ${({ theme }) => theme.spacing.md}px;
  background-color: ${({ $tone, theme }) => {
    if ($tone === 'success') return theme.colors.successSoft;
    if ($tone === 'primary') return theme.colors.primarySoft;
    return theme.colors.elevatedSurface;
  }};
`;

const Title = styled.Text`
  font-family: ${({ theme }) => theme.typography.fonts.semiBold};
  font-size: ${({ theme }) => theme.typography.sizes.lg}px;
  line-height: ${({ theme }) => theme.typography.lineHeights.lg}px;
  color: ${({ theme }) => theme.colors.textPrimary};
  text-align: center;
  margin-bottom: 6px;
`;

const Description = styled.Text`
  font-family: ${({ theme }) => theme.typography.fonts.regular};
  font-size: ${({ theme }) => theme.typography.sizes.sm}px;
  line-height: ${({ theme }) => theme.typography.lineHeights.sm}px;
  color: ${({ theme }) => theme.colors.textSecondary};
  text-align: center;
  max-width: 340px;
`;

const CONTENT_MAP: Record<
  EmptyStateVariant,
  {
    icon: keyof typeof Ionicons.glyphMap;
    tone: 'primary' | 'success' | 'neutral';
    title: string;
    description: string;
    actionLabel: string;
    actionIcon: keyof typeof Ionicons.glyphMap;
  }
> = {
  'no-tasks': {
    icon: 'sparkles-outline',
    tone: 'primary',
    title: 'Your workspace is clear',
    description:
      'Add your first task above to start organizing your day with priorities, categories, and due dates.',
    actionLabel: 'Create first task',
    actionIcon: 'add-circle-outline',
  },
  'no-active': {
    icon: 'checkmark-circle-outline',
    tone: 'success',
    title: 'All caught up',
    description:
      'Every task on your list is complete. Enjoy the momentum or add something new when ready.',
    actionLabel: 'Add a task',
    actionIcon: 'add-outline',
  },
  'no-completed': {
    icon: 'hourglass-outline',
    tone: 'neutral',
    title: 'No completed tasks yet',
    description:
      'Check off a task when you finish it and your progress will show up here.',
    actionLabel: 'View active tasks',
    actionIcon: 'list-outline',
  },
  'no-results': {
    icon: 'search-outline',
    tone: 'neutral',
    title: 'No matching tasks',
    description:
      'Try adjusting your search query, status filter, or selected category to see more tasks.',
    actionLabel: 'Clear filters',
    actionIcon: 'refresh-outline',
  },
};

export function EmptyState({ variant, onAction }: EmptyStateProps) {
  const { theme, mode } = useTheme();
  const content = CONTENT_MAP[variant];

  const iconColor =
    content.tone === 'success'
      ? theme.colors.success
      : content.tone === 'primary'
        ? theme.colors.primary
        : theme.colors.textSecondary;

  return (
    <Container style={getCardShadow(mode)}>
      <IconCircle $tone={content.tone}>
        <Ionicons name={content.icon} size={28} color={iconColor} />
      </IconCircle>
      <Title>{content.title}</Title>
      <Description>{content.description}</Description>
      {onAction ? (
        <Button
          label={content.actionLabel}
          iconName={content.actionIcon}
          variant={variant === 'no-tasks' ? 'primary' : 'secondary'}
          size="sm"
          onPress={onAction}
          style={{ marginTop: theme.spacing.md }}
        />
      ) : null}
    </Container>
  );
}
