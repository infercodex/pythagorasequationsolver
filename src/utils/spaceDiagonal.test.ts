import { describe, expect, it } from 'vitest';
import { calculateSpaceDiagonal } from './spaceDiagonal';

describe('calculateSpaceDiagonal', () => {
  it('computes dual-stage integer cuboid (3, 4, 12) -> d_base = 5, d_space = 13', () => {
    const res = calculateSpaceDiagonal(3, 4, 12);
    expect(res.baseDiagonal.sumOfSquares).toBe(25);
    expect(res.baseDiagonal.exact).toBe('5');
    expect(res.baseDiagonal.decimal).toBe(5);
    expect(res.baseDiagonal.isExactInteger).toBe(true);

    expect(res.spaceDiagonal.sumOfSquares).toBe(169);
    expect(res.spaceDiagonal.exact).toBe('13');
    expect(res.spaceDiagonal.decimal).toBe(13);
    expect(res.spaceDiagonal.isExactInteger).toBe(true);

    expect(res.surfaceArea).toBe(192);
    expect(res.volume).toBe(144);
    expect(res.steps).toHaveLength(2);
    expect(res.katexSteps[0]).toContain('d_{\\text{base}}');
    expect(res.katexSteps[1]).toContain('d_{\\text{space}}');
  });

  it('computes cuboid (1, 2, 2) where base diagonal is √5 and space diagonal is 3', () => {
    const res = calculateSpaceDiagonal(1, 2, 2);
    expect(res.baseDiagonal.exact).toBe('√5');
    expect(res.baseDiagonal.isExactInteger).toBe(false);
    expect(res.spaceDiagonal.exact).toBe('3');
    expect(res.spaceDiagonal.isExactInteger).toBe(true);
    expect(res.surfaceArea).toBe(16);
    expect(res.volume).toBe(4);
  });

  it('extracts simplified radicals for both stages on (2, 4, 6)', () => {
    const res = calculateSpaceDiagonal(2, 4, 6);
    expect(res.baseDiagonal.sumOfSquares).toBe(20);
    expect(res.baseDiagonal.exact).toBe('2√5');
    expect(res.baseDiagonal.latex).toBe('2\\sqrt{5}');

    expect(res.spaceDiagonal.sumOfSquares).toBe(56);
    expect(res.spaceDiagonal.exact).toBe('2√14');
    expect(res.spaceDiagonal.latex).toBe('2\\sqrt{14}');
    expect(res.volume).toBe(48);
    expect(res.surfaceArea).toBe(88);
  });

  it('rejects zero, negative, or non-finite dimensions', () => {
    expect(() => calculateSpaceDiagonal(0, 4, 5)).toThrow();
    expect(() => calculateSpaceDiagonal(3, -1, 5)).toThrow();
    expect(() => calculateSpaceDiagonal(3, 4, Number.POSITIVE_INFINITY)).toThrow();
  });
});

