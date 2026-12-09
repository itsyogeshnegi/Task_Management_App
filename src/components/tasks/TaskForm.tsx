import React, { useEffect, useRef, useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  type TextInputInstance,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { styled } from 'styled-components/native';
import { useTheme } from '../../hooks/useTheme';
import { getElevatedShadow } from '../../theme/shadows';
import type { CreateTaskInput, Task, TaskPriority } from '../../types/task.types';
import { DEFAULT_CATEGORIES, PRIORITY_LABELS } from '../../utils/task.utils';
import {
  MAX_DESCRIPTION_LENGTH,
  MAX_TITLE_LENGTH,
  parseTagsString,
  validateTaskDescription,
  validateTaskTitle,
} from '../../utils/validation';
import { Button } from '../common/Button';
import { DatePickerField } from '../common/DatePickerModal';
import { Input } from '../common/Input';

interface TaskFormProps {
  visible: boolean;
  editingTask: Task | null;
  initialTitle?: string;
  initialCategory?: string;
  onClose: () => void;
  onSubmit: (values: CreateTaskInput, editingId?: string) => boolean;
}

const Backdrop = styled.Pressable`
  flex: 1;
  background-color: ${({ theme }) => theme.colors.overlay};
  align-items: center;
  justify-content: center;
  padding: ${({ theme }) => theme.spacing.md}px;
`;

const ModalCard = styled.Pressable`
  width: 100%;
  max-width: 540px;
  max-height: 90%;
  border-radius: ${({ theme }) => theme.radii.xl}px;
  background-color: ${({ theme }) => theme.colors.surface};
  border-width: 1px;
  border-color: ${({ theme }) => theme.colors.border};
  overflow: hidden;
`;

const ModalHeader = styled.View`
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  padding: ${({ theme }) => theme.spacing.md}px ${({ theme }) => theme.spacing.lg}px;
  border-bottom-width: 1px;
  border-bottom-color: ${({ theme }) => theme.colors.border};
`;

const ModalTitle = styled.Text`
  font-family: ${({ theme }) => theme.typography.fonts.bold};
  font-size: ${({ theme }) => theme.typography.sizes.lg}px;
  color: ${({ theme }) => theme.colors.textPrimary};
`;

const SectionBlock = styled.View`
  margin-bottom: ${({ theme }) => theme.spacing.md}px;
`;

const SectionLabel = styled.Text`
  margin-bottom: 8px;
  font-family: ${({ theme }) => theme.typography.fonts.medium};
  font-size: ${({ theme }) => theme.typography.sizes.sm}px;
  color: ${({ theme }) => theme.colors.textPrimary};
`;

const ChipWrap = styled.View`
  flex-direction: row;
  flex-wrap: wrap;
`;

const OptionChip = styled.Pressable<{ $active: boolean; $activeBorder?: string; $activeBg?: string }>`
  min-height: 40px;
  padding-horizontal: 14px;
  padding-vertical: 8px;
  margin-right: 8px;
  margin-bottom: 8px;
  border-radius: ${({ theme }) => theme.radii.md}px;
  border-width: 1.5px;
  border-color: ${({ $active, $activeBorder, theme }) =>
    $active ? ($activeBorder ?? theme.colors.primary) : theme.colors.border};
  background-color: ${({ $active, $activeBg, theme }) =>
    $active ? ($activeBg ?? theme.colors.primarySoft) : theme.colors.elevatedSurface};
  flex-direction: row;
  align-items: center;
`;

const OptionText = styled.Text<{ $active: boolean; $activeColor?: string }>`
  font-family: ${({ $active, theme }) =>
    $active ? theme.typography.fonts.semiBold : theme.typography.fonts.medium};
  font-size: ${({ theme }) => theme.typography.sizes.sm}px;
  color: ${({ $active, $activeColor, theme }) =>
    $active ? ($activeColor ?? theme.colors.primary) : theme.colors.textSecondary};
`;

const ModalFooter = styled.View`
  flex-direction: row;
  justify-content: flex-end;
  padding: ${({ theme }) => theme.spacing.md}px ${({ theme }) => theme.spacing.lg}px;
  border-top-width: 1px;
  border-top-color: ${({ theme }) => theme.colors.border};
  background-color: ${({ theme }) => theme.colors.surface};
`;

const PRIORITIES: TaskPriority[] = ['high', 'medium', 'low'];

function TaskFormContent({
  editingTask,
  initialTitle,
  initialCategory,
  onClose,
  onSubmit,
}: {
  editingTask: Task | null;
  initialTitle: string;
  initialCategory: string;
  onClose: () => void;
  onSubmit: (values: CreateTaskInput, editingId?: string) => boolean;
}) {
  const { theme, mode } = useTheme();
  const titleInputRef = useRef<TextInputInstance>(null);

  const [title, setTitle] = useState(editingTask ? editingTask.title : initialTitle);
  const [description, setDescription] = useState(editingTask?.description ?? '');
  const [priority, setPriority] = useState<TaskPriority>(editingTask?.priority ?? 'medium');
  const [category, setCategory] = useState<string>(
    editingTask
      ? editingTask.category || 'Personal'
      : initialCategory !== 'All'
        ? initialCategory
        : 'Personal'
  );
  const [dueDate, setDueDate] = useState<string | undefined>(editingTask?.dueDate);
  const [tagsInput, setTagsInput] = useState(editingTask ? editingTask.tags.join(', ') : '');
  const [titleError, setTitleError] = useState<string | undefined>(undefined);
  const [descriptionError, setDescriptionError] = useState<string | undefined>(undefined);

  useEffect(() => {
    const timer = setTimeout(() => titleInputRef.current?.focus(), 120);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (Platform.OS !== 'web') return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const handleSave = () => {
    const titleValidation = validateTaskTitle(title);
    const descValidation = validateTaskDescription(description);

    setTitleError(titleValidation.valid ? undefined : titleValidation.error);
    setDescriptionError(descValidation.valid ? undefined : descValidation.error);

    if (!titleValidation.valid || !descValidation.valid) {
      return;
    }

    const saved = onSubmit(
      {
        title: title.trim(),
        description: description.trim() || undefined,
        priority,
        category,
        dueDate,
        tags: parseTagsString(tagsInput),
      },
      editingTask?.id
    );

    if (saved) {
      onClose();
    }
  };

  return (
    <ModalCard
      onPress={(event) => event.stopPropagation()}
      style={getElevatedShadow(mode)}
    >
      <ModalHeader>
        <ModalTitle>{editingTask ? 'Edit Task' : 'Create New Task'}</ModalTitle>
        <Pressable
          onPress={onClose}
          accessibilityRole="button"
          accessibilityLabel="Close task modal"
          hitSlop={8}
          style={{
            minWidth: 40,
            minHeight: 40,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Ionicons name="close" size={22} color={theme.colors.textSecondary} />
        </Pressable>
      </ModalHeader>

      <ScrollView
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingHorizontal: theme.spacing.lg,
          paddingVertical: theme.spacing.md,
        }}
      >
        <SectionBlock>
          <Input
            ref={titleInputRef}
            label="Task Title *"
            value={title}
            onChangeText={(value) => {
              setTitle(value);
              if (titleError && value.trim()) setTitleError(undefined);
            }}
            placeholder="e.g., Prepare sprint review presentation"
            error={titleError}
            maxLength={MAX_TITLE_LENGTH + 20}
            returnKeyType="next"
            onClear={() => setTitle('')}
          />
        </SectionBlock>

        <SectionBlock>
          <Input
            label="Description (optional)"
            value={description}
            onChangeText={(value) => {
              setDescription(value);
              if (descriptionError && value.trim().length <= MAX_DESCRIPTION_LENGTH) {
                setDescriptionError(undefined);
              }
            }}
            placeholder="Add context, notes, or checklist details..."
            multiline
            numberOfLines={3}
            error={descriptionError}
            maxLength={MAX_DESCRIPTION_LENGTH + 50}
          />
        </SectionBlock>

        <SectionBlock>
          <SectionLabel>Priority</SectionLabel>
          <ChipWrap>
            {PRIORITIES.map((item) => {
              const active = priority === item;
              const color =
                item === 'high'
                  ? theme.colors.priorityHigh
                  : item === 'medium'
                    ? theme.colors.priorityMedium
                    : theme.colors.priorityLow;
              const softBg =
                item === 'high'
                  ? theme.colors.priorityHighSoft
                  : item === 'medium'
                    ? theme.colors.priorityMediumSoft
                    : theme.colors.priorityLowSoft;
              const iconName: keyof typeof Ionicons.glyphMap =
                item === 'high'
                  ? 'alert-circle-outline'
                  : item === 'medium'
                    ? 'flag-outline'
                    : 'arrow-down-circle-outline';

              return (
                <OptionChip
                  key={item}
                  $active={active}
                  $activeBorder={color}
                  $activeBg={softBg}
                  onPress={() => setPriority(item)}
                  accessibilityRole="button"
                  accessibilityState={{ selected: active }}
                  accessibilityLabel={`Priority ${PRIORITY_LABELS[item]}`}
                >
                  <Ionicons
                    name={iconName}
                    size={15}
                    color={active ? color : theme.colors.textSecondary}
                    style={{ marginRight: 6 }}
                  />
                  <OptionText $active={active} $activeColor={color}>
                    {PRIORITY_LABELS[item]}
                  </OptionText>
                </OptionChip>
              );
            })}
          </ChipWrap>
        </SectionBlock>

        <SectionBlock>
          <SectionLabel>Category</SectionLabel>
          <ChipWrap>
            {DEFAULT_CATEGORIES.map((item) => {
              const active = category === item;
              return (
                <OptionChip
                  key={item}
                  $active={active}
                  onPress={() => setCategory(item)}
                  accessibilityRole="button"
                  accessibilityState={{ selected: active }}
                  accessibilityLabel={`Category ${item}`}
                >
                  <OptionText $active={active}>{item}</OptionText>
                </OptionChip>
              );
            })}
          </ChipWrap>
        </SectionBlock>

        <SectionBlock>
          <SectionLabel>Due Date (optional)</SectionLabel>
          <DatePickerField value={dueDate} onChange={setDueDate} />
        </SectionBlock>

        <SectionBlock style={{ marginBottom: 4 }}>
          <Input
            label="Tags (optional)"
            value={tagsInput}
            onChangeText={setTagsInput}
            placeholder="design, urgent, Q4"
            helperText="Separate multiple tags with commas"
            leftIcon="pricetag-outline"
            onClear={() => setTagsInput('')}
          />
        </SectionBlock>
      </ScrollView>

      <ModalFooter style={{ gap: theme.spacing.sm }}>
        <Button label="Cancel" variant="secondary" onPress={onClose} />
        <Button
          label={editingTask ? 'Save Changes' : 'Create Task'}
          iconName={editingTask ? 'checkmark' : 'add'}
          onPress={handleSave}
        />
      </ModalFooter>
    </ModalCard>
  );
}

export function TaskForm({
  visible,
  editingTask,
  initialTitle = '',
  initialCategory = 'Personal',
  onClose,
  onSubmit,
}: TaskFormProps) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
      statusBarTranslucent
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <Backdrop onPress={onClose} accessibilityLabel="Dismiss task form">
          {visible ? (
            <TaskFormContent
              key={editingTask?.id ?? `new_${initialTitle}`}
              editingTask={editingTask}
              initialTitle={initialTitle}
              initialCategory={initialCategory}
              onClose={onClose}
              onSubmit={onSubmit}
            />
          ) : null}
        </Backdrop>
      </KeyboardAvoidingView>
    </Modal>
  );
}
