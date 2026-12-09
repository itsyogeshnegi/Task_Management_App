import React, { useState } from 'react';
import { Platform, Pressable, useWindowDimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { styled } from 'styled-components/native';
import { useTheme } from '../../hooks/useTheme';
import { getCardShadow } from '../../theme/shadows';
import { MAX_TITLE_LENGTH, validateTaskTitle } from '../../utils/validation';
import { Button } from '../common/Button';

interface QuickAddBarProps {
  defaultCategory: string;
  onQuickAdd: (title: string, category: string) => boolean;
  onOpenDetailedForm: (draftTitle: string) => void;
}

const Card = styled.View`
  border-radius: ${({ theme }) => theme.radii.xl}px;
  background-color: ${({ theme }) => theme.colors.surface};
  border-width: 1px;
  border-color: ${({ theme }) => theme.colors.border};
  padding: ${({ theme }) => theme.spacing.md}px;
`;

const InputRow = styled.View<{ $stacked: boolean }>`
  flex-direction: ${({ $stacked }) => ($stacked ? 'column' : 'row')};
  align-items: ${({ $stacked }) => ($stacked ? 'stretch' : 'center')};
`;

const FieldShell = styled.View<{ $focused: boolean; $hasError: boolean }>`
  flex: 1;
  flex-direction: row;
  align-items: center;
  min-height: 48px;
  padding-horizontal: ${({ theme }) => theme.spacing.sm}px;
  border-radius: ${({ theme }) => theme.radii.md}px;
  border-width: 1.5px;
  border-color: ${({ $focused, $hasError, theme }) => {
    if ($hasError) return theme.colors.error;
    if ($focused) return theme.colors.primary;
    return theme.colors.border;
  }};
  background-color: ${({ theme }) => theme.colors.elevatedSurface};
`;

const QuickInput = styled.TextInput`
  flex: 1;
  margin-left: 8px;
  font-family: ${({ theme }) => theme.typography.fonts.regular};
  font-size: ${({ theme }) => theme.typography.sizes.md}px;
  color: ${({ theme }) => theme.colors.textPrimary};
  padding-vertical: 10px;
`;

const ActionsGroup = styled.View<{ $stacked: boolean }>`
  flex-direction: row;
  align-items: center;
  margin-left: ${({ $stacked, theme }) => ($stacked ? 0 : theme.spacing.sm)}px;
  margin-top: ${({ $stacked, theme }) => ($stacked ? theme.spacing.sm : 0)}px;
`;

const DetailsButton = styled.Pressable`
  min-width: 44px;
  min-height: 44px;
  margin-left: 8px;
  padding-horizontal: 10px;
  border-radius: ${({ theme }) => theme.radii.md}px;
  border-width: 1px;
  border-color: ${({ theme }) => theme.colors.border};
  background-color: ${({ theme }) => theme.colors.surface};
  flex-direction: row;
  align-items: center;
  justify-content: center;
`;

const DetailsLabel = styled.Text`
  margin-left: 5px;
  font-family: ${({ theme }) => theme.typography.fonts.medium};
  font-size: ${({ theme }) => theme.typography.sizes.sm}px;
  color: ${({ theme }) => theme.colors.textSecondary};
`;

const ErrorRow = styled.View`
  margin-top: 8px;
  flex-direction: row;
  align-items: center;
`;

const ErrorText = styled.Text`
  margin-left: 6px;
  font-family: ${({ theme }) => theme.typography.fonts.medium};
  font-size: ${({ theme }) => theme.typography.sizes.xs}px;
  color: ${({ theme }) => theme.colors.error};
`;

export function QuickAddBar({
  defaultCategory,
  onQuickAdd,
  onOpenDetailedForm,
}: QuickAddBarProps) {
  const { theme, mode } = useTheme();
  const { width } = useWindowDimensions();
  const isStacked = width < 480;

  const [title, setTitle] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [focused, setFocused] = useState(false);

  const handleChangeText = (value: string) => {
    setTitle(value);
    if (error && value.trim().length > 0) {
      setError(null);
    }
  };

  const handleSubmit = () => {
    const validation = validateTaskTitle(title);
    if (!validation.valid) {
      setError(validation.error ?? 'Please enter a task title.');
      return;
    }

    const category = defaultCategory !== 'All' ? defaultCategory : 'Personal';
    if (onQuickAdd(title.trim(), category)) {
      setTitle('');
      setError(null);
    }
  };

  const handleOpenDetails = () => {
    setError(null);
    onOpenDetailedForm(title.trim());
    setTitle('');
  };

  const webOutlineReset =
    Platform.OS === 'web' ? ({ outlineStyle: 'none' } as Record<string, string>) : undefined;

  return (
    <Card style={getCardShadow(mode)}>
      <InputRow $stacked={isStacked}>
        <FieldShell $focused={focused} $hasError={Boolean(error)}>
          <Ionicons
            name="add-circle-outline"
            size={20}
            color={error ? theme.colors.error : focused ? theme.colors.primary : theme.colors.textMuted}
          />
          <QuickInput
            value={title}
            onChangeText={handleChangeText}
            placeholder="What needs to be done?"
            placeholderTextColor={theme.colors.textMuted}
            returnKeyType="done"
            onSubmitEditing={handleSubmit}
            maxLength={MAX_TITLE_LENGTH + 20}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            accessibilityLabel="New task title"
            style={webOutlineReset}
          />
          {title.length > 0 ? (
            <Pressable
              onPress={() => {
                setTitle('');
                setError(null);
              }}
              accessibilityRole="button"
              accessibilityLabel="Clear task input"
              hitSlop={8}
              style={{
                minWidth: 32,
                minHeight: 32,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Ionicons name="close-circle" size={18} color={theme.colors.textMuted} />
            </Pressable>
          ) : null}
        </FieldShell>

        <ActionsGroup $stacked={isStacked}>
          <Button
            label="Add Task"
            iconName="add"
            onPress={handleSubmit}
            style={isStacked ? { flex: 1 } : undefined}
          />
          <DetailsButton
            onPress={handleOpenDetails}
            style={({ pressed }) => (pressed ? { opacity: 0.75 } : undefined)}
            accessibilityRole="button"
            accessibilityLabel="Add task with details, priority, category, and due date"
          >
            <Ionicons name="options-outline" size={18} color={theme.colors.textSecondary} />
            <DetailsLabel>Details</DetailsLabel>
          </DetailsButton>
        </ActionsGroup>
      </InputRow>

      {error ? (
        <ErrorRow accessibilityLiveRegion="polite">
          <Ionicons name="alert-circle" size={15} color={theme.colors.error} />
          <ErrorText>{error}</ErrorText>
        </ErrorRow>
      ) : null}
    </Card>
  );
}
