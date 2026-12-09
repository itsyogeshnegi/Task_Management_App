import React from 'react';
import { type PressableProps, type ViewStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { styled } from 'styled-components/native';
import { useTheme } from '../../hooks/useTheme';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps extends Omit<PressableProps, 'style'> {
  label: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
  iconName?: keyof typeof Ionicons.glyphMap;
  fullWidth?: boolean;
  style?: ViewStyle;
}

const StyledPressable = styled.Pressable<{
  $variant: ButtonVariant;
  $size: ButtonSize;
  $disabled: boolean;
  $fullWidth: boolean;
}>`
  min-height: ${({ $size }) => ($size === 'sm' ? 38 : $size === 'lg' ? 50 : 44)}px;
  padding-horizontal: ${({ $size, theme }) =>
    $size === 'sm' ? theme.spacing.sm : $size === 'lg' ? theme.spacing.lg : theme.spacing.md}px;
  padding-vertical: ${({ $size }) => ($size === 'sm' ? 8 : 10)}px;
  border-radius: ${({ theme }) => theme.radii.md}px;
  flex-direction: row;
  align-items: center;
  justify-content: center;
  align-self: ${({ $fullWidth }) => ($fullWidth ? 'stretch' : 'auto')};
  opacity: ${({ $disabled }) => ($disabled ? 0.55 : 1)};
  border-width: 1px;
  border-color: ${({ $variant, theme }) => {
    if ($variant === 'secondary') return theme.colors.border;
    if ($variant === 'danger') return theme.colors.error;
    if ($variant === 'ghost') return 'transparent';
    return theme.colors.primary;
  }};
  background-color: ${({ $variant, theme }) => {
    if ($variant === 'secondary') return theme.colors.surface;
    if ($variant === 'ghost') return 'transparent';
    if ($variant === 'danger') return theme.colors.error;
    return theme.colors.primary;
  }};
`;

const LabelText = styled.Text<{ $variant: ButtonVariant; $size: ButtonSize }>`
  font-family: ${({ theme }) => theme.typography.fonts.semiBold};
  font-size: ${({ $size, theme }) =>
    $size === 'sm' ? theme.typography.sizes.sm : theme.typography.sizes.md}px;
  color: ${({ $variant, theme }) => {
    if ($variant === 'primary' || $variant === 'danger') return theme.colors.textOnPrimary;
    if ($variant === 'ghost') return theme.colors.textSecondary;
    return theme.colors.textPrimary;
  }};
`;

export function Button({
  label,
  variant = 'primary',
  size = 'md',
  iconName,
  fullWidth = false,
  disabled = false,
  style,
  accessibilityLabel,
  ...rest
}: ButtonProps) {
  const { theme } = useTheme();

  const iconColor =
    variant === 'primary' || variant === 'danger'
      ? theme.colors.textOnPrimary
      : variant === 'ghost'
        ? theme.colors.textSecondary
        : theme.colors.textPrimary;

  return (
    <StyledPressable
      {...rest}
      disabled={disabled}
      $variant={variant}
      $size={size}
      $disabled={Boolean(disabled)}
      $fullWidth={fullWidth}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ disabled: Boolean(disabled) }}
      style={({ pressed }) => [
        pressed && !disabled ? { opacity: 0.84, transform: [{ scale: 0.99 }] } : undefined,
        style,
      ]}
    >
      {iconName ? (
        <Ionicons
          name={iconName}
          size={size === 'sm' ? 16 : 18}
          color={iconColor}
          style={{ marginRight: 6 }}
        />
      ) : null}
      <LabelText $variant={variant} $size={size} numberOfLines={1}>
        {label}
      </LabelText>
    </StyledPressable>
  );
}
