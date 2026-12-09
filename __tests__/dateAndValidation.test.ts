import { describe, expect, it } from '@jest/globals';
import { getDueDateInfo, parseLocalDate, toLocalDateString } from '../src/utils/date.utils';
import {
  MAX_TITLE_LENGTH,
  parseTagsString,
  validateDueDateInput,
  validateTaskTitle,
} from '../src/utils/validation';

describe('validation and date utilities', () => {
  it('rejects empty and whitespace-only titles', () => {
    expect(validateTaskTitle('')).toEqual({
      valid: false,
      error: 'Task title cannot be empty.',
    });
    expect(validateTaskTitle('    \t\n  ')).toEqual({
      valid: false,
      error: 'Task title cannot be empty.',
    });
  });

  it('accepts valid titles and rejects overly long titles', () => {
    expect(validateTaskTitle('  Finish task management app  ')).toEqual({ valid: true });
    expect(validateTaskTitle('a'.repeat(MAX_TITLE_LENGTH + 1)).valid).toBe(false);
  });

  it('validates due dates and parses local dates without timezone drift', () => {
    expect(validateDueDateInput('2026-02-30').valid).toBe(false);
    expect(validateDueDateInput('12/09/2026').valid).toBe(false);
    expect(validateDueDateInput('2026-12-09').valid).toBe(true);

    const parsed = parseLocalDate('2026-12-09');
    expect(parsed).not.toBeNull();
    expect(toLocalDateString(parsed as Date)).toBe('2026-12-09');
  });

  it('identifies Today, Tomorrow, and Overdue active tasks accurately', () => {
    const referenceNow = new Date(2026, 11, 9, 16, 0, 0);

    const todayInfo = getDueDateInfo('2026-12-09', false, referenceNow);
    expect(todayInfo.status).toBe('today');
    expect(todayInfo.label).toBe('Today');
    expect(todayInfo.isOverdue).toBe(false);

    const tomorrowInfo = getDueDateInfo('2026-12-10', false, referenceNow);
    expect(tomorrowInfo.status).toBe('tomorrow');
    expect(tomorrowInfo.label).toBe('Tomorrow');

    const overdueActive = getDueDateInfo('2026-12-07', false, referenceNow);
    expect(overdueActive.status).toBe('overdue');
    expect(overdueActive.isOverdue).toBe(true);
    expect(overdueActive.label).toContain('Overdue');

    const pastCompleted = getDueDateInfo('2026-12-07', true, referenceNow);
    expect(pastCompleted.isOverdue).toBe(false);
    expect(pastCompleted.status).toBe('past_completed');
  });

  it('parses and deduplicates tags cleanly', () => {
    expect(parseTagsString(' #Urgent, frontend, urgent ,  , design ')).toEqual([
      'Urgent',
      'frontend',
      'design',
    ]);
  });
});
