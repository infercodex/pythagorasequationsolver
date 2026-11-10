import {
  checkPythagoreanTriple,
  gcd3,
  simplifyRadical,
} from './pythagorasMath';

export interface ExactRadicalSolution {
  /** Sum of squares (a² + b²) or difference of squares (c² - knownLeg²) */
  radicandInput: number;
  /** Decimal approximation of the computed side */
  decimal: number;
  /** Exact simplified radical representation (e.g. "5", "√13", "3√5") */
  exact: string;
  /** Simplified radical string alias */
  radical: string;
  /** LaTeX representation (e.g. "5", "\\sqrt{13}", "3\\sqrt{5}") */
  latex: string;
  /** Extracted integer factor outside the radical */
  coefficient: number;
  /** Remaining square-free value inside the radical (1 if perfect square) */
  radicand: number;
  /** Largest perfect square dividing the integer radicand */
  largestSquareFactor: number;
  /** Ascending prime factorization of the integer radicand (with multiplicity) */
  primeFactors: number[];
  /** Whether the root evaluates to an exact integer */
  isPerfectSquare: boolean;
}

export interface HypotenuseRadicalSolution extends ExactRadicalSolution {
  sumOfSquares: number;
}

export interface MissingLegSolution extends ExactRadicalSolution {
  differenceOfSquares: number;
}

export interface TripleValidationResult {
  isValid: boolean;
  isPrimitive: boolean;
  gcd: number;
  multiplier: number;
  sides: [number, number, number];
  baseTriple?: [number, number, number];
}

function validatePositiveFinite(value: number, label: string): void {
  if (!Number.isFinite(value) || value <= 0) {
    throw new Error(`${label} must be a finite positive number.`);
  }
}

/**
 * Snap tiny IEEE 754 binary noise from decimal arithmetic while keeping integer inputs exact.
 */
function normalizeSquareValue(raw: number): number {
  if (Number.isInteger(raw)) {
    return raw;
  }
  const snapped = Number(raw.toPrecision(12));
  return Number.isInteger(snapped) ? snapped : raw;
}

/**
 * Computes prime factors of a positive integer in ascending order with multiplicity.
 */
export function getPrimeFactors(n: number): number[] {
  if (!Number.isInteger(n) || n < 2) {
    return [];
  }

  const factors: number[] = [];
  let remaining = n;

  while (remaining % 2 === 0) {
    factors.push(2);
    remaining = Math.floor(remaining / 2);
  }

  for (let d = 3; d * d <= remaining; d += 2) {
    while (remaining % d === 0) {
      factors.push(d);
      remaining = Math.floor(remaining / d);
    }
  }

  if (remaining > 1) {
    factors.push(remaining);
  }

  return factors;
}

function analyzeSquareValue(squareValue: number): ExactRadicalSolution {
  const normalized = normalizeSquareValue(squareValue);
  const decimal = Math.sqrt(normalized);
  const rad = simplifyRadical(normalized);
  const primeFactors = Number.isInteger(normalized) ? getPrimeFactors(normalized) : [];

  return {
    radicandInput: normalized,
    decimal,
    exact: rad.formatted,
    radical: rad.formatted,
    latex: rad.latex,
    coefficient: rad.integerPart,
    radicand: rad.radicandPart,
    largestSquareFactor: rad.integerPart * rad.integerPart,
    primeFactors,
    isPerfectSquare: rad.isExactInteger,
  };
}

/**
 * Computes the hypotenuse c = √(a² + b²) with prime factorization,
 * largest square extraction, decimal approximation, and exact radical form.
 */
export function solveExactRadical(a: number, b: number): HypotenuseRadicalSolution {
  validatePositiveFinite(a, 'Leg a');
  validatePositiveFinite(b, 'Leg b');

  const sumOfSquares = normalizeSquareValue(a * a + b * b);
  return {
    sumOfSquares,
    ...analyzeSquareValue(sumOfSquares),
  };
}

/**
 * Validates that hypotenuse c > knownLeg and solves the missing leg √(c² - knownLeg²)
 * in both decimal and simplified radical form.
 */
export function solveMissingLeg(c: number, knownLeg: number): MissingLegSolution {
  validatePositiveFinite(c, 'Hypotenuse c');
  validatePositiveFinite(knownLeg, 'Known leg');

  if (c <= knownLeg) {
    throw new Error(
      `Hypotenuse (c = ${c}) must be strictly greater than the known leg (${knownLeg}).`
    );
  }

  const differenceOfSquares = normalizeSquareValue(c * c - knownLeg * knownLeg);
  return {
    differenceOfSquares,
    ...analyzeSquareValue(differenceOfSquares),
  };
}

/**
 * Validates whether three numbers form an integer Pythagorean triple (a² + b² = c²)
 * and determines whether the triple is primitive (gcd(a, b, c) === 1).
 */
export function validateTriple(
  a: number,
  b: number,
  c: number
): TripleValidationResult {
  if (
    !Number.isInteger(a) ||
    !Number.isInteger(b) ||
    !Number.isInteger(c) ||
    a <= 0 ||
    b <= 0 ||
    c <= 0
  ) {
    return {
      isValid: false,
      isPrimitive: false,
      gcd: 0,
      multiplier: 0,
      sides: [a, b, c],
    };
  }

  const sorted = [a, b, c].sort((x, y) => x - y) as [number, number, number];
  const triple = checkPythagoreanTriple(sorted[0], sorted[1], sorted[2]);

  if (!triple) {
    const commonDivisor = gcd3(sorted[0], sorted[1], sorted[2]);
    return {
      isValid: false,
      isPrimitive: false,
      gcd: commonDivisor,
      multiplier: commonDivisor,
      sides: sorted,
    };
  }

  return {
    isValid: true,
    isPrimitive: triple.isPrimitive,
    gcd: triple.multiplier,
    multiplier: triple.multiplier,
    sides: [triple.a, triple.b, triple.c],
    baseTriple: triple.baseTriple,
  };
}

