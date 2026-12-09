import React, { forwardRef, useState } from 'react';
import {
  Platform,
  Pressable,
  type TextInputInstance,
  type TextInputProps,
  type ViewStyle,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { styled } from 'styled-components/native';
import { useTheme } from '../../hooks/useTheme';

interface InputProps extends TextInputProps {
  label?: string;
  error?: string;
  helperText?: string;
  leftIcon?: keyof typeof Ionicons.glyphMap;
  onClear?: () => void;
  containerStyle?: ViewStyle;
}

const Wrapper = styled.View`
  width: 100%;
`;

const LabelRow = styled.View`
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 6px;
`;

const LabelText = styled.Text`
  font-family: ${({ theme }) => theme.typography.fonts.medium};
  font-size: ${({ theme }) => theme.typography.sizes.sm}px;
  color: ${({ theme }) => theme.colors.textPrimary};
`;

const FieldContainer = styled.View<{
  $focused: boolean;
  $hasError: boolean;
  $multiline: boolean;
}>`
  flex-direction: row;
  align-items: ${({ $multiline }) => ($multiline ? 'flex-start' : 'center')};
  min-height: ${({ $multiline }) => ($multiline ? 92 : 46)}px;
  padding-horizontal: ${({ theme }) => theme.spacing.sm}px;
  padding-vertical: ${({ $multiline }) => ($multiline ? 10 : 0)}px;
  border-radius: ${({ theme }) => theme.radii.md}px;
  border-width: 1.5px;
  border-color: ${({ $focused, $hasError, theme }) => {
    if ($hasError) {
      return theme.colors.error;
    }
    if ($focused) {
      return theme.colors.primary;
    }
    return theme.colors.border;
  }};
  background-color: ${({ theme }) => theme.colors.surface};
`;

const LeftIconBox = styled.View<{ $multiline: boolean }>`
  margin-right: 8px;
  margin-top: ${({ $multiline }) => ($multiline ? 2 : 0)}px;
`;

const StyledTextInput = styled.TextInput`
  flex: 1;
  font-family: ${({ theme }) => theme.typography.fonts.regular};
  font-size: ${({ theme }) => theme.typography.sizes.md}px;
  color: ${({ theme }) => theme.colors.textPrimary};
  padding-vertical: 8px;
`;

const ErrorText = styled.Text`
  margin-top: 6px;
  font-family: ${({ theme }) => theme.typography.fonts.medium};
  font-size: ${({ theme }) => theme.typography.sizes.xs}px;
  color: ${({ theme }) => theme.colors.error};
`;

const HelperText = styled.Text`
  margin-top: 6px;
  font-family: ${({ theme }) => theme.typography.fonts.regular};
  font-size: ${({ theme }) => theme.typography.sizes.xs}px;
  color: ${({ theme }) => theme.colors.textSecondary};
`;

export const Input = forwardRef<TextInputInstance, InputProps>(function Input(
  {
    label,
    error,
    helperText,
    leftIcon,
    onClear,
    value,
    multiline = false,
    containerStyle,
    style,
    onFocus,
    onBlur,
    ...rest
  },
  ref
) {
  const { theme } = useTheme();
  const [focused, setFocused] = useState(false);

  const webOutlineReset =
    Platform.OS === 'web' ? ({ outlineStyle: 'none' } as Record<string, string>) : undefined;

  return (
    <Wrapper style={containerStyle}>
      {label ? (
        <LabelRow>
          <LabelText>{label}</LabelText>
        </LabelRow>
      ) : null}

      <FieldContainer $focused={focused} $hasError={Boolean(error)} $multiline={multiline}>
        {leftIcon ? (
          <LeftIconBox $multiline={multiline}>
            <Ionicons
              name={leftIcon}
              size={18}
              color={error ? theme.colors.error : focused ? theme.colors.primary : theme.colors.textMuted}
            />
          </LeftIconBox>
        ) : null}

        <StyledTextInput
          ref={ref}
          value={value}
          multiline={multiline}
          textAlignVertical={multiline ? 'top' : 'center'}
          placeholderTextColor={theme.colors.textMuted}
          selectionColor={theme.colors.primary}
          onFocus={(event) => {
            setFocused(true);
            onFocus?.(event);
          }}
          onBlur={(event) => {
            setFocused(false);
            onBlur?.(event);
          }}
          style={[webOutlineReset, style]}
          {...rest}
        />

        {onClear && value && value.length > 0 ? (
          <Pressable
            onPress={onClear}
            accessibilityRole="button"
            accessibilityLabel="Clear text"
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
      </FieldContainer>

      {error ? <ErrorText accessibilityLiveRegion="polite">{error}</ErrorText> : null}
      {!error && helperText ? <HelperText>{helperText}</HelperText> : null}
    </Wrapper>
  );
});
