import React, { useEffect, useState } from 'react';
import { Animated, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { styled } from 'styled-components/native';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { useTheme } from '../../hooks/useTheme';
import { getElevatedShadow } from '../../theme/shadows';
import type { ToastMessage } from '../../types/task.types';

interface ToastBannerProps {
  toast: ToastMessage | null;
  onDismiss: () => void;
}

const Container = styled(Animated.View)<{ $type: ToastMessage['type'] }>`
  flex-direction: row;
  align-items: center;
  padding: 12px 14px;
  border-radius: ${({ theme }) => theme.radii.md}px;
  background-color: ${({ theme }) => theme.colors.surface};
  border-width: 1px;
  border-color: ${({ $type, theme }) => {
    if ($type === 'error') {
      return theme.colors.error;
    }
    if ($type === 'success') {
      return theme.colors.success;
    }
    return theme.colors.primary;
  }};
  max-width: 420px;
  width: 100%;
`;

const Message = styled.Text`
  flex: 1;
  margin-left: 10px;
  margin-right: 8px;
  font-family: ${({ theme }) => theme.typography.fonts.medium};
  font-size: ${({ theme }) => theme.typography.sizes.sm}px;
  color: ${({ theme }) => theme.colors.textPrimary};
`;

export function ToastBanner({ toast, onDismiss }: ToastBannerProps) {
  const { theme, mode } = useTheme();
  const reduceMotion = useReducedMotion();
  const [opacity] = useState(() => new Animated.Value(0));
  const [translateY] = useState(() => new Animated.Value(12));

  useEffect(() => {
    if (!toast) {
      return;
    }

    if (reduceMotion) {
      opacity.setValue(1);
      translateY.setValue(0);
      return;
    }

    opacity.setValue(0);
    translateY.setValue(12);
    Animated.parallel([
      Animated.timing(opacity, {
        toValue: 1,
        duration: 180,
        useNativeDriver: true,
      }),
      Animated.timing(translateY, {
        toValue: 0,
        duration: 180,
        useNativeDriver: true,
      }),
    ]).start();
  }, [opacity, reduceMotion, toast, translateY]);

  if (!toast) {
    return null;
  }

  const iconName: keyof typeof Ionicons.glyphMap =
    toast.type === 'error'
      ? 'alert-circle'
      : toast.type === 'success'
        ? 'checkmark-circle'
        : 'information-circle';

  const iconColor =
    toast.type === 'error'
      ? theme.colors.error
      : toast.type === 'success'
        ? theme.colors.success
        : theme.colors.primary;

  return (
    <Container
      $type={toast.type}
      style={[
        getElevatedShadow(mode),
        {
          opacity,
          transform: [{ translateY }],
        },
      ]}
      accessibilityLiveRegion="polite"
    >
      <Ionicons name={iconName} size={20} color={iconColor} />
      <Message numberOfLines={2}>{toast.message}</Message>
      <Pressable
        onPress={onDismiss}
        accessibilityRole="button"
        accessibilityLabel="Dismiss notification"
        hitSlop={8}
        style={{
          minWidth: 28,
          minHeight: 28,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Ionicons name="close" size={16} color={theme.colors.textMuted} />
      </Pressable>
    </Container>
  );
}
