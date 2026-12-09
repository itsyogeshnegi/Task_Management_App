import React, { useEffect } from 'react';
import { Modal, Platform, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { styled } from 'styled-components/native';
import { useTheme } from '../../hooks/useTheme';
import { getElevatedShadow } from '../../theme/shadows';
import { Button } from './Button';

interface ConfirmDialogProps {
  visible: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  destructive?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

const Backdrop = styled.Pressable`
  flex: 1;
  background-color: ${({ theme }) => theme.colors.overlay};
  align-items: center;
  justify-content: center;
  padding: ${({ theme }) => theme.spacing.md}px;
`;

const DialogCard = styled.Pressable`
  width: 100%;
  max-width: 420px;
  border-radius: ${({ theme }) => theme.radii.xl}px;
  background-color: ${({ theme }) => theme.colors.surface};
  border-width: 1px;
  border-color: ${({ theme }) => theme.colors.border};
  padding: ${({ theme }) => theme.spacing.lg}px;
`;

const HeaderRow = styled.View`
  flex-direction: row;
  align-items: center;
  margin-bottom: ${({ theme }) => theme.spacing.sm}px;
`;

const IconBadge = styled.View<{ $destructive: boolean }>`
  width: 40px;
  height: 40px;
  border-radius: 12px;
  align-items: center;
  justify-content: center;
  margin-right: ${({ theme }) => theme.spacing.sm}px;
  background-color: ${({ $destructive, theme }) =>
    $destructive ? theme.colors.errorSoft : theme.colors.primarySoft};
`;

const TitleText = styled.Text`
  flex: 1;
  font-family: ${({ theme }) => theme.typography.fonts.semiBold};
  font-size: ${({ theme }) => theme.typography.sizes.lg}px;
  line-height: ${({ theme }) => theme.typography.lineHeights.lg}px;
  color: ${({ theme }) => theme.colors.textPrimary};
`;

const MessageText = styled.Text`
  font-family: ${({ theme }) => theme.typography.fonts.regular};
  font-size: ${({ theme }) => theme.typography.sizes.md}px;
  line-height: ${({ theme }) => theme.typography.lineHeights.md}px;
  color: ${({ theme }) => theme.colors.textSecondary};
  margin-bottom: ${({ theme }) => theme.spacing.lg}px;
`;

const ActionsRow = styled.View`
  flex-direction: row;
  justify-content: flex-end;
`;

export function ConfirmDialog({
  visible,
  title,
  message,
  confirmLabel = 'Delete',
  cancelLabel = 'Cancel',
  destructive = true,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  const { theme, mode } = useTheme();

  useEffect(() => {
    if (Platform.OS !== 'web' || !visible) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onCancel();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onCancel, visible]);

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onCancel}
      statusBarTranslucent
    >
      <Backdrop onPress={onCancel} accessibilityLabel="Dismiss dialog">
        <DialogCard
          onPress={(event) => event.stopPropagation()}
          style={getElevatedShadow(mode)}
          accessible
          accessibilityRole="alert"
        >
          <HeaderRow>
            <IconBadge $destructive={destructive}>
              <Ionicons
                name={destructive ? 'trash-outline' : 'help-circle-outline'}
                size={20}
                color={destructive ? theme.colors.error : theme.colors.primary}
              />
            </IconBadge>
            <TitleText>{title}</TitleText>
            <Pressable
              onPress={onCancel}
              accessibilityRole="button"
              accessibilityLabel="Close dialog"
              hitSlop={8}
              style={{
                minWidth: 36,
                minHeight: 36,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Ionicons name="close" size={20} color={theme.colors.textMuted} />
            </Pressable>
          </HeaderRow>

          <MessageText>{message}</MessageText>

          <ActionsRow style={{ gap: theme.spacing.sm }}>
            <Button label={cancelLabel} variant="secondary" onPress={onCancel} />
            <Button
              label={confirmLabel}
              variant={destructive ? 'danger' : 'primary'}
              onPress={onConfirm}
            />
          </ActionsRow>
        </DialogCard>
      </Backdrop>
    </Modal>
  );
}
