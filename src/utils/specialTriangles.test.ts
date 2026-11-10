import { describe, it, expect } from 'vitest';
import { solve45_45_90, solve30_60_90 } from './specialTriangles';

describe('Special Right Triangles Math Engine', () => {
  describe('45°-45°-90° Solver (1 : 1 : √2)', () => {
    it('computes hypotenuse from leg a = 5 accurately', () => {
      const res = solve45_45_90(5, 'leg');
      expect(res.type).toBe('45-45-90');
      expect(res.angles).toEqual([45, 45, 90]);
      expect(res.shortLeg.exact).toBe('5');
      expect(res.longLeg.exact).toBe('5');
      expect(res.hypotenuse.exact).toBe('5√2');
      expect(res.hypotenuse.latex).toBe('5\\sqrt{2}');
      expect(res.hypotenuse.decimal).toBeCloseTo(5 * Math.SQRT2, 8);
      expect(res.area).toBeCloseTo(12.5, 8);
    });

    it('rationalizes denominator when hypotenuse c is even (c = 8 -> 4√2)', () => {
      const res = solve45_45_90(8, 'hypotenuse');
      expect(res.hypotenuse.exact).toBe('8');
      expect(res.shortLeg.exact).toBe('4√2');
      expect(res.shortLeg.latex).toBe('4\\sqrt{2}');
      expect(res.shortLeg.decimal).toBeCloseTo(8 / Math.SQRT2, 8);
    });

    it('rationalizes denominator when hypotenuse c is odd (c = 7 -> (7√2)/2)', () => {
      const res = solve45_45_90(7, 'hypotenuse');
      expect(res.shortLeg.exact).toBe('(7√2)/2');
      expect(res.shortLeg.latex).toBe('\\frac{7\\sqrt{2}}{2}');
      expect(res.shortLeg.decimal).toBeCloseTo(7 / Math.SQRT2, 8);
    });

    it('throws on non-positive inputs', () => {
      expect(() => solve45_45_90(0, 'leg')).toThrow();
      expect(() => solve45_45_90(-4, 'hypotenuse')).toThrow();
    });
  });

  describe('30°-60°-90° Solver (1 : √3 : 2)', () => {
    it('solves long leg and hypotenuse from short leg a = 5', () => {
      const res = solve30_60_90(5, 'shortLeg');
      expect(res.type).toBe('30-60-90');
      expect(res.angles).toEqual([30, 60, 90]);
      expect(res.shortLeg.exact).toBe('5');
      expect(res.longLeg.exact).toBe('5√3');
      expect(res.longLeg.latex).toBe('5\\sqrt{3}');
      expect(res.hypotenuse.exact).toBe('10');
      expect(res.longLeg.decimal).toBeCloseTo(5 * Math.sqrt(3), 8);
    });

    it('rationalizes denominators when long leg b is given (b = 6 -> a = 2√3, c = 4√3)', () => {
      const res = solve30_60_90(6, 'longLeg');
      expect(res.shortLeg.exact).toBe('2√3');
      expect(res.longLeg.exact).toBe('6');
      expect(res.hypotenuse.exact).toBe('4√3');
      expect(res.shortLeg.decimal).toBeCloseTo(6 / Math.sqrt(3), 8);
      expect(res.hypotenuse.decimal).toBeCloseTo((12 / Math.sqrt(3)), 8);
    });

    it('rationalizes non-multiple-of-3 long leg (b = 5 -> a = (5√3)/3, c = (10√3)/3)', () => {
      const res = solve30_60_90(5, 'longLeg');
      expect(res.shortLeg.exact).toBe('(5√3)/3');
      expect(res.shortLeg.latex).toBe('\\frac{5\\sqrt{3}}{3}');
      expect(res.hypotenuse.exact).toBe('(10√3)/3');
      expect(res.hypotenuse.latex).toBe('\\frac{10\\sqrt{3}}{3}');
    });

    it('solves short leg and long leg from hypotenuse c = 12', () => {
      const res = solve30_60_90(12, 'hypotenuse');
      expect(res.shortLeg.exact).toBe('6');
      expect(res.longLeg.exact).toBe('6√3');
      expect(res.hypotenuse.exact).toBe('12');
    });

    it('solves fractional short leg cleanly when hypotenuse is odd (c = 7 -> a = 7/2, b = (7√3)/2)', () => {
      const res = solve30_60_90(7, 'hypotenuse');
      expect(res.shortLeg.exact).toBe('7/2');
      expect(res.shortLeg.decimal).toBe(3.5);
      expect(res.longLeg.exact).toBe('(7√3)/2');
      expect(res.longLeg.latex).toBe('\\frac{7\\sqrt{3}}{2}');
    });
  });
});

