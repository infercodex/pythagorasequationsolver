import { formatNumber, gcd, simplifyRadical } from './pythagorasMath';

export type CarpentryUnit = 'in' | 'ft' | 'cm' | 'm';

export interface StandardMultiplierRow {
  multiplier: number;
  run: number;
  rise: number;
  diagonal: number;
}

export const STANDARD_345_MULTIPLIERS: StandardMultiplierRow[] = [
  { multiplier: 1, run: 3, rise: 4, diagonal: 5 },
  { multiplier: 2, run: 6, rise: 8, diagonal: 10 },
  { multiplier: 3, run: 9, rise: 12, diagonal: 15 },
  { multiplier: 4, run: 12, rise: 16, diagonal: 20 },
  { multiplier: 5, run: 15, rise: 20, diagonal: 25 },
];

export interface SquareUpResult {
  sideA: number;
  sideB: number;
  unit: CarpentryUnit;
  sumOfSquares: number;
  theoreticalDiagonal: number;
  exactRadical: string;
  latex: string;
  isExactInteger: boolean;
  theoreticalFeetInches: string | null;
  toleranceInUnit: number;
  toleranceLabel: string;
  measuredDiagonal?: number;
  deviation?: number;
  absError?: number;
  isWithinTolerance?: boolean;
  squareStatus?: 'square' | 'out-of-square-long' | 'out-of-square-short';
  multipliersTable: StandardMultiplierRow[];
  katexSteps: string[];
}

function normalizeNum(raw: number): number {
  if (Number.isInteger(raw)) return raw;
  return Number(raw.toPrecision(12));
}

function validatePositive(val: number, label: string): void {
  if (!Number.isFinite(val) || val <= 0) {
    throw new Error(`${label} must be a finite positive number.`);
  }
}

/**
 * Converts decimal inches to standard carpentry feet-inches-sixteenths notation
 * (e.g., 100.375 -> 8' 4 3/8").
 */
export function toFeetInchesFraction(inches: number): string {
  if (!Number.isFinite(inches) || inches < 0) {
    throw new Error('Inches must be a non-negative finite number.');
  }
  if (inches === 0) return '0"';

  const totalSixteenths = Math.round(inches * 16);
  const totalWholeInches = Math.floor(totalSixteenths / 16);
  const remSixteenths = totalSixteenths % 16;

  const feet = Math.floor(totalWholeInches / 12);
  const remInches = totalWholeInches % 12;

  let fracPart = '';
  if (remSixteenths > 0) {
    const divisor = gcd(remSixteenths, 16);
    fracPart = `${remSixteenths / divisor}/${16 / divisor}`;
  }

  const inchPart =
    remInches > 0 && fracPart
      ? `${remInches} ${fracPart}"`
      : fracPart
        ? `${fracPart}"`
        : `${remInches}"`;

  return feet > 0 ? `${feet}' ${inchPart}` : inchPart;
}

/**
 * Carpentry 3-4-5 Square-Up engine. Computes theoretical diagonal d = √(sideA² + sideB²),
 * compares an optional measured diagonal against trade tolerance (±1/16 in or ±1.5 mm),
 * formats fractional inches, and provides standard 3-4-5 multiplier references.
 */
export function calculateSquareUp(
  sideA: number,
  sideB: number,
  unit: CarpentryUnit = 'in',
  measuredDiagonal?: number
): SquareUpResult {
  validatePositive(sideA, 'Side A');
  validatePositive(sideB, 'Side B');
  if (measuredDiagonal !== undefined) {
    validatePositive(measuredDiagonal, 'Measured diagonal');
  }

  const aSq = normalizeNum(sideA * sideA);
  const bSq = normalizeNum(sideB * sideB);
  const sumOfSquares = normalizeNum(aSq + bSq);
  const theoreticalDiagonal = Math.hypot(sideA, sideB);
  const rad = simplifyRadical(sumOfSquares);

  let toleranceInUnit: number;
  let toleranceLabel: string;
  if (unit === 'in') {
    toleranceInUnit = 1 / 16; // 0.0625 in
    toleranceLabel = '±1/16 in';
  } else if (unit === 'ft') {
    toleranceInUnit = 1 / 16 / 12; // 1/16 in converted to ft
    toleranceLabel = '±1/16 in (±0.0052 ft)';
  } else if (unit === 'cm') {
    toleranceInUnit = 0.15; // 1.5 mm = 0.15 cm
    toleranceLabel = '±1.5 mm (±0.15 cm)';
  } else {
    toleranceInUnit = 0.0015; // 1.5 mm = 0.0015 m
    toleranceLabel = '±1.5 mm (±0.0015 m)';
  }

  let theoreticalFeetInches: string | null = null;
  if (unit === 'in') {
    theoreticalFeetInches = toFeetInchesFraction(theoreticalDiagonal);
  } else if (unit === 'ft') {
    theoreticalFeetInches = toFeetInchesFraction(theoreticalDiagonal * 12);
  }

  let deviation: number | undefined;
  let absError: number | undefined;
  let isWithinTolerance: boolean | undefined;
  let squareStatus: SquareUpResult['squareStatus'];

  if (measuredDiagonal !== undefined) {
    deviation = normalizeNum(measuredDiagonal - theoreticalDiagonal);
    absError = Math.abs(deviation);
    isWithinTolerance = absError <= toleranceInUnit + 1e-12;
    squareStatus = isWithinTolerance
      ? 'square'
      : deviation > 0
        ? 'out-of-square-long'
        : 'out-of-square-short';
  }

  const aStr = formatNumber(sideA, 4);
  const bStr = formatNumber(sideB, 4);
  const diagStr = formatNumber(theoreticalDiagonal, 4);

  const katexSteps = [
    `d = \\sqrt{${aStr}^2 + ${bStr}^2}`,
    `d = \\sqrt{${formatNumber(aSq, 4)} + ${formatNumber(bSq, 4)}} = \\sqrt{${formatNumber(sumOfSquares, 4)}} \\approx ${diagStr}\\text{ ${unit}}`,
  ];

  return {
    sideA,
    sideB,
    unit,
    sumOfSquares,
    theoreticalDiagonal,
    exactRadical: rad.formatted,
    latex: rad.latex,
    isExactInteger: rad.isExactInteger,
    theoreticalFeetInches,
    toleranceInUnit,
    toleranceLabel,
    measuredDiagonal,
    deviation,
    absError,
    isWithinTolerance,
    squareStatus,
    multipliersTable: STANDARD_345_MULTIPLIERS,
    katexSteps,
  };
}

