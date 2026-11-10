import { describe, expect, it } from 'vitest';
import {
  calculateScreenDimensions,
  SCREEN_ASPECT_PRESETS,
} from './screenSizeMath';

describe('screenSizeMath', () => {
  it('solves 55-inch 16:9 TV dimensions accurately via Pythagorean norm', () => {
    const res = calculateScreenDimensions(55, 16, 9, 'in');
    // 16^2 + 9^2 = 256 + 81 = 337
    expect(res.ratioSquaresSum).toBe(337);
    expect(res.normalizationFactor).toBeCloseTo(Math.sqrt(337), 8);
    expect(res.width).toBeCloseTo(47.9369, 3);
    expect(res.height).toBeCloseTo(26.9645, 3);
    expect(res.area).toBeCloseTo(res.width * res.height, 6);
    expect(res.steps).toHaveLength(3);
  });

  it('handles 4:3 (3-4-5 right triangle norm = 5) cleanly', () => {
    const res = calculateScreenDimensions(50, 4, 3, 'in');
    expect(res.normalizationFactor).toBe(5);
    expect(res.width).toBe(40);
    expect(res.height).toBe(30);
    expect(res.area).toBe(1200);
  });

  it('supports ultrawide 21:9, 32:9, and metric cm conversions', () => {
    expect(SCREEN_ASPECT_PRESETS).toHaveLength(5);
    const ultrawide = calculateScreenDimensions(86.4, 21, 9, 'cm');
    expect(ultrawide.unit).toBe('cm');
    expect(Math.hypot(ultrawide.width, ultrawide.height)).toBeCloseTo(86.4, 6);
  });

  it('rejects zero or negative inputs', () => {
    expect(() => calculateScreenDimensions(0, 16, 9, 'in')).toThrow();
    expect(() => calculateScreenDimensions(65, -16, 9, 'in')).toThrow();
  });
});

