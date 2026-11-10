import { describe, it, expect } from 'vitest';
import {
  solveExactRadical,
  solveMissingLeg,
  validateTriple,
  getPrimeFactors,
} from './pythagoras';

describe('Wave 1 Pythagoras Core Logic (src/utils/pythagoras.ts)', () => {
  describe('solveExactRadical', () => {
    it('solves perfect squares accurately (3, 4 -> 5)', () => {
      const res = solveExactRadical(3, 4);
      expect(res.sumOfSquares).toBe(25);
      expect(res.decimal).toBe(5);
      expect(res.exact).toBe('5');
      expect(res.radical).toBe('5');
      expect(res.latex).toBe('5');
      expect(res.coefficient).toBe(5);
      expect(res.radicand).toBe(1);
      expect(res.largestSquareFactor).toBe(25);
      expect(res.primeFactors).toEqual([5, 5]);
      expect(res.isPerfectSquare).toBe(true);
    });

    it('handles non-reducible roots accurately (2, 3 -> √13)', () => {
      const res = solveExactRadical(2, 3);
      expect(res.sumOfSquares).toBe(13);
      expect(res.decimal).toBeCloseTo(Math.sqrt(13), 10);
      expect(res.exact).toBe('√13');
      expect(res.radical).toBe('√13');
      expect(res.latex).toBe('\\sqrt{13}');
      expect(res.coefficient).toBe(1);
      expect(res.radicand).toBe(13);
      expect(res.largestSquareFactor).toBe(1);
      expect(res.primeFactors).toEqual([13]);
      expect(res.isPerfectSquare).toBe(false);
    });

    it('extracts largest square factors for factored radicals (6, 3 -> 3√5)', () => {
      const res = solveExactRadical(6, 3);
      expect(res.sumOfSquares).toBe(45);
      expect(res.decimal).toBeCloseTo(3 * Math.sqrt(5), 10);
      expect(res.exact).toBe('3√5');
      expect(res.radical).toBe('3√5');
      expect(res.latex).toBe('3\\sqrt{5}');
      expect(res.coefficient).toBe(3);
      expect(res.radicand).toBe(5);
      expect(res.largestSquareFactor).toBe(9);
      expect(res.primeFactors).toEqual([3, 3, 5]);
      expect(res.isPerfectSquare).toBe(false);
    });

    it('rejects non-positive or non-finite side lengths', () => {
      expect(() => solveExactRadical(0, 4)).toThrow();
      expect(() => solveExactRadical(-3, 4)).toThrow();
      expect(() => solveExactRadical(3, Number.NaN)).toThrow();
      expect(() => solveExactRadical(Number.POSITIVE_INFINITY, 4)).toThrow();
    });
  });

  describe('solveMissingLeg', () => {
    it('solves exact integer missing legs (c=13, knownLeg=5 -> 12)', () => {
      const res = solveMissingLeg(13, 5);
      expect(res.differenceOfSquares).toBe(144);
      expect(res.decimal).toBe(12);
      expect(res.exact).toBe('12');
      expect(res.largestSquareFactor).toBe(144);
      expect(res.isPerfectSquare).toBe(true);
    });

    it('solves non-reducible and factored missing legs cleanly', () => {
      // c=9, leg=6 => 81 - 36 = 45 => 3√5
      const factored = solveMissingLeg(9, 6);
      expect(factored.differenceOfSquares).toBe(45);
      expect(factored.exact).toBe('3√5');
      expect(factored.decimal).toBeCloseTo(Math.sqrt(45), 10);
      expect(factored.largestSquareFactor).toBe(9);
      expect(factored.primeFactors).toEqual([3, 3, 5]);

      // c=4, leg=3 => 16 - 9 = 7 => √7
      const irreducible = solveMissingLeg(4, 3);
      expect(irreducible.differenceOfSquares).toBe(7);
      expect(irreducible.exact).toBe('√7');
      expect(irreducible.decimal).toBeCloseTo(Math.sqrt(7), 10);
      expect(irreducible.primeFactors).toEqual([7]);
    });

    it('validates that hypotenuse c > knownLeg strictly', () => {
      expect(() => solveMissingLeg(5, 5)).toThrow();
      expect(() => solveMissingLeg(4, 5)).toThrow();
      expect(() => solveMissingLeg(0, 3)).toThrow();
      expect(() => solveMissingLeg(5, -2)).toThrow();
    });
  });

  describe('validateTriple', () => {
    it('identifies primitive Pythagorean triples (3, 4, 5) and (5, 12, 13)', () => {
      const t345 = validateTriple(3, 4, 5);
      expect(t345.isValid).toBe(true);
      expect(t345.isPrimitive).toBe(true);
      expect(t345.gcd).toBe(1);
      expect(t345.sides).toEqual([3, 4, 5]);

      // Unsorted order should still validate properly
      const t12513 = validateTriple(12, 13, 5);
      expect(t12513.isValid).toBe(true);
      expect(t12513.isPrimitive).toBe(true);
      expect(t12513.sides).toEqual([5, 12, 13]);
    });

    it('identifies valid non-primitive multiples such as (6, 8, 10)', () => {
      const t6810 = validateTriple(6, 8, 10);
      expect(t6810.isValid).toBe(true);
      expect(t6810.isPrimitive).toBe(false);
      expect(t6810.gcd).toBe(2);
      expect(t6810.multiplier).toBe(2);
      expect(t6810.baseTriple).toEqual([3, 4, 5]);
    });

    it('rejects non-triples and non-integer inputs', () => {
      const invalidSum = validateTriple(3, 4, 6);
      expect(invalidSum.isValid).toBe(false);
      expect(invalidSum.isPrimitive).toBe(false);

      const nonInteger = validateTriple(3.5, 4, 5);
      expect(nonInteger.isValid).toBe(false);
      expect(nonInteger.isPrimitive).toBe(false);

      const nonPositive = validateTriple(0, 4, 4);
      expect(nonPositive.isValid).toBe(false);
    });
  });

  describe('getPrimeFactors', () => {
    it('computes prime factorizations cleanly', () => {
      expect(getPrimeFactors(1)).toEqual([]);
      expect(getPrimeFactors(13)).toEqual([13]);
      expect(getPrimeFactors(45)).toEqual([3, 3, 5]);
      expect(getPrimeFactors(72)).toEqual([2, 2, 2, 3, 3]);
    });
  });
});

