import { parseLocalDate } from './date.utils';

export const MAX_TITLE_LENGTH = 200;
export const MAX_DESCRIPTION_LENGTH = 1000;
export const MAX_TAG_LENGTH = 24;
export const MAX_TAGS_COUNT = 8;

export interface ValidationResult {
  valid: boolean;
  error?: string;
}

export function validateTaskTitle(rawTitle: string): ValidationResult {
  const trimmed = rawTitle.trim();
  if (!trimmed) {
    return {
      valid: false,
      error: 'Task title cannot be empty.',
    };
  }

  if (trimmed.length > MAX_TITLE_LENGTH) {
    return {
      valid: false,
      error: `Task title must be ${MAX_TITLE_LENGTH} characters or fewer.`,
    };
  }

  return { valid: true };
}

export function validateTaskDescription(rawDescription?: string): ValidationResult {
  if (!rawDescription) {
    return { valid: true };
  }

  const trimmed = rawDescription.trim();
  if (trimmed.length > MAX_DESCRIPTION_LENGTH) {
    return {
      valid: false,
      error: `Description must be ${MAX_DESCRIPTION_LENGTH} characters or fewer.`,
    };
  }

  return { valid: true };
}

export function validateDueDateInput(rawDate?: string): ValidationResult {
  if (!rawDate || !rawDate.trim()) {
    return { valid: true };
  }

  const trimmed = rawDate.trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
    return {
      valid: false,
      error: 'Due date must use YYYY-MM-DD format.',
    };
  }

  if (!parseLocalDate(trimmed)) {
    return {
      valid: false,
      error: 'Please enter a valid calendar date.',
    };
  }

  return { valid: true };
}

export function sanitizeTags(tags: string[]): string[] {
  const seen = new Set<string>();
  const result: string[] = [];

  for (const tag of tags) {
    const clean = tag.trim().replace(/^#+/, '').slice(0, MAX_TAG_LENGTH);
    if (!clean) {
      continue;
    }
    const key = clean.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      result.push(clean);
    }
    if (result.length >= MAX_TAGS_COUNT) {
      break;
    }
  }

  return result;
}

export function parseTagsString(input: string): string[] {
  if (!input.trim()) {
    return [];
  }
  return sanitizeTags(input.split(','));
}
