import { gcd, roundTo, simplifyRadical } from './pythagorasMath';

export type SpecialTriangleType = '45-45-90' | '30-60-90';
export type Special45InputSide = 'leg' | 'hypotenuse';
export type Special30InputSide = 'shortLeg' | 'longLeg' | 'hypotenuse';

export interface FormattedSideValue {
  /** Exact simplified expression (e.g., "5", "5√2", "(7√2)/2", "2√3") */
  exact: string;
  /** LaTeX expression (e.g., "5", "5\\sqrt{2}", "\\frac{7\\sqrt{2}}{2}") */
  latex: string;
  /** Decimal numeric approximation */
  decimal: number;
}

export interface SpecialRightTriangleSolution {
  type: SpecialTriangleType;
  shortLeg: FormattedSideValue;
  longLeg: FormattedSideValue;
  hypotenuse: FormattedSideValue;
  angles: [number, number, number];
  ratioLabel: string;
  area: number;
  perimeter: number;
  steps: string[];
  katexSteps: string[];
}

function validatePositiveFinite(value: number, label: string): void {
  if (!Number.isFinite(value) || value <= 0) {
    throw new Error(`${label} must be a finite positive number.`);
  }
}

/**
 * Converts a finite decimal or integer to a reduced rational fraction num / den.
 * Falls back to { num, den: 1 } if precision exceeds 6 fractional digits.
 */
function toReducedFraction(value: number): { num: number; den: number; isRational: boolean } {
  if (Number.isInteger(value)) {
    return { num: value, den: 1, isRational: true };
  }
  const str = Number(value.toPrecision(10)).toString();
  if (!str.includes('.') || str.includes('e')) {
    return { num: value, den: 1, isRational: false };
  }
  const decimals = str.split('.')[1]?.length ?? 0;
  if (decimals > 6) {
    return { num: value, den: 1, isRational: false };
  }
  const scale = 10 ** decimals;
  const rawNum = Math.round(value * scale);
  const divisor = gcd(rawNum, scale);
  return {
    num: rawNum / divisor,
    den: scale / divisor,
    isRational: true,
  };
}

/**
 * Formats (coeffNum / coeffDen) * √radicand cleanly in both text and LaTeX,
 * simplifying perfect-square integers inside the radical if any exist.
 */
function buildRationalizedSide(
  coeffNum: number,
  coeffDen: number,
  radicand: number
): FormattedSideValue {
  const decimal = (coeffNum / coeffDen) * Math.sqrt(radicand);

  if (!Number.isInteger(coeffNum) || !Number.isInteger(coeffDen)) {
    const rounded = roundTo(decimal, 4);
    const str = `${rounded}`;
    return { exact: str, latex: str, decimal };
  }

  const rad = simplifyRadical(radicand);
  const scaledNum = coeffNum * rad.integerPart;
  const remainingRad = rad.radicandPart;
  const common = gcd(scaledNum, coeffDen);
  const num = scaledNum / common;
  const den = coeffDen / common;

  if (remainingRad === 1) {
    if (den === 1) {
      return { exact: `${num}`, latex: `${num}`, decimal };
    }
    return {
      exact: `${num}/${den}`,
      latex: `\\frac{${num}}{${den}}`,
      decimal,
    };
  }

  const numPrefix = num === 1 ? '' : `${num}`;
  const radicalText = `${numPrefix}√${remainingRad}`;
  const radicalLatex = `${numPrefix}\\sqrt{${remainingRad}}`;

  if (den === 1) {
    return { exact: radicalText, latex: radicalLatex, decimal };
  }

  return {
    exact: num === 1 ? `√${remainingRad}/${den}` : `(${radicalText})/${den}`,
    latex: `\\frac{${radicalLatex}}{${den}}`,
    decimal,
  };
}

function formatFromRationalInput(
  value: number,
  multiplierNum: number,
  multiplierDen: number,
  radicand: number
): FormattedSideValue {
  const frac = toReducedFraction(value);
  if (!frac.isRational) {
    const dec = (value * multiplierNum * Math.sqrt(radicand)) / multiplierDen;
    const label = `${roundTo(dec, 4)}`;
    return { exact: label, latex: label, decimal: dec };
  }
  return buildRationalizedSide(frac.num * multiplierNum, frac.den * multiplierDen, radicand);
}

