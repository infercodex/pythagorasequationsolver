import { describe, expect, it } from 'vitest';
import { calculateLadderSafety } from './ladderMath';

describe('ladderMath', () => {
  it('applies OSHA 4:1 rule and adds +3ft extension when extending above roof in ft', () => {
    const res = calculateLadderSafety(16, true, 'ft');
    expect(res.baseStandoff).toBe(4);
    expect(res.workingLength).toBeCloseTo(Math.hypot(16, 4), 8); // √272 ≈ 16.4924 ft
    expect(res.extensionAmount).toBe(3);
    expect(res.minimumLadderLength).toBeCloseTo(Math.hypot(16, 4) + 3, 8);
    expect(res.pitchAngleDeg).toBeCloseTo((Math.atan(4) * 180) / Math.PI, 4);
    expect(res.isOshaCompliant).toBe(true);
    expect(res.safetyStatus).toBe('safe');
  });

  it('supports metric units with +0.91m extension toggle off and on', () => {
    const noExt = calculateLadderSafety(4, false, 'm');
    expect(noExt.baseStandoff).toBe(1);
    expect(noExt.extensionAmount).toBe(0);
    expect(noExt.minimumLadderLength).toBeCloseTo(noExt.workingLength, 8);

    const withExt = calculateLadderSafety(4, true, 'm');
    expect(withExt.extensionAmount).toBe(0.91);
    expect(withExt.minimumLadderLength).toBeCloseTo(withExt.workingLength + 0.91, 8);
  });

  it('flags dangerously shallow or dangerously steep custom pitch placements', () => {
    const shallow = calculateLadderSafety(12, false, 'ft', 6); // atan(2) ≈ 63.43°
    expect(shallow.isOshaCompliant).toBe(false);
    expect(shallow.safetyStatus).toBe('too-shallow');

    const steep = calculateLadderSafety(12, false, 'ft', 1); // atan(12) ≈ 85.24°
    expect(steep.isOshaCompliant).toBe(false);
    expect(steep.safetyStatus).toBe('too-steep');
  });

  it('rejects non-positive heights', () => {
    expect(() => calculateLadderSafety(0, true, 'ft')).toThrow();
  });
});

