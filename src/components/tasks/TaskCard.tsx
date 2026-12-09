import React, { memo, useState } from 'react';
import {
  Animated,
  Platform,
  View,
  type TextLayoutEvent,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { styled } from 'styled-components/native';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { useTheme } from '../../hooks/useTheme';
import { getCardShadow } from '../../theme/shadows';
import type { Task, TaskPriority } from '../../types/task.types';
import { getDueDateInfo } from '../../utils/date.utils';
import { PRIORITY_LABELS } from '../../utils/task.utils';

type TextLayoutLine = TextLayoutEvent['nativeEvent']['lines'][number];

interface TaskCardProps {
  task: Task;
  onToggle: (id: string) => void;
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
}

const CardOuter = styled.View<{ $completed: boolean; $overdue: boolean }>`
  border-radius: ${({ theme }) => theme.radii.lg}px;
  background-color: ${({ theme }) => theme.colors.surface};
  border-width: 1px;
  border-color: ${({ $overdue, theme }) =>
    $overdue ? theme.colors.error : theme.colors.border};
  margin-bottom: ${({ theme }) => theme.spacing.sm}px;
  overflow: hidden;
  opacity: ${({ $completed }) => ($completed ? 0.78 : 1)};
`;

const CardInner = styled.View`
  flex-direction: row;
  align-items: flex-start;
  padding: ${({ theme }) => theme.spacing.md}px;
  padding-left: 14px;
`;

const PriorityStripe = styled.View<{ $priority: TaskPriority; $completed: boolean }>`
  position: absolute;
  left: 0;
  top: 0;
  bottom: 0;
  width: 4px;
  background-color: ${({ $priority, $completed, theme }) => {
    if ($completed) return theme.colors.borderStrong;
    if ($priority === 'high') return theme.colors.priorityHigh;
    if ($priority === 'medium') return theme.colors.priorityMedium;
    return theme.colors.priorityLow;
  }};
`;

const CheckboxHitArea = styled.Pressable`
  width: 44px;
  height: 44px;
  margin-left: -6px;
  margin-top: -8px;
  margin-right: 4px;
  align-items: center;
  justify-content: center;
`;

const CheckboxBox = styled(Animated.View)<{ $checked: boolean }>`
  width: 22px;
  height: 22px;
  border-radius: 7px;
  border-width: 2px;
  border-color: ${({ $checked, theme }) =>
    $checked ? theme.colors.primary : theme.colors.borderStrong};
  background-color: ${({ $checked, theme }) =>
    $checked ? theme.colors.primary : 'transparent'};
  align-items: center;
  justify-content: center;
`;

const ContentColumn = styled.View`
  flex: 1;
  min-width: 0;
`;

const HeaderRow = styled.View`
  flex-direction: row;
  align-items: flex-start;
  justify-content: space-between;
`;

const TextContainer = styled.View<{ $flex?: boolean }>`
  flex: ${({ $flex }) => ($flex ? 1 : 0)};
  position: relative;
`;

const TitleText = styled.Text<{ $completed: boolean }>`
  font-family: ${({ theme }) => theme.typography.fonts.semiBold};
  font-size: ${({ theme }) => theme.typography.sizes.md}px;
  line-height: ${({ theme }) => theme.typography.lineHeights.md}px;
  color: ${({ $completed, theme }) =>
    $completed ? theme.colors.textMuted : theme.colors.textPrimary};
`;

const DescriptionText = styled.Text<{ $completed: boolean }>`
  font-family: ${({ theme }) => theme.typography.fonts.regular};
  font-size: ${({ theme }) => theme.typography.sizes.sm}px;
  line-height: ${({ theme }) => theme.typography.lineHeights.sm}px;
  color: ${({ $completed, theme }) =>
    $completed ? theme.colors.textMuted : theme.colors.textSecondary};
`;

const StrikeBar = styled.View`
  position: absolute;
  height: 1.5px;
  border-radius: 1px;
  background-color: ${({ theme }) => theme.colors.textMuted};
`;

const ActionsGroup = styled.View`
  flex-direction: row;
  align-items: center;
  margin-top: -8px;
  margin-right: -8px;
`;

const IconActionButton = styled.Pressable`
  width: 44px;
  height: 44px;
  border-radius: ${({ theme }) => theme.radii.md}px;
  align-items: center;
  justify-content: center;
`;

const MetaRow = styled.View`
  flex-direction: row;
  flex-wrap: wrap;
  align-items: center;
  margin-top: 10px;
`;

const Badge = styled.View<{ $bg: string }>`
  flex-direction: row;
  align-items: center;
  padding-horizontal: 9px;
  padding-vertical: 4px;
  border-radius: ${({ theme }) => theme.radii.pill}px;
  background-color: ${({ $bg }) => $bg};
  margin-right: 6px;
  margin-bottom: 4px;
`;

const BadgeText = styled.Text<{ $color: string }>`
  margin-left: 4px;
  font-family: ${({ theme }) => theme.typography.fonts.medium};
  font-size: ${({ theme }) => theme.typography.sizes.xs}px;
  color: ${({ $color }) => $color};
`;

const TagChip = styled.View`
  padding-horizontal: 8px;
  padding-vertical: 3px;
  border-radius: ${({ theme }) => theme.radii.sm}px;
  background-color: ${({ theme }) => theme.colors.elevatedSurface};
  border-width: 1px;
  border-color: ${({ theme }) => theme.colors.border};
  margin-right: 6px;
  margin-bottom: 4px;
`;

const TagText = styled.Text`
  font-family: ${({ theme }) => theme.typography.fonts.medium};
  font-size: 11px;
  color: ${({ theme }) => theme.colors.textSecondary};
`;

const CATEGORY_ICONS: Record<string, keyof typeof Ionicons.glyphMap> = {
  work: 'briefcase-outline',
  study: 'book-outline',
  shopping: 'cart-outline',
  personal: 'person-outline',
};

const PRIORITY_ICONS: Record<TaskPriority, keyof typeof Ionicons.glyphMap> = {
  high: 'alert-circle-outline',
  medium: 'flag-outline',
  low: 'arrow-down-circle-outline',
};

function StrikeableText({
  children,
  completed,
  variant,
  numberOfLines,
}: {
  children: string;
  completed: boolean;
  variant: 'title' | 'description';
  numberOfLines?: number;
}) {
  const { theme } = useTheme();
  const [measuredLines, setMeasuredLines] = useState<TextLayoutLine[]>([]);
  const isAndroid = Platform.OS === 'android';

  // Android Fabric can drop textDecorationLine on custom fonts, so draw measured line bars when available.
  const useAndroidOverlay = isAndroid && completed && measuredLines.length > 0;
  const TextComponent = variant === 'title' ? TitleText : DescriptionText;

  return (
    <TextContainer
      $flex={variant === 'title'}
      style={variant === 'title' ? { marginRight: 8 } : { marginTop: 4 }}
    >
      <TextComponent
        key={completed ? 'done' : 'active'}
        $completed={completed}
        numberOfLines={numberOfLines}
        onTextLayout={
          isAndroid ? (e: TextLayoutEvent) => setMeasuredLines(e.nativeEvent.lines) : undefined
        }
        style={{
          textDecorationLine: completed && !useAndroidOverlay ? 'line-through' : 'none',
          textDecorationStyle: 'solid',
          textDecorationColor: theme.colors.textMuted,
        }}
      >
        {children}
      </TextComponent>

      {useAndroidOverlay ? (
        <View
          pointerEvents="none"
          style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0 }}
        >
          {measuredLines.map((line, index) => {
            if (line.width <= 0) return null;
            const middleOffset =
              line.ascender > 0 && line.xHeight > 0
                ? line.ascender - line.xHeight * 0.45
                : line.height * 0.54;
            return (
              <StrikeBar
                key={`${index}_${line.text}`}
                testID={`${variant}-strike-bar-${index}`}
                style={{ left: line.x, top: line.y + middleOffset, width: line.width }}
              />
            );
          })}
        </View>
      ) : null}
    </TextContainer>
  );
}

