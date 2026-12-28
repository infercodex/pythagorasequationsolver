import { describe, expect, it } from 'vitest';
import {
  solve306090,
  solve454590,
  solveHypotenuse,
  formatFeetInches,
  type Triangle306090Mode,
  type Triangle454590Mode,
} from './dedicatedCalculators';

const close = (actual: number, expected: number) =>
  expect(actual).toBeCloseTo(expected, 9);

describe('solve306090', () => {
  it('short leg 5 gives exact 5√3 / 10', () => {
    const r = solve306090('shortLeg', 5);
    expect(r.shortLeg.exact).toBe('5');
    expect(r.longLeg.exact).toBe('5√3');
    expect(r.hypotenuse.exact).toBe('10');
    expect(r.area.exact).toBe('(25√3)/2');
    expect(r.altitude.exact).toBe('(5√3)/2');
    expect(r.perimeter.exact).toBe('15 + 5√3');
    close(r.longLeg.decimal, 5 * Math.sqrt(3));
    expect(r.angles).toEqual([30, 60, 90]);
  });

  it('long leg 6 gives short leg 2√3', () => {
    const r = solve306090('longLeg', 6);
    expect(r.shortLeg.exact).toBe('2√3');
    expect(r.hypotenuse.exact).toBe('4√3');
    close(r.shortLeg.decimal, 2 * Math.sqrt(3));
  });

  it('hypotenuse 10 halves to short leg 5', () => {
    const r = solve306090('hypotenuse', 10);
    expect(r.shortLeg.exact).toBe('5');
    expect(r.longLeg.exact).toBe('5√3');
  });

  it('every mode round-trips from the short-leg solution', () => {
    const base = solve306090('shortLeg', 4);
    const feeds: Array<[Triangle306090Mode, number]> = [
      ['longLeg', base.longLeg.decimal],
      ['hypotenuse', base.hypotenuse.decimal],
      ['area', base.area.decimal],
      ['perimeter', base.perimeter.decimal],
      ['altitude', base.altitude.decimal],
    ];
    for (const [mode, value] of feeds) {
      const r = solve306090(mode, value);
      close(r.shortLeg.decimal, 4);
      close(r.longLeg.decimal, base.longLeg.decimal);
      close(r.hypotenuse.decimal, 8);
      close(r.area.decimal, base.area.decimal);
      close(r.perimeter.decimal, base.perimeter.decimal);
      close(r.altitude.decimal, base.altitude.decimal);
    }
  });

  it('perimeter mode exact form rationalizes', () => {
    // s = 12/(3+√3) = 6 − 2√3
    const r = solve306090('perimeter', 12);
    expect(r.shortLeg.exact).toBe('6 − 2√3');
    close(r.perimeter.decimal, 12);
  });

  it('area mode is decimal-flagged (fourth root)', () => {
    const r = solve306090('area', 25);
    expect(r.shortLeg.exactIsApprox).toBe(true);
    expect(r.area.exact).toBe('25');
    close(r.area.decimal, 25);
  });

  it('rejects invalid input', () => {
    expect(() => solve306090('shortLeg', 0)).toThrow();
    expect(() => solve306090('area', -3)).toThrow();
    expect(() => solve306090('hypotenuse', NaN)).toThrow();
  });
});

describe('solve454590', () => {
  it('leg 5 gives hypotenuse 5√2', () => {
    const r = solve454590('leg', 5);
    expect(r.leg.exact).toBe('5');
    expect(r.hypotenuse.exact).toBe('5√2');
    expect(r.area.exact).toBe('25/2');
    expect(r.altitude.exact).toBe('(5√2)/2');
    expect(r.perimeter.exact).toBe('10 + 5√2');
    expect(r.angles).toEqual([45, 45, 90]);
  });

  it('hypotenuse 10 gives leg 5√2', () => {
    const r = solve454590('hypotenuse', 10);
    expect(r.leg.exact).toBe('5√2');
    close(r.leg.decimal, 5 * Math.sqrt(2));
  });

  it('area 25 gives leg 5√2 and altitude 5', () => {
    const r = solve454590('area', 25);
    expect(r.leg.exact).toBe('5√2');
    expect(r.hypotenuse.exact).toBe('10');
    expect(r.altitude.exact).toBe('5');
    expect(r.perimeter.exactIsApprox).toBe(true);
  });

  it('every mode round-trips from the leg solution', () => {
    const base = solve454590('leg', 6);
    const feeds: Array<[Triangle454590Mode, number]> = [
      ['hypotenuse', base.hypotenuse.decimal],
      ['area', base.area.decimal],
      ['perimeter', base.perimeter.decimal],
      ['altitude', base.altitude.decimal],
    ];
    for (const [mode, value] of feeds) {
      const r = solve454590(mode, value);
      close(r.leg.decimal, 6);
      close(r.hypotenuse.decimal, base.hypotenuse.decimal);
      close(r.area.decimal, 18);
      close(r.perimeter.decimal, base.perimeter.decimal);
      close(r.altitude.decimal, base.altitude.decimal);
    }
  });

  it('rejects invalid input', () => {
    expect(() => solve454590('leg', 0)).toThrow();
    expect(() => solve454590('perimeter', Infinity)).toThrow();
  });
});

