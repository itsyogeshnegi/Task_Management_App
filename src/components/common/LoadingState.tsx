import React from 'react';
import { ActivityIndicator } from 'react-native';
import { styled } from 'styled-components/native';
import { useTheme } from '../../hooks/useTheme';
import { BrandLogo } from './BrandLogo';

interface LoadingStateProps {
  message?: string;
}

const Container = styled.View`
  flex: 1;
  background-color: ${({ theme }) => theme.colors.background};
  align-items: center;
  justify-content: center;
  padding: ${({ theme }) => theme.spacing.xl}px;
`;

const SpinnerBox = styled.View`
  margin-top: ${({ theme }) => theme.spacing.lg}px;
  margin-bottom: ${({ theme }) => theme.spacing.sm}px;
`;

const MessageText = styled.Text`
  font-family: ${({ theme }) => theme.typography.fonts.medium};
  font-size: ${({ theme }) => theme.typography.sizes.sm}px;
  color: ${({ theme }) => theme.colors.textSecondary};
`;

export function LoadingState({ message = 'Restoring your tasks...' }: LoadingStateProps) {
  const { theme } = useTheme();

  return (
    <Container accessibilityRole="progressbar" accessibilityLabel={message}>
      <BrandLogo size="lg" showText />
      <SpinnerBox>
        <ActivityIndicator size="large" color={theme.colors.primary} />
      </SpinnerBox>
      <MessageText>{message}</MessageText>
    </Container>
  );
}