export const TaskCard = memo(function TaskCard({
  task,
  onToggle,
  onEdit,
  onDelete,
}: TaskCardProps) {
  const { theme, mode } = useTheme();
  const reduceMotion = useReducedMotion();
  const [checkScale] = useState(() => new Animated.Value(1));

  const handleTogglePress = () => {
    if (!reduceMotion) {
      Animated.sequence([
        Animated.timing(checkScale, {
          toValue: 0.85,
          duration: 80,
          useNativeDriver: true,
        }),
        Animated.spring(checkScale, {
          toValue: 1,
          friction: 5,
          useNativeDriver: true,
        }),
      ]).start();
    }
    onToggle(task.id);
  };

  const dueInfo = getDueDateInfo(task.dueDate, task.completed);

  const priorityColors: Record<TaskPriority, { fg: string; bg: string }> = {
    high: { fg: theme.colors.priorityHigh, bg: theme.colors.priorityHighSoft },
    medium: { fg: theme.colors.priorityMedium, bg: theme.colors.priorityMediumSoft },
    low: { fg: theme.colors.priorityLow, bg: theme.colors.priorityLowSoft },
  };
  const { fg: priorityColor, bg: priorityBg } = priorityColors[task.priority];

  const dueColor = dueInfo.isOverdue
    ? theme.colors.error
    : dueInfo.isToday
      ? theme.colors.primary
      : dueInfo.isTomorrow
        ? theme.colors.warning
        : theme.colors.textSecondary;

  const dueBg = dueInfo.isOverdue
    ? theme.colors.errorSoft
    : dueInfo.isToday
      ? theme.colors.primarySoft
      : dueInfo.isTomorrow
        ? theme.colors.warningSoft
        : theme.colors.elevatedSurface;

  const categoryIcon = CATEGORY_ICONS[task.category.toLowerCase()] ?? 'folder-outline';

  return (
    <CardOuter
      $completed={task.completed}
      $overdue={dueInfo.isOverdue}
      style={getCardShadow(mode)}
    >
      <PriorityStripe $priority={task.priority} $completed={task.completed} />
      <CardInner>
        <CheckboxHitArea
          onPress={handleTogglePress}
          accessibilityRole="checkbox"
          accessibilityState={{ checked: task.completed }}
          accessibilityLabel={
            task.completed
              ? `Mark "${task.title}" as active`
              : `Mark "${task.title}" as completed`
          }
          hitSlop={4}
        >
          <CheckboxBox
            $checked={task.completed}
            style={{ transform: [{ scale: checkScale }] }}
          >
            {task.completed ? (
              <Ionicons name="checkmark" size={14} color={theme.colors.textOnPrimary} />
            ) : null}
          </CheckboxBox>
        </CheckboxHitArea>

        <ContentColumn>
          <HeaderRow>
            <StrikeableText completed={task.completed} variant="title">
              {task.title}
            </StrikeableText>

            <ActionsGroup>
              <IconActionButton
                onPress={() => onEdit(task)}
                style={({ pressed }) => (pressed ? { opacity: 0.65 } : undefined)}
                accessibilityRole="button"
                accessibilityLabel={`Edit task ${task.title}`}
              >
                <Ionicons name="create-outline" size={18} color={theme.colors.textSecondary} />
              </IconActionButton>

              <IconActionButton
                onPress={() => onDelete(task)}
                style={({ pressed }) => (pressed ? { opacity: 0.65 } : undefined)}
                accessibilityRole="button"
                accessibilityLabel={`Delete task ${task.title}`}
              >
                <Ionicons name="trash-outline" size={18} color={theme.colors.textSecondary} />
              </IconActionButton>
            </ActionsGroup>
          </HeaderRow>

          {task.description ? (
            <StrikeableText
              completed={task.completed}
              variant="description"
              numberOfLines={3}
            >
              {task.description}
            </StrikeableText>
          ) : null}

          <MetaRow>
            <Badge $bg={theme.colors.primarySoft}>
              <Ionicons name={categoryIcon} size={12} color={theme.colors.primary} />
              <BadgeText $color={theme.colors.primary}>{task.category}</BadgeText>
            </Badge>

            <Badge $bg={priorityBg}>
              <Ionicons
                name={PRIORITY_ICONS[task.priority]}
                size={12}
                color={priorityColor}
              />
              <BadgeText $color={priorityColor}>{PRIORITY_LABELS[task.priority]}</BadgeText>
            </Badge>

            {dueInfo.status !== 'none' ? (
              <Badge $bg={dueBg}>
                <Ionicons
                  name={dueInfo.isOverdue ? 'warning-outline' : 'calendar-outline'}
                  size={12}
                  color={dueColor}
                />
                <BadgeText $color={dueColor}>{dueInfo.label}</BadgeText>
              </Badge>
            ) : null}

            {task.tags.map((tag) => (
              <TagChip key={tag}>
                <TagText>#{tag}</TagText>
              </TagChip>
            ))}
          </MetaRow>
        </ContentColumn>
      </CardInner>
    </CardOuter>
  );
});
