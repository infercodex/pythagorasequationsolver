import { formatNumber, gcd, simplifyRadical } from './pythagorasMath';

export interface Point2D {
  x: number;
  y: number;
}

export interface CoordinateStep {
  title: string;
  formula: string;
  substitution: string;
  calculation: string;
  result: string;
  latex: string;
}

export interface CoordinateDistanceSolution {
  p1: Point2D;
  p2: Point2D;
  deltaX: number;
  deltaY: number;
  dx: number;
  dy: number;
  dxSquared: number;
  dySquared: number;
  sumOfSquares: number;
  exact: string;
  radical: string;
  latex: string;
  decimal: number;
  coefficient: number;
  radicand: number;
  isExactInteger: boolean;
  midpoint: Point2D;
  slope: number | null;
  slopeFraction: string | null;
  isVertical: boolean;
  angleOfInclinationDeg: number;
  steps: CoordinateStep[];
  katexSteps: string[];
}

function normalizeNumber(raw: number): number {
  if (Number.isInteger(raw)) return raw;
  const snapped = Number(raw.toPrecision(12));
  return Number.isInteger(snapped) ? snapped : snapped;
}

function validatePoint(p: Point2D, label: string): void {
  if (!p || !Number.isFinite(p.x) || !Number.isFinite(p.y)) {
    throw new Error(`${label} coordinates must be finite real numbers.`);
  }
}

function formatSignedCoord(val: number): string {
  return val < 0 ? `(${val})` : `${val}`;
}

function formatReducedSlopeFraction(deltaY: number, deltaX: number): string | null {
  if (deltaX === 0) return null;
  if (deltaY === 0) return '0';
  if (!Number.isInteger(deltaY) || !Number.isInteger(deltaX)) {
    return null;
  }
  const sign = deltaY * deltaX < 0 ? -1 : 1;
  const absY = Math.abs(deltaY);
  const absX = Math.abs(deltaX);
  const divisor = gcd(absY, absX);
  const num = sign * (absY / divisor);
  const den = absX / divisor;
  return den === 1 ? `${num}` : `${num}/${den}`;
}

/**
 * Computes Cartesian 2D distance via a² + b² = c² (where a = |x2 - x1| and b = |y2 - y1|),
 * simplified exact radical length, midpoint coordinates, slope, inclination angle, and KaTeX steps.
 */
