import React, { useEffect, useState } from 'react';
import { Animated } from 'react-native';
import { styled } from 'styled-components/native';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { useTheme } from '../../hooks/useTheme';

interface TaskProgressProps {
  percentage: number;
}

const Track = styled.View`
  height: 10px;
  width: 100%;
  border-radius: ${({ theme }) => theme.radii.pill}px;
  background-color: ${({ theme }) => theme.colors.elevatedSurface};
  overflow: hidden;
`;

const Fill = styled(Animated.View)`
  height: 100%;
  border-radius: ${({ theme }) => theme.radii.pill}px;
`;

export function TaskProgress({ percentage }: TaskProgressProps) {
  const { theme } = useTheme();
  const reduceMotion = useReducedMotion();
  const clamped = Math.max(0, Math.min(100, percentage));
  const [animatedValue] = useState(() => new Animated.Value(clamped));

  useEffect(() => {
    if (reduceMotion) {
      animatedValue.setValue(clamped);
      return;
    }

    Animated.timing(animatedValue, {
      toValue: clamped,
      duration: 360,
      useNativeDriver: false,
    }).start();
  }, [animatedValue, clamped, reduceMotion]);

  const widthInterpolation = animatedValue.interpolate({
    inputRange: [0, 100],
    outputRange: ['0%', '100%'],
  });

  const fillColor = clamped === 100 ? theme.colors.success : theme.colors.primary;

  return (
    <Track
      accessible
      accessibilityRole="progressbar"
      accessibilityValue={{ min: 0, max: 100, now: clamped }}
      accessibilityLabel={`Task completion progress: ${clamped} percent`}
    >
      <Fill
        style={{
          width: widthInterpolation,
          backgroundColor: fillColor,
        }}
      />
    </Track>
  );
}
