import React, { useMemo, useState } from 'react';
import { Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { styled } from 'styled-components/native';
import { useTheme } from '../../hooks/useTheme';
import {
  addDaysLocal,
  buildMonthGrid,
  getMonthYearLabel,
  parseLocalDate,
  startOfLocalDay,
  toLocalDateString,
} from '../../utils/date.utils';

interface DatePickerFieldProps {
  value?: string;
  onChange: (dateStr?: string) => void;
}

const WEEKDAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'] as const;

const Container = styled.View`
  border-radius: ${({ theme }) => theme.radii.md}px;
  border-width: 1px;
  border-color: ${({ theme }) => theme.colors.border};
  background-color: ${({ theme }) => theme.colors.elevatedSurface};
  padding: ${({ theme }) => theme.spacing.sm}px;
`;

const PresetRow = styled.View`
  flex-direction: row;
  flex-wrap: wrap;
`;

const PresetChip = styled.Pressable<{ $active: boolean }>`
  min-height: 36px;
  padding-horizontal: 12px;
  padding-vertical: 6px;
  margin-right: 8px;
  margin-bottom: 8px;
  border-radius: ${({ theme }) => theme.radii.pill}px;
  border-width: 1px;
  border-color: ${({ $active, theme }) =>
    $active ? theme.colors.primary : theme.colors.border};
  background-color: ${({ $active, theme }) =>
    $active ? theme.colors.primarySoft : theme.colors.surface};
  flex-direction: row;
  align-items: center;
  justify-content: center;
`;

const PresetText = styled.Text<{ $active: boolean }>`
  font-family: ${({ theme }) => theme.typography.fonts.medium};
  font-size: ${({ theme }) => theme.typography.sizes.xs}px;
  color: ${({ $active, theme }) =>
    $active ? theme.colors.primary : theme.colors.textSecondary};
`;

const CalendarHeader = styled.View`
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  margin-top: 4px;
  margin-bottom: 8px;
`;

const MonthTitle = styled.Text`
  font-family: ${({ theme }) => theme.typography.fonts.semiBold};
  font-size: ${({ theme }) => theme.typography.sizes.sm}px;
  color: ${({ theme }) => theme.colors.textPrimary};
`;

const NavButton = styled.Pressable`
  width: 36px;
  height: 36px;
  border-radius: ${({ theme }) => theme.radii.sm}px;
  background-color: ${({ theme }) => theme.colors.surface};
  border-width: 1px;
  border-color: ${({ theme }) => theme.colors.border};
  align-items: center;
  justify-content: center;
`;

const WeekRow = styled.View`
  flex-direction: row;
  margin-bottom: 4px;
`;

const WeekdayText = styled.Text`
  flex: 1;
  text-align: center;
  font-family: ${({ theme }) => theme.typography.fonts.medium};
  font-size: 11px;
  color: ${({ theme }) => theme.colors.textMuted};
`;

const Grid = styled.View`
  flex-direction: row;
  flex-wrap: wrap;
`;

const DayCellWrapper = styled.View`
  width: 14.2857%;
  padding: 2px;
  align-items: center;
`;

const DayButton = styled.Pressable<{ $selected: boolean; $isToday: boolean }>`
  width: 36px;
  height: 36px;
  border-radius: 18px;
  align-items: center;
  justify-content: center;
  background-color: ${({ $selected, theme }) =>
    $selected ? theme.colors.primary : 'transparent'};
  border-width: ${({ $isToday, $selected }) => ($isToday && !$selected ? 1.5 : 0)}px;
  border-color: ${({ theme }) => theme.colors.primary};
`;

const DayLabel = styled.Text<{ $selected: boolean; $isToday: boolean }>`
  font-family: ${({ $selected, $isToday, theme }) =>
    $selected || $isToday ? theme.typography.fonts.semiBold : theme.typography.fonts.regular};
  font-size: ${({ theme }) => theme.typography.sizes.sm}px;
  color: ${({ $selected, $isToday, theme }) => {
    if ($selected) {
      return theme.colors.textOnPrimary;
    }
    if ($isToday) {
      return theme.colors.primary;
    }
    return theme.colors.textPrimary;
  }};
`;

export function DatePickerField({ value, onChange }: DatePickerFieldProps) {
  const { theme } = useTheme();
  const initialDate = useMemo(() => parseLocalDate(value) ?? startOfLocalDay(), [value]);

  const [viewYear, setViewYear] = useState(initialDate.getFullYear());
  const [viewMonth, setViewMonth] = useState(initialDate.getMonth());
  const [showCalendar, setShowCalendar] = useState(Boolean(value));

  const today = startOfLocalDay();
  const todayStr = toLocalDateString(today);
  const tomorrowStr = toLocalDateString(addDaysLocal(today, 1));
  const nextWeekStr = toLocalDateString(addDaysLocal(today, 7));

  const cells = useMemo(() => buildMonthGrid(viewYear, viewMonth), [viewMonth, viewYear]);

  const goPrevMonth = () => {
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const goNextMonth = () => {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const selectPreset = (dateStr?: string) => {
    onChange(dateStr);
    if (dateStr) {
      const parsed = parseLocalDate(dateStr);
      if (parsed) {
        setViewYear(parsed.getFullYear());
        setViewMonth(parsed.getMonth());
      }
    }
  };

  return (
    <Container>
      <PresetRow>
        <PresetChip
          $active={value === todayStr}
          onPress={() => selectPreset(todayStr)}
          accessibilityRole="button"
          accessibilityLabel="Set due date to Today"
        >
          <PresetText $active={value === todayStr}>Today</PresetText>
        </PresetChip>

        <PresetChip
          $active={value === tomorrowStr}
          onPress={() => selectPreset(tomorrowStr)}
          accessibilityRole="button"
          accessibilityLabel="Set due date to Tomorrow"
        >
          <PresetText $active={value === tomorrowStr}>Tomorrow</PresetText>
        </PresetChip>

        <PresetChip
          $active={value === nextWeekStr}
          onPress={() => selectPreset(nextWeekStr)}
          accessibilityRole="button"
          accessibilityLabel="Set due date to Next Week"
        >
          <PresetText $active={value === nextWeekStr}>Next Week</PresetText>
        </PresetChip>

        <PresetChip
          $active={showCalendar}
          onPress={() => setShowCalendar((prev) => !prev)}
          accessibilityRole="button"
          accessibilityLabel="Toggle calendar picker"
        >
          <Ionicons
            name="calendar-outline"
            size={14}
            color={showCalendar ? theme.colors.primary : theme.colors.textSecondary}
            style={{ marginRight: 4 }}
          />
          <PresetText $active={showCalendar}>
            {showCalendar ? 'Hide Calendar' : 'Pick Date'}
          </PresetText>
        </PresetChip>

        {value ? (
          <PresetChip
            $active={false}
            onPress={() => selectPreset(undefined)}
            accessibilityRole="button"
            accessibilityLabel="Clear due date"
          >
            <Ionicons
              name="close"
              size={14}
              color={theme.colors.textSecondary}
              style={{ marginRight: 2 }}
            />
            <PresetText $active={false}>Clear</PresetText>
          </PresetChip>
        ) : null}
      </PresetRow>

      {showCalendar ? (
        <>
          <CalendarHeader>
            <NavButton
              onPress={goPrevMonth}
              accessibilityRole="button"
              accessibilityLabel="Previous month"
            >
              <Ionicons name="chevron-back" size={18} color={theme.colors.textPrimary} />
            </NavButton>

            <MonthTitle>{getMonthYearLabel(viewYear, viewMonth)}</MonthTitle>

            <NavButton
              onPress={goNextMonth}
              accessibilityRole="button"
              accessibilityLabel="Next month"
            >
              <Ionicons name="chevron-forward" size={18} color={theme.colors.textPrimary} />
            </NavButton>
          </CalendarHeader>

          <WeekRow>
            {WEEKDAYS.map((day) => (
              <WeekdayText key={day}>{day}</WeekdayText>
            ))}
          </WeekRow>

          <Grid>
            {cells.map((cell, index) => (
              <DayCellWrapper key={cell.dateString ?? `empty_${index}`}>
                {cell.dateString && cell.dayNumber ? (
                  <DayButton
                    $selected={value === cell.dateString}
                    $isToday={cell.isToday}
                    onPress={() => onChange(cell.dateString ?? undefined)}
                    accessibilityRole="button"
                    accessibilityLabel={`Select ${cell.dateString}`}
                    accessibilityState={{ selected: value === cell.dateString }}
                  >
                    <DayLabel
                      $selected={value === cell.dateString}
                      $isToday={cell.isToday}
                    >
                      {cell.dayNumber}
                    </DayLabel>
                  </DayButton>
                ) : (
                  <Pressable disabled style={{ width: 36, height: 36 }} />
                )}
              </DayCellWrapper>
            ))}
          </Grid>
        </>
      ) : null}
    </Container>
  );
}
