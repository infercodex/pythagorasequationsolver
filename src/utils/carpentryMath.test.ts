import { describe, expect, it } from 'vitest';
import {
  calculateSquareUp,
  STANDARD_345_MULTIPLIERS,
  toFeetInchesFraction,
} from './carpentryMath';

describe('carpentryMath', () => {
  it('converts decimal inches to standard fractional feet-inches notation', () => {
    expect(toFeetInchesFraction(100.375)).toBe(`8' 4 3/8"`);
    expect(toFeetInchesFraction(60)).toBe(`5' 0"`);
    expect(toFeetInchesFraction(8.5)).toBe(`8 1/2"`);
    expect(toFeetInchesFraction(11.99)).toBe(`1' 0"`);
  });

  it('computes exact 3-4-5 right triangle square-up and trade tolerances', () => {
    const res = calculateSquareUp(3, 4, 'ft', 5);
    expect(res.theoreticalDiagonal).toBe(5);
    expect(res.exactRadical).toBe('5');
    expect(res.isExactInteger).toBe(true);
    expect(res.theoreticalFeetInches).toBe(`5' 0"`);
    expect(res.isWithinTolerance).toBe(true);
    expect(res.squareStatus).toBe('square');
    expect(res.multipliersTable).toEqual(STANDARD_345_MULTIPLIERS);
  });

  it('detects out-of-square vs within ±1/16 in or ±1.5 mm tolerance', () => {
    const okImperial = calculateSquareUp(36, 48, 'in', 60.05);
    expect(okImperial.isWithinTolerance).toBe(true);

    const outImperial = calculateSquareUp(36, 48, 'in', 60.25);
    expect(outImperial.isWithinTolerance).toBe(false);
    expect(outImperial.squareStatus).toBe('out-of-square-long');

    const okMetric = calculateSquareUp(300, 400, 'cm', 499.9);
    expect(okMetric.isWithinTolerance).toBe(true);

    const outMetric = calculateSquareUp(300, 400, 'cm', 499.5);
    expect(outMetric.isWithinTolerance).toBe(false);
    expect(outMetric.squareStatus).toBe('out-of-square-short');
  });

  it('rejects non-positive carpentry measurements', () => {
    expect(() => calculateSquareUp(0, 4, 'in')).toThrow();
    expect(() => calculateSquareUp(3, -4, 'ft')).toThrow();
  });
});

