import { formatNumber } from './pythagorasMath';
import { solveExactRadical, solveMissingLeg } from './pythagoras';

export type DiagnosticOperation = 'hypotenuse' | 'leg';

export type DiagnosticErrorType =
  | 'Correct Calculation'
  | 'Forgot to take square root'
  | 'Added instead of subtracted'
  | 'Subtracted incorrectly'
  | 'Incompatible units / order error'
  | 'Arithmetic or rounding mismatch';

export interface DiagnosticResult {
  errorType: DiagnosticErrorType;
  isCorrect: boolean;
  explanation: string;
  correctedSteps: string[];
  expectedDecimal: number | null;
  expectedExact: string | null;
}

function approxEqual(actual: number, target: number, tol = 0.05): boolean {
  if (!Number.isFinite(actual) || !Number.isFinite(target)) return false;
  // Allow modest 1-2 decimal place student rounding (e.g. 5.83 vs 5.83095)
  const adaptiveTol = Math.max(tol, Math.abs(target) * 0.005);
  return Math.abs(actual - target) <= adaptiveTol;
}

/**
 * Diagnoses common Pythagorean theorem homework and computation errors.
 *
 * Parameter conventions:
 * - For `operation === 'hypotenuse'`: `a` = Leg a, `b` = Leg b, `cUser` = user's computed hypotenuse.
 * - For `operation === 'leg'`: `a` = Hypotenuse c, `b` = Known Leg, `cUser` = user's computed missing leg.
 */