/**
 * 45°-45°-90° Isosceles Right Triangle Solver (side ratio 1 : 1 : √2).
 * Accepts either a Leg (a) or Hypotenuse (c) and rationalizes denominators when solving from c.
 */
export function solve45_45_90(
  value: number,
  knownSide: Special45InputSide = 'leg'
): SpecialRightTriangleSolution {
  validatePositiveFinite(value, knownSide === 'leg' ? 'Leg a' : 'Hypotenuse c');

  let leg: FormattedSideValue;
  let hypotenuse: FormattedSideValue;
  let steps: string[];
  let katexSteps: string[];

  if (knownSide === 'leg') {
    leg = formatFromRationalInput(value, 1, 1, 1);
    hypotenuse = formatFromRationalInput(value, 1, 1, 2);
    steps = [
      `1. Apply the 45°-45°-90° ratio (1 : 1 : √2): both legs are equal (a = b = ${leg.exact}).`,
      `2. Multiply leg by √2 to find the hypotenuse: c = a√2 = ${hypotenuse.exact}.`,
      `3. Pythagorean check: √(${roundTo(leg.decimal, 4)}² + ${roundTo(leg.decimal, 4)}²) = √${roundTo(2 * leg.decimal * leg.decimal, 4)} ≈ ${roundTo(hypotenuse.decimal, 4)}.`,
    ];
    katexSteps = [
      `a = b = ${leg.latex}`,
      `c = a\\sqrt{2} = ${hypotenuse.latex}`,
      `\\sqrt{a^2 + b^2} = \\sqrt{2a^2} = ${hypotenuse.latex} \\approx ${roundTo(hypotenuse.decimal, 4)}`,
    ];
  } else {
    // leg = c / √2 = (c√2) / 2
    hypotenuse = formatFromRationalInput(value, 1, 1, 1);
    leg = formatFromRationalInput(value, 1, 2, 2);
    steps = [
      `1. Start with the 45°-45°-90° hypotenuse identity: c = a√2, so a = c / √2.`,
      `2. Substitute c = ${hypotenuse.exact}: a = ${hypotenuse.exact} / √2.`,
      `3. Rationalize the denominator by multiplying by √2/√2: a = (${hypotenuse.exact}√2) / 2 = ${leg.exact} (≈ ${roundTo(leg.decimal, 4)}).`,
    ];
    katexSteps = [
      `c = ${hypotenuse.latex}`,
      `a = \\frac{c}{\\sqrt{2}} = \\frac{${hypotenuse.latex}}{\\sqrt{2}} \\cdot \\frac{\\sqrt{2}}{\\sqrt{2}} = ${leg.latex}`,
      `a = b = ${leg.latex} \\approx ${roundTo(leg.decimal, 4)}`,
    ];
  }

  const area = 0.5 * leg.decimal * leg.decimal;
  const perimeter = 2 * leg.decimal + hypotenuse.decimal;

  return {
    type: '45-45-90',
    shortLeg: leg,
    longLeg: leg,
    hypotenuse,
    angles: [45, 45, 90],
    ratioLabel: '1 : 1 : √2',
    area,
    perimeter,
    steps,
    katexSteps,
  };
}

/**
 * 30°-60°-90° Right Triangle Solver (side ratio 1 : √3 : 2).
 * Accepts Short Leg (a), Long Leg (b), or Hypotenuse (c) and returns exact rationalized radicals.
 */
