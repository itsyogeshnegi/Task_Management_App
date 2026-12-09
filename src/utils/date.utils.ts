const MONTH_SHORT = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

const WEEKDAY_LONG = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
];

const MONTH_LONG = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

export function padTwo(value: number): string {
  return value < 10 ? `0${value}` : `${value}`;
}

export function toLocalDateString(date: Date): string {
  return `${date.getFullYear()}-${padTwo(date.getMonth() + 1)}-${padTwo(date.getDate())}`;
}

export function parseLocalDate(dateInput?: string): Date | null {
  if (!dateInput || typeof dateInput !== 'string') {
    return null;
  }

  const trimmed = dateInput.trim();
  const dateOnlyMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(trimmed);
  if (dateOnlyMatch) {
    const year = Number(dateOnlyMatch[1]);
    const monthIndex = Number(dateOnlyMatch[2]) - 1;
    const day = Number(dateOnlyMatch[3]);
    const candidate = new Date(year, monthIndex, day, 0, 0, 0, 0);
    if (
      candidate.getFullYear() === year &&
      candidate.getMonth() === monthIndex &&
      candidate.getDate() === day
    ) {
      return candidate;
    }
    return null;
  }

  const parsed = new Date(trimmed);
  if (Number.isNaN(parsed.getTime())) {
    return null;
  }

  return new Date(
    parsed.getFullYear(),
    parsed.getMonth(),
    parsed.getDate(),
    0,
    0,
    0,
    0
  );
}

export function startOfLocalDay(date: Date = new Date()): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate(), 0, 0, 0, 0);
}

export function addDaysLocal(date: Date, days: number): Date {
  const next = new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
  return startOfLocalDay(next);
}

export function formatHeaderDate(date: Date = new Date()): string {
  const weekday = WEEKDAY_LONG[date.getDay()];
  const month = MONTH_LONG[date.getMonth()];
  return `${weekday}, ${month} ${date.getDate()}`;
}

export function formatShortDate(date: Date, referenceYear = new Date().getFullYear()): string {
  const base = `${MONTH_SHORT[date.getMonth()]} ${date.getDate()}`;
  if (date.getFullYear() !== referenceYear) {
    return `${base}, ${date.getFullYear()}`;
  }
  return base;
}

export type DueDateStatus = 'none' | 'overdue' | 'today' | 'tomorrow' | 'upcoming' | 'past_completed';

export interface DueDateInfo {
  status: DueDateStatus;
  label: string;
  isOverdue: boolean;
  isToday: boolean;
  isTomorrow: boolean;
  timestamp: number | null;
}

export function getDueDateInfo(
  dueDate?: string,
  completed = false,
  now: Date = new Date()
): DueDateInfo {
  const parsed = parseLocalDate(dueDate);
  if (!parsed) {
    return {
      status: 'none',
      label: '',
      isOverdue: false,
      isToday: false,
      isTomorrow: false,
      timestamp: null,
    };
  }

  const today = startOfLocalDay(now);
  const tomorrow = addDaysLocal(today, 1);
  const targetMs = parsed.getTime();
  const todayMs = today.getTime();
  const tomorrowMs = tomorrow.getTime();

  if (targetMs < todayMs) {
    const shortLabel = formatShortDate(parsed, today.getFullYear());
    if (completed) {
      return {
        status: 'past_completed',
        label: shortLabel,
        isOverdue: false,
        isToday: false,
        isTomorrow: false,
        timestamp: targetMs,
      };
    }

    return {
      status: 'overdue',
      label: `Overdue · ${shortLabel}`,
      isOverdue: true,
      isToday: false,
      isTomorrow: false,
      timestamp: targetMs,
    };
  }

  if (targetMs === todayMs) {
    return {
      status: 'today',
      label: 'Today',
      isOverdue: false,
      isToday: true,
      isTomorrow: false,
      timestamp: targetMs,
    };
  }

  if (targetMs === tomorrowMs) {
    return {
      status: 'tomorrow',
      label: 'Tomorrow',
      isOverdue: false,
      isToday: false,
      isTomorrow: true,
      timestamp: targetMs,
    };
  }

  return {
    status: 'upcoming',
    label: formatShortDate(parsed, today.getFullYear()),
    isOverdue: false,
    isToday: false,
    isTomorrow: false,
    timestamp: targetMs,
  };
}

export function getMonthYearLabel(year: number, monthIndex: number): string {
  return `${MONTH_LONG[monthIndex]} ${year}`;
}

export interface CalendarCell {
  dateString: string | null;
  dayNumber: number | null;
  isToday: boolean;
}

export function buildMonthGrid(year: number, monthIndex: number, now: Date = new Date()): CalendarCell[] {
  const firstDayOfMonth = new Date(year, monthIndex, 1);
  const startWeekday = firstDayOfMonth.getDay();
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  const todayStr = toLocalDateString(now);

  const cells: CalendarCell[] = [];
  for (let i = 0; i < startWeekday; i += 1) {
    cells.push({ dateString: null, dayNumber: null, isToday: false });
  }

  for (let day = 1; day <= daysInMonth; day += 1) {
    const dateStr = `${year}-${padTwo(monthIndex + 1)}-${padTwo(day)}`;
    cells.push({
      dateString: dateStr,
      dayNumber: day,
      isToday: dateStr === todayStr,
    });
  }

  while (cells.length % 7 !== 0) {
    cells.push({ dateString: null, dayNumber: null, isToday: false });
  }

  return cells;
}
