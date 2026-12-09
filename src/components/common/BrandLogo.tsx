import React from 'react';
import { Ionicons } from '@expo/vector-icons';
import { styled } from 'styled-components/native';
import { useTheme } from '../../hooks/useTheme';

interface BrandLogoProps {
  size?: 'sm' | 'md' | 'lg';
  showText?: boolean;
}

const Container = styled.View`
  flex-direction: row;
  align-items: center;
`;

const MarkOuter = styled.View<{ $dim: number; $radius: number }>`
  width: ${({ $dim }) => $dim}px;
  height: ${({ $dim }) => $dim}px;
  border-radius: ${({ $radius }) => $radius}px;
  background-color: ${({ theme }) => theme.colors.primary};
  align-items: center;
  justify-content: center;
  overflow: hidden;
`;

const AccentCorner = styled.View<{ $dim: number }>`
  position: absolute;
  right: -4px;
  bottom: -4px;
  width: ${({ $dim }) => Math.round($dim * 0.55)}px;
  height: ${({ $dim }) => Math.round($dim * 0.55)}px;
  border-radius: 999px;
  background-color: ${({ theme }) => theme.colors.secondary};
  opacity: 0.55;
`;

const TextStack = styled.View`
  margin-left: ${({ theme }) => theme.spacing.sm}px;
`;

const BrandTitle = styled.Text<{ $fontSize: number }>`
  font-family: ${({ theme }) => theme.typography.fonts.bold};
  font-size: ${({ $fontSize }) => $fontSize}px;
  color: ${({ theme }) => theme.colors.textPrimary};
  letter-spacing: -0.4px;
`;

const BrandTagline = styled.Text`
  font-family: ${({ theme }) => theme.typography.fonts.regular};
  font-size: ${({ theme }) => theme.typography.sizes.xs}px;
  line-height: ${({ theme }) => theme.typography.lineHeights.xs}px;
  color: ${({ theme }) => theme.colors.textSecondary};
`;

export function BrandLogo({ size = 'md', showText = true }: BrandLogoProps) {
  const { theme } = useTheme();

  const dimensions =
    size === 'sm'
      ? { box: 32, icon: 18, radius: 10, title: 16 }
      : size === 'lg'
        ? { box: 52, icon: 28, radius: 16, title: 24 }
        : { box: 40, icon: 22, radius: 12, title: 18 };

  return (
    <Container>
      <MarkOuter
        $dim={dimensions.box}
        $radius={dimensions.radius}
        accessible={false}
      >
        <AccentCorner $dim={dimensions.box} />
        <Ionicons
          name="checkmark-done"
          size={dimensions.icon}
          color={theme.colors.textOnPrimary}
        />
      </MarkOuter>
      {showText ? (
        <TextStack>
          <BrandTitle $fontSize={dimensions.title}>TaskFlow</BrandTitle>
          <BrandTagline>Organize your day. Achieve more.</BrandTagline>
        </TextStack>
      ) : null}
    </Container>
  );
}
