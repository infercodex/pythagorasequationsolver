import { describe, it, expect } from 'vitest';
import {
  solveRightTriangle,
  simplifyRadical,
  checkPythagoreanTriple,
  generatePrimitiveTriples,
  solve3DPythagoras,
  solveCoordinateDistance,
  testConversePythagoras,
  gcd
} from './pythagorasMath';

describe('Pythagoras Mathematical Engine', () => {
  it('simplifies radicals correctly', () => {
    expect(simplifyRadical(25)).toEqual({
      integerPart: 5,
      radicandPart: 1,
      isExactInteger: true,
      formatted: '5',
      latex: '5'
    });

    expect(simplifyRadical(50)).toEqual({
      integerPart: 5,
      radicandPart: 2,
      isExactInteger: false,
      formatted: '5√2',
      latex: '5\\sqrt{2}'
    });

    expect(simplifyRadical(48)).toEqual({
      integerPart: 4,
      radicandPart: 3,
      isExactInteger: false,
      formatted: '4√3',
      latex: '4\\sqrt{3}'
    });

    expect(simplifyRadical(13)).toEqual({
      integerPart: 1,
      radicandPart: 13,
      isExactInteger: false,
      formatted: '√13',
      latex: '\\sqrt{13}'
    });
  });

  it('solves right triangle with two legs (3, 4 -> c=5)', () => {
    const res = solveRightTriangle({ a: 3, b: 4, precision: 2 });
    expect(res.c).toBe(5);
    expect(res.area).toBe(6);
    expect(res.perimeter).toBe(12);
    expect(res.altitudeC).toBe(2.4);
    expect(res.inradius).toBe(1);
    expect(res.circumradius).toBe(2.5);
    expect(Math.round(res.alphaDeg)).toBe(37);
    expect(Math.round(res.betaDeg)).toBe(53);
    expect(res.gammaDeg).toBe(90);
  });

  it('solves right triangle when leg and hypotenuse are known (c=13, a=5 -> b=12)', () => {
    const res = solveRightTriangle({ a: 5, c: 13 });
    expect(res.b).toBe(12);
    expect(res.area).toBe(30);
    expect(res.perimeter).toBe(30);
  });

  it('throws error when hypotenuse is smaller or equal to leg', () => {
    expect(() => solveRightTriangle({ a: 10, c: 5 })).toThrow();
    expect(() => solveRightTriangle({ a: 10, c: 10 })).toThrow();
  });

  it('validates and checks Pythagorean triples', () => {
    const triple345 = checkPythagoreanTriple(3, 4, 5);
    expect(triple345).not.toBeNull();
    expect(triple345?.isPrimitive).toBe(true);

    const triple6810 = checkPythagoreanTriple(6, 8, 10);
    expect(triple6810).not.toBeNull();
    expect(triple6810?.isPrimitive).toBe(false);
    expect(triple6810?.multiplier).toBe(2);

    const nonTriple = checkPythagoreanTriple(3, 4, 6);
    expect(nonTriple).toBeNull();
  });

  it('generates primitive triples with Euclid formula', () => {
    const list = generatePrimitiveTriples(5);
    expect(list.length).toBe(5);
    expect(list[0]).toEqual(expect.objectContaining({ a: 3, b: 4, c: 5, isPrimitive: true }));
    expect(list.some(t => t.c === 13)).toBe(true);
    expect(list.some(t => t.c === 17)).toBe(true);
  });

  it('computes 3D Pythagoras space diagonal (x=2, y=3, z=6 -> d=7)', () => {
    const res = solve3DPythagoras(2, 3, 6);
    expect(res.baseDiagonalXY).toBeCloseTo(Math.sqrt(13));
    expect(res.spaceDiagonal).toBe(7);
  });

  it('computes 2D coordinate distance ((0,0) to (3,4) -> d=5)', () => {
    const res = solveCoordinateDistance(0, 0, 3, 4);
    expect(res.distance).toBe(5);
    expect(res.midpoint).toEqual({ x: 1.5, y: 2 });
    expect(res.slope).toBeCloseTo(4 / 3);
  });

  it('tests Converse of Pythagorean Theorem', () => {
    const right = testConversePythagoras(3, 4, 5);
    expect(right.type).toBe('right');

    const acute = testConversePythagoras(5, 5, 6);
    expect(acute.type).toBe('acute');

    const obtuse = testConversePythagoras(3, 4, 6);
    expect(obtuse.type).toBe('obtuse');

    const invalid = testConversePythagoras(2, 3, 10);
    expect(invalid.type).toBe('invalid');
  });
});

