import React from 'react';
import { useWindowDimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { styled } from 'styled-components/native';
import { useTheme } from '../../hooks/useTheme';
import { getCardShadow } from '../../theme/shadows';
import type { TaskStats as TaskStatsModel } from '../../types/task.types';
import { TaskProgress } from './TaskProgress';

interface TaskStatsProps {
  stats: TaskStatsModel;
}

const Card = styled.View`
  border-radius: ${({ theme }) => theme.radii.xl}px;
  background-color: ${({ theme }) => theme.colors.surface};
  border-width: 1px;
  border-color: ${({ theme }) => theme.colors.border};
  padding: ${({ theme }) => theme.spacing.md}px;
`;

const TopRow = styled.View`
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  margin-bottom: ${({ theme }) => theme.spacing.sm}px;
`;

const TitleGroup = styled.View`
  flex: 1;
  margin-right: ${({ theme }) => theme.spacing.sm}px;
`;

const Overline = styled.Text`
  font-family: ${({ theme }) => theme.typography.fonts.semiBold};
  font-size: ${({ theme }) => theme.typography.sizes.xs}px;
  color: ${({ theme }) => theme.colors.textSecondary};
  text-transform: uppercase;
  letter-spacing: 0.6px;
`;

const SummaryLine = styled.Text`
  margin-top: 2px;
  font-family: ${({ theme }) => theme.typography.fonts.medium};
  font-size: ${({ theme }) => theme.typography.sizes.sm}px;
  color: ${({ theme }) => theme.colors.textPrimary};
`;

const PercentBadge = styled.View<{ $complete: boolean }>`
  padding-horizontal: 12px;
  padding-vertical: 6px;
  border-radius: ${({ theme }) => theme.radii.pill}px;
  background-color: ${({ $complete, theme }) =>
    $complete ? theme.colors.successSoft : theme.colors.primarySoft};
`;

const PercentText = styled.Text<{ $complete: boolean }>`
  font-family: ${({ theme }) => theme.typography.fonts.bold};
  font-size: ${({ theme }) => theme.typography.sizes.md}px;
  color: ${({ $complete, theme }) =>
    $complete ? theme.colors.success : theme.colors.primary};
`;

const ProgressContainer = styled.View`
  margin-bottom: ${({ theme }) => theme.spacing.md}px;
`;

const MetricsGrid = styled.View`
  flex-direction: row;
  flex-wrap: wrap;
`;

const MetricTile = styled.View<{ $compact: boolean }>`
  flex: 1;
  min-width: ${({ $compact }) => ($compact ? 86 : 110)}px;
  border-radius: ${({ theme }) => theme.radii.md}px;
  background-color: ${({ theme }) => theme.colors.elevatedSurface};
  padding: ${({ theme }) => theme.spacing.sm}px;
  margin-right: ${({ theme }) => theme.spacing.xs}px;
`;

const LastMetricTile = styled.View<{ $compact: boolean }>`
  flex: 1;
  min-width: ${({ $compact }) => ($compact ? 86 : 110)}px;
  border-radius: ${({ theme }) => theme.radii.md}px;
  background-color: ${({ theme }) => theme.colors.elevatedSurface};
  padding: ${({ theme }) => theme.spacing.sm}px;
`;

const MetricHeader = styled.View`
  flex-direction: row;
  align-items: center;
  margin-bottom: 4px;
`;

const MetricLabel = styled.Text`
  margin-left: 5px;
  font-family: ${({ theme }) => theme.typography.fonts.medium};
  font-size: ${({ theme }) => theme.typography.sizes.xs}px;
  color: ${({ theme }) => theme.colors.textSecondary};
`;

const MetricValue = styled.Text`
  font-family: ${({ theme }) => theme.typography.fonts.bold};
  font-size: ${({ theme }) => theme.typography.sizes.xl}px;
  line-height: ${({ theme }) => theme.typography.lineHeights.xl}px;
  color: ${({ theme }) => theme.colors.textPrimary};
`;

const OverdueRow = styled.View`
  margin-top: ${({ theme }) => theme.spacing.sm}px;
  flex-direction: row;
  align-items: center;
  align-self: flex-start;
  padding-horizontal: 10px;
  padding-vertical: 5px;
  border-radius: ${({ theme }) => theme.radii.pill}px;
  background-color: ${({ theme }) => theme.colors.errorSoft};
`;

const OverdueText = styled.Text`
  margin-left: 6px;
  font-family: ${({ theme }) => theme.typography.fonts.medium};
  font-size: ${({ theme }) => theme.typography.sizes.xs}px;
  color: ${({ theme }) => theme.colors.error};
`;

export function TaskStats({ stats }: TaskStatsProps) {
  const { theme, mode } = useTheme();
  const { width } = useWindowDimensions();
  const isCompact = width < 400;

  const isAllComplete = stats.total > 0 && stats.completionPercentage === 100;

  const summaryMessage =
    stats.total === 0
      ? 'No tasks scheduled yet'
      : isAllComplete
        ? 'All tasks completed'
        : `${stats.completed} of ${stats.total} tasks completed`;

  return (
    <Card style={getCardShadow(mode)}>
      <TopRow>
        <TitleGroup>
          <Overline>Productivity Overview</Overline>
          <SummaryLine>{summaryMessage}</SummaryLine>
        </TitleGroup>

        <PercentBadge $complete={isAllComplete}>
          <PercentText $complete={isAllComplete}>
            {stats.completionPercentage}%
          </PercentText>
        </PercentBadge>
      </TopRow>

      <ProgressContainer>
        <TaskProgress percentage={stats.completionPercentage} />
      </ProgressContainer>

      <MetricsGrid>
        <MetricTile $compact={isCompact}>
          <MetricHeader>
            <Ionicons name="layers-outline" size={14} color={theme.colors.primary} />
            <MetricLabel>Total</MetricLabel>
          </MetricHeader>
          <MetricValue>{stats.total}</MetricValue>
        </MetricTile>

        <MetricTile $compact={isCompact}>
          <MetricHeader>
            <Ionicons name="radio-button-on-outline" size={14} color={theme.colors.warning} />
            <MetricLabel>Active</MetricLabel>
          </MetricHeader>
          <MetricValue>{stats.active}</MetricValue>
        </MetricTile>

        <LastMetricTile $compact={isCompact}>
          <MetricHeader>
            <Ionicons name="checkmark-circle-outline" size={14} color={theme.colors.success} />
            <MetricLabel>Done</MetricLabel>
          </MetricHeader>
          <MetricValue>{stats.completed}</MetricValue>
        </LastMetricTile>
      </MetricsGrid>

      {stats.overdue > 0 ? (
        <OverdueRow accessibilityLiveRegion="polite">
          <Ionicons name="alert-circle-outline" size={14} color={theme.colors.error} />
          <OverdueText>
            {stats.overdue} overdue {stats.overdue === 1 ? 'task' : 'tasks'} needing attention
          </OverdueText>
        </OverdueRow>
      ) : null}
    </Card>
  );
}
