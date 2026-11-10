import { describe, it, expect } from 'vitest';
import { diagnosePythagoreanCalculation } from './errorDiagnostics';

describe('Diagnostic Error Engine (errorDiagnostics.ts)', () => {
  it('detects pitfall 1: forgot to take square root when solving hypotenuse', () => {
    const res = diagnosePythagoreanCalculation(3, 4, 25, 'hypotenuse');
    expect(res.isCorrect).toBe(false);
    expect(res.errorType).toBe('Forgot to take square root');
    expect(res.expectedDecimal).toBe(5);
    expect(res.expectedExact).toBe('5');
    expect(res.correctedSteps.length).toBeGreaterThanOrEqual(3);
  });

  it('detects pitfall 1: forgot to take square root when solving leg', () => {
    // c = 13, b = 5 => c² - b² = 144 instead of √144 = 12
    const res = diagnosePythagoreanCalculation(13, 5, 144, 'leg');
    expect(res.isCorrect).toBe(false);
    expect(res.errorType).toBe('Forgot to take square root');
    expect(res.expectedDecimal).toBe(12);
  });

  it('detects pitfall 2: added instead of subtracted when solving for a leg', () => {
    // c = 5, b = 3 => √(25 + 9) ≈ 5.83 instead of √(25 - 9) = 4
    const res = diagnosePythagoreanCalculation(5, 3, 5.83, 'leg');
    expect(res.isCorrect).toBe(false);
    expect(res.errorType).toBe('Added instead of subtracted');
    expect(res.expectedExact).toBe('4');
  });

  it('detects pitfall 3: subtracted incorrectly when c <= b', () => {
    const equalCase = diagnosePythagoreanCalculation(5, 5, 0.1, 'leg');
    expect(equalCase.isCorrect).toBe(false);
    expect(equalCase.errorType).toBe('Subtracted incorrectly');

    const smallerCase = diagnosePythagoreanCalculation(4, 7, 5, 'leg');
    expect(smallerCase.isCorrect).toBe(false);
    expect(smallerCase.errorType).toBe('Subtracted incorrectly');
  });

  it('detects pitfall 4: incompatible units / order error (hypotenuse assigned to wrong side)', () => {
    // User swapped hypotenuse 13 into leg slot in leg mode and got 12
    const swappedLegMode = diagnosePythagoreanCalculation(5, 13, 12, 'leg');
    expect(swappedLegMode.isCorrect).toBe(false);
    expect(swappedLegMode.errorType).toBe('Incompatible units / order error');

    // User entered hypotenuse smaller than a leg in hypotenuse mode
    const smallHypotenuse = diagnosePythagoreanCalculation(5, 12, 10, 'hypotenuse');
    expect(smallHypotenuse.isCorrect).toBe(false);
    expect(smallHypotenuse.errorType).toBe('Incompatible units / order error');
  });

  it('confirms valid calculations accurately', () => {
    const hypValid = diagnosePythagoreanCalculation(3, 4, 5, 'hypotenuse');
    expect(hypValid.isCorrect).toBe(true);
    expect(hypValid.errorType).toBe('Correct Calculation');

    const legValid = diagnosePythagoreanCalculation(13, 5, 12, 'leg');
    expect(legValid.isCorrect).toBe(true);
    expect(legValid.errorType).toBe('Correct Calculation');
  });
});