export function calculateCoordinateDistance(
  p1: Point2D,
  p2: Point2D
): CoordinateDistanceSolution {
  validatePoint(p1, 'Point 1');
  validatePoint(p2, 'Point 2');

  const deltaX = normalizeNumber(p2.x - p1.x);
  const deltaY = normalizeNumber(p2.y - p1.y);
  const dx = Math.abs(deltaX);
  const dy = Math.abs(deltaY);

  const dxSquared = normalizeNumber(dx * dx);
  const dySquared = normalizeNumber(dy * dy);
  const sumOfSquares = normalizeNumber(dxSquared + dySquared);
  const decimal = Math.sqrt(sumOfSquares);

  const rad = simplifyRadical(sumOfSquares);
  const midpoint: Point2D = {
    x: normalizeNumber((p1.x + p2.x) / 2),
    y: normalizeNumber((p1.y + p2.y) / 2),
  };

  const isVertical = deltaX === 0 && deltaY !== 0;
  const slope = deltaX === 0 ? null : normalizeNumber(deltaY / deltaX);
  const slopeFraction = formatReducedSlopeFraction(deltaY, deltaX);

  let angleOfInclinationDeg = 0;
  if (deltaX === 0 && deltaY === 0) {
    angleOfInclinationDeg = 0;
  } else if (deltaX === 0) {
    angleOfInclinationDeg = 90;
  } else {
    angleOfInclinationDeg = (Math.atan(deltaY / deltaX) * 180) / Math.PI;
  }

  const exactStr = rad.formatted;
  const steps: CoordinateStep[] = [
    {
      title: '1. Map Horizontal & Vertical Leg Lengths (dx, dy)',
      formula: 'dx = |x₂ - x₁| = a,  dy = |y₂ - y₁| = b',
      substitution: `dx = |${p2.x} - ${formatSignedCoord(p1.x)}| = ${formatNumber(dx, 4)},  dy = |${p2.y} - ${formatSignedCoord(p1.y)}| = ${formatNumber(dy, 4)}`,
      calculation: `a = ${formatNumber(dx, 4)}, b = ${formatNumber(dy, 4)}`,
      result: `Triangle legs: a = ${formatNumber(dx, 4)}, b = ${formatNumber(dy, 4)}`,
      latex: `\\Delta x = |${p2.x} - ${formatSignedCoord(p1.x)}| = ${formatNumber(dx, 4)}, \\quad \\Delta y = |${p2.y} - ${formatSignedCoord(p1.y)}| = ${formatNumber(dy, 4)}`,
    },
    {
      title: '2. Apply the Pythagorean Sum of Squares',
      formula: 'd² = a² + b² = dx² + dy²',
      substitution: `d² = ${formatNumber(dx, 4)}² + ${formatNumber(dy, 4)}²`,
      calculation: `d² = ${formatNumber(dxSquared, 4)} + ${formatNumber(dySquared, 4)} = ${formatNumber(sumOfSquares, 4)}`,
      result: `d² = ${formatNumber(sumOfSquares, 4)}`,
      latex: `d^2 = ${formatNumber(dx, 4)}^2 + ${formatNumber(dy, 4)}^2 = ${formatNumber(dxSquared, 4)} + ${formatNumber(dySquared, 4)} = ${formatNumber(sumOfSquares, 4)}`,
    },
    {
      title: '3. Extract Exact Radical & Decimal Hypotenuse',
      formula: 'd = √(dx² + dy²)',
      substitution: `d = √${formatNumber(sumOfSquares, 4)}`,
      calculation: rad.isExactInteger
        ? `d = ${exactStr}`
        : `d = ${exactStr} ≈ ${formatNumber(decimal, 4)}`,
      result: rad.isExactInteger ? exactStr : `${exactStr} (≈ ${formatNumber(decimal, 4)})`,
      latex: `d = \\sqrt{${formatNumber(sumOfSquares, 4)}} = ${rad.latex}`,
    },
    {
      title: '4. Compute Midpoint & Slope',
      formula: 'M = ((x₁ + x₂)/2, (y₁ + y₂)/2),  m = (y₂ - y₁)/(x₂ - x₁)',
      substitution: `M = ((${p1.x} + ${p2.x})/2, (${p1.y} + ${p2.y})/2)`,
      calculation: `M = (${formatNumber(midpoint.x, 4)}, ${formatNumber(midpoint.y, 4)}),  m = ${slope === null ? 'Undefined (vertical)' : slopeFraction ?? formatNumber(slope, 4)}`,
      result: `θ = ${formatNumber(angleOfInclinationDeg, 2)}°`,
      latex: `M = \\left(${formatNumber(midpoint.x, 4)}, ${formatNumber(midpoint.y, 4)}\\right), \\quad \\theta = ${formatNumber(angleOfInclinationDeg, 2)}^\\circ`,
    },
  ];

  const katexSteps = steps.map((s) => s.latex);

  return {
    p1,
    p2,
    deltaX,
    deltaY,
    dx,
    dy,
    dxSquared,
    dySquared,
    sumOfSquares,
    exact: exactStr,
    radical: exactStr,
    latex: rad.latex,
    decimal,
    coefficient: rad.integerPart,
    radicand: rad.radicandPart,
    isExactInteger: rad.isExactInteger,
    midpoint,
    slope,
    slopeFraction,
    isVertical,
    angleOfInclinationDeg,
    steps,
    katexSteps,
  };
}

