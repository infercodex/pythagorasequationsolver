import { describe, expect, it } from 'vitest';
import { calculateCoordinateDistance } from './coordinateMath';

describe('calculateCoordinateDistance', () => {
  it('computes classic (0, 0) to (3, 4) integer distance cleanly', () => {
    const res = calculateCoordinateDistance({ x: 0, y: 0 }, { x: 3, y: 4 });
    expect(res.dx).toBe(3);
    expect(res.dy).toBe(4);
    expect(res.sumOfSquares).toBe(25);
    expect(res.exact).toBe('5');
    expect(res.decimal).toBe(5);
    expect(res.isExactInteger).toBe(true);
    expect(res.midpoint).toEqual({ x: 1.5, y: 2 });
    expect(res.slopeFraction).toBe('4/3');
    expect(res.angleOfInclinationDeg).toBeCloseTo(53.1301, 3);
    expect(res.steps).toHaveLength(4);
  });

  it('extracts factored radical 2√13 for (1, 2) to (5, 8)', () => {
    const res = calculateCoordinateDistance({ x: 1, y: 2 }, { x: 5, y: 8 });
    expect(res.dx).toBe(4);
    expect(res.dy).toBe(6);
    expect(res.sumOfSquares).toBe(52);
    expect(res.coefficient).toBe(2);
    expect(res.radicand).toBe(13);
    expect(res.exact).toBe('2√13');
    expect(res.latex).toBe('2\\sqrt{13}');
    expect(res.decimal).toBeCloseTo(Math.sqrt(52), 8);
    expect(res.midpoint).toEqual({ x: 3, y: 5 });
    expect(res.slope).toBe(1.5);
    expect(res.slopeFraction).toBe('3/2');
  });

  it('handles negative coordinates (-2, 3) to (4, -1) with negative slope', () => {
    const res = calculateCoordinateDistance({ x: -2, y: 3 }, { x: 4, y: -1 });
    expect(res.dx).toBe(6);
    expect(res.dy).toBe(4);
    expect(res.sumOfSquares).toBe(52);
    expect(res.exact).toBe('2√13');
    expect(res.midpoint).toEqual({ x: 1, y: 1 });
    expect(res.slope).toBeCloseTo(-2 / 3, 6);
    expect(res.slopeFraction).toBe('-2/3');
    expect(res.angleOfInclinationDeg).toBeCloseTo(-33.6901, 3);
  });

  it('handles vertical and horizontal lines cleanly', () => {
    const vert = calculateCoordinateDistance({ x: 4, y: -2 }, { x: 4, y: 7 });
    expect(vert.dx).toBe(0);
    expect(vert.dy).toBe(9);
    expect(vert.exact).toBe('9');
    expect(vert.slope).toBeNull();
    expect(vert.isVertical).toBe(true);
    expect(vert.angleOfInclinationDeg).toBe(90);

    const horiz = calculateCoordinateDistance({ x: -3, y: 5 }, { x: 2, y: 5 });
    expect(horiz.dx).toBe(5);
    expect(horiz.dy).toBe(0);
    expect(horiz.exact).toBe('5');
    expect(horiz.slope).toBe(0);
    expect(horiz.isVertical).toBe(false);
    expect(horiz.angleOfInclinationDeg).toBe(0);
  });

  it('handles coincident points and rejects non-finite coordinates', () => {
    const zero = calculateCoordinateDistance({ x: 2, y: 2 }, { x: 2, y: 2 });
    expect(zero.decimal).toBe(0);
    expect(zero.exact).toBe('0');
    expect(zero.slope).toBeNull();

    expect(() =>
      calculateCoordinateDistance({ x: Number.NaN, y: 0 }, { x: 1, y: 2 })
    ).toThrow();
  });
});