export function solve30_60_90(
  value: number,
  knownSide: Special30InputSide = 'shortLeg'
): SpecialRightTriangleSolution {
  const sideLabel =
    knownSide === 'shortLeg'
      ? 'Short leg a'
      : knownSide === 'longLeg'
        ? 'Long leg b'
        : 'Hypotenuse c';
  validatePositiveFinite(value, sideLabel);

  let shortLeg: FormattedSideValue;
  let longLeg: FormattedSideValue;
  let hypotenuse: FormattedSideValue;
  let steps: string[];
  let katexSteps: string[];

  if (knownSide === 'shortLeg') {
    shortLeg = formatFromRationalInput(value, 1, 1, 1);
    longLeg = formatFromRationalInput(value, 1, 1, 3);
    hypotenuse = formatFromRationalInput(value, 2, 1, 1);
    steps = [
      `1. Use the 30°-60°-90° side ratio (1 : √3 : 2) with short leg a = ${shortLeg.exact}.`,
      `2. Long leg (opposite 60°) equals short leg × √3: b = a√3 = ${longLeg.exact} (≈ ${roundTo(longLeg.decimal, 4)}).`,
      `3. Hypotenuse (opposite 90°) equals double the short leg: c = 2a = ${hypotenuse.exact}.`,
    ];
    katexSteps = [
      `a = ${shortLeg.latex}`,
      `b = a\\sqrt{3} = ${longLeg.latex} \\approx ${roundTo(longLeg.decimal, 4)}`,
      `c = 2a = ${hypotenuse.latex}`,
    ];
  } else if (knownSide === 'longLeg') {
    // a = b / √3 = (b√3) / 3, c = 2a = (2b√3) / 3
    longLeg = formatFromRationalInput(value, 1, 1, 1);
    shortLeg = formatFromRationalInput(value, 1, 3, 3);
    hypotenuse = formatFromRationalInput(value, 2, 3, 3);
    steps = [
      `1. Start with b = a√3, which rearranges to short leg a = b / √3.`,
      `2. Substitute b = ${longLeg.exact} and rationalize denominator: a = (${longLeg.exact}√3) / 3 = ${shortLeg.exact} (≈ ${roundTo(shortLeg.decimal, 4)}).`,
      `3. Double short leg a to find hypotenuse: c = 2a = ${hypotenuse.exact} (≈ ${roundTo(hypotenuse.decimal, 4)}).`,
    ];
    katexSteps = [
      `b = ${longLeg.latex}`,
      `a = \\frac{b}{\\sqrt{3}} = \\frac{${longLeg.latex}\\sqrt{3}}{3} = ${shortLeg.latex} \\approx ${roundTo(shortLeg.decimal, 4)}`,
      `c = 2a = ${hypotenuse.latex} \\approx ${roundTo(hypotenuse.decimal, 4)}`,
    ];
  } else {
    // a = c / 2, b = (c√3) / 2
    hypotenuse = formatFromRationalInput(value, 1, 1, 1);
    shortLeg = formatFromRationalInput(value, 1, 2, 1);
    longLeg = formatFromRationalInput(value, 1, 2, 3);
    steps = [
      `1. Hypotenuse is double the short leg in 30°-60°-90° triangles: a = c / 2 = ${hypotenuse.exact} / 2 = ${shortLeg.exact}.`,
      `2. Multiply short leg by √3 to find long leg: b = a√3 = ${longLeg.exact} (≈ ${roundTo(longLeg.decimal, 4)}).`,
      `3. Verify via Pythagoras: a² + b² = ${roundTo(shortLeg.decimal ** 2, 4)} + ${roundTo(longLeg.decimal ** 2, 4)} = ${roundTo(hypotenuse.decimal ** 2, 4)} = c².`,
    ];
    katexSteps = [
      `c = ${hypotenuse.latex}`,
      `a = \\frac{c}{2} = ${shortLeg.latex}`,
      `b = a\\sqrt{3} = ${longLeg.latex} \\approx ${roundTo(longLeg.decimal, 4)}`,
    ];
  }

  const area = 0.5 * shortLeg.decimal * longLeg.decimal;
  const perimeter = shortLeg.decimal + longLeg.decimal + hypotenuse.decimal;

  return {
    type: '30-60-90',
    shortLeg,
    longLeg,
    hypotenuse,
    angles: [30, 60, 90],
    ratioLabel: '1 : √3 : 2',
    area,
    perimeter,
    steps,
    katexSteps,
  };
}