export function diagnosePythagoreanCalculation(
  a: number,
  b: number,
  cUser: number,
  operation: DiagnosticOperation
): DiagnosticResult {
  if (!Number.isFinite(a) || !Number.isFinite(b) || !Number.isFinite(cUser)) {
    return {
      errorType: 'Incompatible units / order error',
      isCorrect: false,
      explanation: 'All inputs must be finite numeric values.',
      correctedSteps: [
        'Enter valid positive numbers for both known triangle sides and your result.',
      ],
      expectedDecimal: null,
      expectedExact: null,
    };
  }

  if (a <= 0 || b <= 0 || cUser <= 0) {
    return {
      errorType: 'Incompatible units / order error',
      isCorrect: false,
      explanation:
        'Geometric side lengths and calculated answers must always be positive numbers greater than zero.',
      correctedSteps: [
        'Ensure all side lengths use positive values in the same unit (e.g., all cm or all inches).',
      ],
      expectedDecimal: null,
      expectedExact: null,
    };
  }

  if (operation === 'hypotenuse') {
    const solution = solveExactRadical(a, b);
    const aSq = Number((a * a).toPrecision(12));
    const bSq = Number((b * b).toPrecision(12));
    const sumSq = solution.sumOfSquares;

    const correctedSteps = [
      `1. Identify Pythagorean hypotenuse formula: c = √(a² + b²)`,
      `2. Square and add both legs: c = √(${a}² + ${b}²) = √(${aSq} + ${bSq}) = √${sumSq}`,
      `3. Take the positive square root: c = ${solution.exact}${
        solution.isPerfectSquare ? '' : ` ≈ ${formatNumber(solution.decimal, 4)}`
      }`,
    ];

    if (approxEqual(cUser, solution.decimal)) {
      return {
        errorType: 'Correct Calculation',
        isCorrect: true,
        explanation: `Your result (${cUser}) matches the true hypotenuse c = ${solution.exact} (≈ ${formatNumber(solution.decimal, 4)}).`,
        correctedSteps,
        expectedDecimal: solution.decimal,
        expectedExact: solution.exact,
      };
    }

    // Pitfall 1: Forgot to take square root (user entered a² + b²)
    if (approxEqual(cUser, sumSq)) {
      return {
        errorType: 'Forgot to take square root',
        isCorrect: false,
        explanation: `You calculated c² = a² + b² = ${sumSq}, which is the area of the hypotenuse square, not the length c. Take the square root of ${sumSq} as the final step.`,
        correctedSteps,
        expectedDecimal: solution.decimal,
        expectedExact: solution.exact,
      };
    }

    // Pitfall 4: Hypotenuse assigned to wrong side or unit mismatch (result <= leg or off by unit factor)
    if (cUser <= Math.max(a, b)) {
      return {
        errorType: 'Incompatible units / order error',
        isCorrect: false,
        explanation: `Your result (${cUser}) is not greater than both legs (${a} and ${b}). The hypotenuse must always be the longest side of a right triangle — double-check if the hypotenuse was entered into a leg field or if legs use mixed units.`,
        correctedSteps,
        expectedDecimal: solution.decimal,
        expectedExact: solution.exact,
      };
    }

    // Check common imperial/metric conversion mistakes (10x, 12x, 100x)
    const ratio = cUser / solution.decimal;
    if (approxEqual(ratio, 12, 0.2) || approxEqual(ratio, 10, 0.1) || approxEqual(ratio, 100, 1)) {
      return {
        errorType: 'Incompatible units / order error',
        isCorrect: false,
        explanation: `Your result (${cUser}) differs from ${formatNumber(solution.decimal, 4)} by a unit scale factor (~${formatNumber(ratio, 2)}×). Verify that Leg a and Leg b were converted to matching units before squaring.`,
        correctedSteps,
        expectedDecimal: solution.decimal,
        expectedExact: solution.exact,
      };
    }

    return {
      errorType: 'Arithmetic or rounding mismatch',
      isCorrect: false,
      explanation: `For legs a = ${a} and b = ${b}, √(${a}² + ${b}²) equals ${solution.exact} (≈ ${formatNumber(solution.decimal, 4)}), whereas you entered ${cUser}.`,
      correctedSteps,
      expectedDecimal: solution.decimal,
      expectedExact: solution.exact,
    };
  }

  // operation === 'leg' (parameter a = Hypotenuse c, parameter b = Known Leg)
  const c = a;
  const knownLeg = b;

  // Pitfall 4 vs Pitfall 3 when c <= knownLeg
  if (c <= knownLeg) {
    const swappedDiff = knownLeg * knownLeg - c * c;
    if (swappedDiff > 0 && approxEqual(cUser, Math.sqrt(swappedDiff))) {
      const swappedSol = solveMissingLeg(knownLeg, c);
      return {
        errorType: 'Incompatible units / order error',
        isCorrect: false,
        explanation: `Hypotenuse (${c}) is shorter than the known leg (${knownLeg}), yet your answer (${cUser}) matches √(${knownLeg}² - ${c}²) = ${swappedSol.exact}. You assigned the hypotenuse to the wrong input field.`,
        correctedSteps: [
          `1. Always assign the longest side (${knownLeg}) as the hypotenuse c.`,
          `2. Compute the missing leg from c = ${knownLeg} and known leg = ${c}: √(${knownLeg}² - ${c}²) = ${swappedSol.exact}.`,
        ],
        expectedDecimal: null,
        expectedExact: null,
      };
    }

    return {
      errorType: 'Subtracted incorrectly',
      isCorrect: false,
      explanation: `Invalid right triangle: Hypotenuse c (${c}) must be strictly greater than the known leg (${knownLeg}). When c ≤ leg, c² - leg² becomes zero or negative (${c * c - knownLeg * knownLeg}), which has no real length.`,
      correctedSteps: [
        `1. Verify which measurement is the true hypotenuse c (the longest side opposite the 90° angle).`,
        `2. Ensure c > known leg before computing √(c² - leg²).`,
      ],
      expectedDecimal: null,
      expectedExact: null,
    };
  }

  const solution = solveMissingLeg(c, knownLeg);
  const cSq = Number((c * c).toPrecision(12));
  const legSq = Number((knownLeg * knownLeg).toPrecision(12));
  const diffSq = solution.differenceOfSquares;

  const correctedSteps = [
    `1. Rearrange Pythagoras to solve for a leg: leg = √(c² - b²)`,
    `2. Substitute c = ${c} and b = ${knownLeg}: leg = √(${c}² - ${knownLeg}²) = √(${cSq} - ${legSq}) = √${diffSq}`,
    `3. Simplify the square root: leg = ${solution.exact}${
      solution.isPerfectSquare ? '' : ` ≈ ${formatNumber(solution.decimal, 4)}`
    }`,
  ];

  if (approxEqual(cUser, solution.decimal)) {
    return {
      errorType: 'Correct Calculation',
      isCorrect: true,
      explanation: `Your result (${cUser}) is correct: missing leg = ${solution.exact} (≈ ${formatNumber(solution.decimal, 4)}).`,
      correctedSteps,
      expectedDecimal: solution.decimal,
      expectedExact: solution.exact,
    };
  }

  // Pitfall 2: Added instead of subtracted -> √(c² + b²)
  const addedSum = cSq + legSq;
  const addedRoot = Math.sqrt(addedSum);
  if (approxEqual(cUser, addedRoot)) {
    return {
      errorType: 'Added instead of subtracted',
      isCorrect: false,
      explanation: `You computed √(${c}² + ${knownLeg}²) = √${addedSum} ≈ ${formatNumber(addedRoot, 4)}, which adds the hypotenuse and leg squares. When solving for a leg, you must subtract: √(c² - b²).`,
      correctedSteps,
      expectedDecimal: solution.decimal,
      expectedExact: solution.exact,
    };
  }

  // Pitfall 1: Forgot to take square root (after subtracting c² - b² or adding c² + b²)
  if (approxEqual(cUser, diffSq) || approxEqual(cUser, addedSum)) {
    return {
      errorType: 'Forgot to take square root',
      isCorrect: false,
      explanation:
        cUser === diffSq || approxEqual(cUser, diffSq)
          ? `You computed c² - b² = ${diffSq} (the squared leg), but forgot to take the square root √${diffSq} = ${solution.exact}.`
          : `You computed c² + b² = ${addedSum} without subtracting or taking the square root. Subtract b² from c², then take √.`,
      correctedSteps,
      expectedDecimal: solution.decimal,
      expectedExact: solution.exact,
    };
  }

  // Pitfall 4: User result >= hypotenuse (missing leg cannot exceed hypotenuse)
  if (cUser >= c) {
    return {
      errorType: 'Incompatible units / order error',
      isCorrect: false,
      explanation: `Your leg result (${cUser}) is greater than or equal to the hypotenuse (${c}), which is impossible in a right triangle. Double-check your subtraction order and verify matching measurement units.`,
      correctedSteps,
      expectedDecimal: solution.decimal,
      expectedExact: solution.exact,
    };
  }

  return {
    errorType: 'Arithmetic or rounding mismatch',
    isCorrect: false,
    explanation: `With hypotenuse c = ${c} and known leg = ${knownLeg}, √(${c}² - ${knownLeg}²) equals ${solution.exact} (≈ ${formatNumber(solution.decimal, 4)}), whereas you entered ${cUser}.`,
    correctedSteps,
    expectedDecimal: solution.decimal,
    expectedExact: solution.exact,
  };
}