describe('solveHypotenuse', () => {
  it('legs 3-4 give hypotenuse 5 exactly', () => {
    const r = solveHypotenuse({ kind: 'legs', a: 3, b: 4 });
    expect(r.hypotenuse.exact).toBe('5');
    expect(r.area.exact).toBe('6');
    expect(r.perimeter.exact).toBe('12');
    expect(r.altitude.exact).toBe('12/5');
    close(r.angleA + r.angleB, 90);
  });

  it('legs 2-3 give √13', () => {
    const r = solveHypotenuse({ kind: 'legs', a: 2, b: 3 });
    expect(r.hypotenuse.exact).toBe('√13');
    expect(r.perimeter.exact).toBe('5 + √13');
    close(r.hypotenuse.decimal, Math.sqrt(13));
  });

  it('decimal legs simplify: 1.5-2 gives 2.5', () => {
    const r = solveHypotenuse({ kind: 'legs', a: 1.5, b: 2 });
    expect(r.hypotenuse.exact).toBe('5/2');
    close(r.hypotenuse.decimal, 2.5);
  });

  it('leg + area recovers the other leg', () => {
    const r = solveHypotenuse({ kind: 'legArea', leg: 3, area: 6 });
    expect(r.legB.exact).toBe('4');
    expect(r.hypotenuse.exact).toBe('5');
  });

  it('leg + adjacent 30° gives exact radicals', () => {
    const r = solveHypotenuse({ kind: 'legAngle', leg: 3, angleDeg: 30, position: 'adjacent' });
    expect(r.legB.exact).toBe('√3');
    expect(r.hypotenuse.exact).toBe('2√3');
    close(r.angleB, 30);
    close(r.angleA, 60);
  });

  it('leg + opposite 60° matches adjacent 30° geometry', () => {
    const r = solveHypotenuse({ kind: 'legAngle', leg: 3, angleDeg: 60, position: 'opposite' });
    expect(r.legB.exact).toBe('√3');
    expect(r.hypotenuse.exact).toBe('2√3');
  });

  it('leg + 45° gives isosceles exact form', () => {
    const r = solveHypotenuse({ kind: 'legAngle', leg: 5, angleDeg: 45, position: 'adjacent' });
    expect(r.legB.exact).toBe('5');
    expect(r.hypotenuse.exact).toBe('5√2');
  });

  it('non-special angle is decimal-flagged but correct', () => {
    const r = solveHypotenuse({ kind: 'legAngle', leg: 10, angleDeg: 40, position: 'adjacent' });
    expect(r.hypotenuse.exactIsApprox).toBe(true);
    close(r.hypotenuse.decimal, 10 / Math.cos((40 * Math.PI) / 180));
    close(r.angleB, 40);
  });

  it('rejects invalid input', () => {
    expect(() => solveHypotenuse({ kind: 'legs', a: 0, b: 4 })).toThrow();
    expect(() => solveHypotenuse({ kind: 'legArea', leg: 3, area: -1 })).toThrow();
    expect(() =>
      solveHypotenuse({ kind: 'legAngle', leg: 3, angleDeg: 90, position: 'adjacent' })
    ).toThrow();
    expect(() =>
      solveHypotenuse({ kind: 'legAngle', leg: 3, angleDeg: 0, position: 'opposite' })
    ).toThrow();
  });
});

describe('formatFeetInches', () => {
  it('formats whole and fractional inches to 1/16', () => {
    expect(formatFeetInches(5.5)).toBe('5 ft 6 in');
    expect(formatFeetInches(5 + 3.5 / 12)).toBe('5 ft 3 1/2 in');
    expect(formatFeetInches(0.25)).toBe('0 ft 3 in');
    expect(formatFeetInches(10)).toBe('10 ft 0 in');
  });

  it('rounds to nearest sixteenth with carry', () => {
    expect(formatFeetInches(5.9999)).toBe('6 ft 0 in');
  });
});
