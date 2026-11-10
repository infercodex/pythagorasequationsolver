import type React from 'react';

export interface ValidatedNumberInput {
  value: number | null;
  error: string | null;
}

/**
 * Validates that a numeric string represents a finite positive number (> 0).
 */
export function validatePositiveInput(raw: string, fieldLabel: string): ValidatedNumberInput {
  const trimmed = raw.trim();
  if (trimmed === '') {
    return {
      value: null,
      error: `Enter a positive value for ${fieldLabel}.`,
    };
  }
  const parsed = Number(trimmed);
  if (!Number.isFinite(parsed) || parsed <= 0) {
    return {
      value: null,
      error: `${fieldLabel} must be strictly greater than 0 (negatives and zero are not allowed).`,
    };
  }
  return { value: parsed, error: null };
}

/**
 * Blocks negative signs, plus signs, and exponential notation keys on positive numeric fields.
 */
export function preventInvalidNumberKeys(e: React.KeyboardEvent<HTMLInputElement>): void {
  if (e.key === '-' || e.key === '+' || e.key === 'e' || e.key === 'E') {
    e.preventDefault();
  }
}

/**
 * Validates any signed finite real number (allows negatives, zero, and decimals).
 */
export function validateFiniteInput(raw: string, fieldLabel: string): ValidatedNumberInput {
  const trimmed = raw.trim();
  if (trimmed === '' || trimmed === '-' || trimmed === '.' || trimmed === '-.') {
    return {
      value: null,
      error: `Enter a valid number for ${fieldLabel}.`,
    };
  }
  const parsed = Number(trimmed);
  if (!Number.isFinite(parsed)) {
    return {
      value: null,
      error: `${fieldLabel} must be a finite real number.`,
    };
  }
  return { value: parsed, error: null };
}

