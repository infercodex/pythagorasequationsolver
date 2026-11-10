import { formatNumber } from './pythagorasMath';

export type LadderUnit = 'ft' | 'm';
export type LadderSafetyStatus = 'safe' | 'too-shallow' | 'too-steep';

export interface LadderSafetyResult {
  verticalHeight: number;
  extendAboveRoof: boolean;
  unit: LadderUnit;
  baseStandoff: number;
  pitchAngleDeg: number;
  workingLength: number;
  extensionAmount: number;
  minimumLadderLength: number;
  safetyStatus: LadderSafetyStatus;
  isOshaCompliant: boolean;
  checklist: string[];
  katexSteps: string[];
}

function validatePositive(val: number, label: string): void {
  if (!Number.isFinite(val) || val <= 0) {
    throw new Error(`${label} must be a finite positive number.`);
  }
}

/**
 * Ladder Safety & OSHA 4:1 Clearance Engine.
 * Default base standoff enforces the OSHA 4:1 rule: base = verticalHeight / 4.
 * Pitch angle: θ = arctan(verticalHeight / base) (~75.52°–75.96° ideal pitch zone).
 * Optional customBaseStandoff permits live pitch-gauge safety inspection.
 */
export function calculateLadderSafety(
  verticalHeight: number,
  extendAboveRoof: boolean,
  unit: LadderUnit = 'ft',
  customBaseStandoff?: number
): LadderSafetyResult {
  validatePositive(verticalHeight, 'Vertical height');
  if (customBaseStandoff !== undefined) {
    validatePositive(customBaseStandoff, 'Base standoff');
  }

  const baseStandoff =
    customBaseStandoff !== undefined ? customBaseStandoff : verticalHeight / 4;

  const pitchAngleDeg =
    (Math.atan(verticalHeight / baseStandoff) * 180) / Math.PI;

  const workingLength = Math.hypot(verticalHeight, baseStandoff);
  const roofExtension = unit === 'ft' ? 3 : 0.91;
  const extensionAmount = extendAboveRoof ? roofExtension : 0;
  const minimumLadderLength = workingLength + extensionAmount;

  let safetyStatus: LadderSafetyStatus = 'safe';
  if (pitchAngleDeg < 71) {
    safetyStatus = 'too-shallow';
  } else if (pitchAngleDeg > 79) {
    safetyStatus = 'too-steep';
  }

  const isOshaCompliant = safetyStatus === 'safe';

  const hStr = formatNumber(verticalHeight, 2);
  const bStr = formatNumber(baseStandoff, 2);
  const lenStr = formatNumber(workingLength, 2);
  const minLenStr = formatNumber(minimumLadderLength, 2);
  const angleStr = formatNumber(pitchAngleDeg, 2);

  const checklist = [
    `Set ladder base ${bStr} ${unit} away from wall (OSHA 4:1 rule for ${hStr} ${unit} height).`,
    `Verify ladder working reach L = √(${hStr}² + ${bStr}²) ≈ ${lenStr} ${unit}.`,
    extendAboveRoof
      ? `Add ${roofExtension} ${unit} roof landing extension → select ladder ≥ ${minLenStr} ${unit}.`
      : `Resting directly against vertical wall: minimum reach ${lenStr} ${unit}.`,
    isOshaCompliant
      ? `Safe OSHA Pitch (${angleStr}°): Balanced against backward tip and base slip.`
      : safetyStatus === 'too-shallow'
        ? `Warning (${angleStr}° < 71°): Base too far out — high risk of base kick-out slip.`
        : `Warning (${angleStr}° > 79°): Pitch too vertical — risk of tipping backward away from wall.`,
  ];

  const katexSteps = [
    `\\text{base} = \\frac{h}{4} = \\frac{${hStr}}{4} = ${bStr}\\text{ ${unit}}`,
    `L = \\sqrt{${hStr}^2 + ${bStr}^2} = ${lenStr}\\text{ ${unit}}`,
    `\\theta = \\arctan\\left(\\frac{${hStr}}{${bStr}}\\right) = ${angleStr}^\\circ`,
  ];

  return {
    verticalHeight,
    extendAboveRoof,
    unit,
    baseStandoff,
    pitchAngleDeg,
    workingLength,
    extensionAmount,
    minimumLadderLength,
    safetyStatus,
    isOshaCompliant,
    checklist,
    katexSteps,
  };
}

