import { gcd, simplifyRadical, formatNumber } from './pythagorasMath';

/**
 * Math for the dedicated calculator pages:
 *  - /30-60-90-triangle-calculator/
 *  - /45-45-90-triangle-calculator/
 *  - /hypotenuse-calculator/
 *
 * Exact values are carried as a + b√r (r = 2 or 3) over rational a, b
 * wherever the input mode allows it, so results print as exact radicals
 * (e.g. "5√3", "(25√3)/2", "10 − 2√3") instead of rounded decimals.
 * Modes whose exact form is not a simple radical (30-60-90 from area is a
 * fourth root; hypotenuse from a non-special angle is transcendental)
 * return the decimal and flag exactIsApprox.
 */

export interface ExactValue {
  /** Exact radical/fraction form, or the decimal when no clean form exists. */
  exact: string;
  decimal: number;
  /** True when `exact` is only the rounded decimal. */
  exactIsApprox?: boolean;
}

// ---------------------------------------------------------------- fractions

type Frac = [number, number]; // [numerator, denominator], denominator > 0

function frac(num: number, den = 1): Frac {
  if (den < 0) {
    num = -num;
    den = -den;
  }
  const g = gcd(Math.abs(num), den) || 1;
  return [num / g, den / g];
}

const fAdd = (x: Frac, y: Frac): Frac => frac(x[0] * y[1] + y[0] * x[1], x[1] * y[1]);
const fMul = (x: Frac, y: Frac): Frac => frac(x[0] * y[0], x[1] * y[1]);
const fScale = (x: Frac, k: number): Frac => frac(x[0] * k, x[1]);
const fDivInt = (x: Frac, k: number): Frac => frac(x[0], x[1] * k);

/** Decimal -> reduced fraction, or null when it needs >6 decimal places. */
function toFrac(value: number): Frac | null {
  if (!Number.isFinite(value)) return null;
  if (Number.isInteger(value)) return [value, 1];
  const str = Number(value.toPrecision(10)).toString();
  if (!str.includes('.') || str.includes('e')) return null;
  const decimals = str.split('.')[1]?.length ?? 0;
  if (decimals > 6) return null;
  const scale = 10 ** decimals;
  return frac(Math.round(value * scale), scale);
}

function formatFrac([num, den]: Frac): string {
  return den === 1 ? `${num}` : `${num}/${den}`;
}

/** Exact √(p/q) as a simplified radical string, e.g. √(50) -> "5√2". */
function sqrtFracExact([num, den]: Frac): string {
  if (num === 0) return '0';
  // √(num/den) = √(num·den)/den
  const rad = simplifyRadical(num * den);
  if (rad.radicandPart === 1) {
    return formatFrac(frac(rad.integerPart, den));
  }
  const coeff = frac(rad.integerPart, den);
  if (coeff[1] === 1) {
    return coeff[0] === 1 ? `√${rad.radicandPart}` : `${coeff[0]}√${rad.radicandPart}`;
  }
  return coeff[0] === 1
    ? `√${rad.radicandPart}/${coeff[1]}`
    : `(${coeff[0]}√${rad.radicandPart})/${coeff[1]}`;
}

// ------------------------------------------------------- a + b√r exact form

interface QuadForm {
  a: Frac;
  b: Frac;
  rad: 2 | 3;
}

function formatQuad({ a, b, rad }: QuadForm): string {
  if (b[0] === 0) return formatFrac(a);
  if (a[0] === 0) {
    if (b[1] === 1) return b[0] === 1 ? `√${rad}` : b[0] === -1 ? `-√${rad}` : `${b[0]}√${rad}`;
    return b[0] === 1 ? `√${rad}/${b[1]}` : b[0] === -1 ? `-√${rad}/${b[1]}` : `(${b[0]}√${rad})/${b[1]}`;
  }
  // Common denominator: (A ± B√r)/D
  const den = (a[1] * b[1]) / gcd(a[1], b[1]);
  const A = a[0] * (den / a[1]);
  const B = b[0] * (den / b[1]);
  const g = gcd(gcd(Math.abs(A), Math.abs(B)), den) || 1;
  const [a2, b2, d2] = [A / g, B / g, den / g];
  const bTerm = Math.abs(b2) === 1 ? `√${rad}` : `${Math.abs(b2)}√${rad}`;
  const body = `${a2} ${b2 < 0 ? '−' : '+'} ${bTerm}`;
  return d2 === 1 ? body : `(${body})/${d2}`;
}

function quadValue(q: QuadForm, decimal: number): ExactValue {
  return { exact: formatQuad(q), decimal };
}

function approxValue(decimal: number): ExactValue {
  return { exact: formatNumber(decimal), decimal, exactIsApprox: true };
}

function validatePositive(value: number, label: string): void {
  if (!Number.isFinite(value) || value <= 0) {
    throw new Error(`${label} must be a finite positive number.`);
  }
}

// ------------------------------------------------------------ 30-60-90 page

export type Triangle306090Mode =
  | 'shortLeg'
  | 'longLeg'
  | 'hypotenuse'
  | 'area'
  | 'perimeter'
  | 'altitude';

export interface Triangle306090Solution {
  shortLeg: ExactValue;
  longLeg: ExactValue;
  hypotenuse: ExactValue;
  area: ExactValue;
  perimeter: ExactValue;
  altitude: ExactValue;
  angles: [30, 60, 90];
  steps: string[];
}

export function solve306090(mode: Triangle306090Mode, value: number): Triangle306090Solution {
  validatePositive(value, 'Known value');
  const sqrt3 = Math.sqrt(3);

  // Short leg s (opposite 30°) from the given quantity.
  let s: number;
  switch (mode) {
    case 'shortLeg': s = value; break;
    case 'longLeg': s = value / sqrt3; break;
    case 'hypotenuse': s = value / 2; break;
    case 'area': s = Math.sqrt((2 * value) / sqrt3); break;
    case 'perimeter': s = value / (3 + sqrt3); break;
    case 'altitude': s = (2 * value) / sqrt3; break;
  }

  const long = s * sqrt3;
  const hyp = 2 * s;
  const area = (s * s * sqrt3) / 2;
  const perimeter = s * (3 + sqrt3);
  const altitude = (s * sqrt3) / 2;

  // Exact short leg as a + b√3 (area mode is a fourth root: decimal only).
  const v = toFrac(value);
  let sQuad: QuadForm | null = null;
  if (v && mode !== 'area') {
    switch (mode) {
      case 'shortLeg': sQuad = { a: v, b: [0, 1], rad: 3 }; break;
      case 'longLeg': sQuad = { a: [0, 1], b: fDivInt(v, 3), rad: 3 }; break;
      case 'hypotenuse': sQuad = { a: fDivInt(v, 2), b: [0, 1], rad: 3 }; break;
      case 'perimeter': sQuad = { a: fDivInt(v, 2), b: fDivInt(fScale(v, -1), 6), rad: 3 }; break;
      case 'altitude': sQuad = { a: [0, 1], b: fDivInt(fScale(v, 2), 3), rad: 3 }; break;
    }
  }

  let shortLeg: ExactValue, longLeg: ExactValue, hypotenuse: ExactValue;
  let areaV: ExactValue, perimeterV: ExactValue, altitudeV: ExactValue;
  if (sQuad) {
    const { a, b } = sQuad;
    shortLeg = quadValue(sQuad, s);
    longLeg = quadValue({ a: fScale(b, 3), b: a, rad: 3 }, long);
    hypotenuse = quadValue({ a: fScale(a, 2), b: fScale(b, 2), rad: 3 }, hyp);
    altitudeV = quadValue({ a: fDivInt(fScale(b, 3), 2), b: fDivInt(a, 2), rad: 3 }, altitude);
    perimeterV = quadValue(
      { a: fAdd(fScale(a, 3), fScale(b, 3)), b: fAdd(a, fScale(b, 3)), rad: 3 },
      perimeter
    );
    areaV = quadValue(
      {
        a: fScale(fMul(a, b), 3),
        b: fDivInt(fAdd(fMul(a, a), fScale(fMul(b, b), 3)), 2),
        rad: 3,
      },
      area
    );
  } else {
    shortLeg = approxValue(s);
    longLeg = approxValue(long);
    hypotenuse = approxValue(hyp);
    areaV = mode === 'area' && v ? { exact: formatFrac(v), decimal: area } : approxValue(area);
    perimeterV = approxValue(perimeter);
    altitudeV = approxValue(altitude);
  }

  const givenLabel: Record<Triangle306090Mode, string> = {
    shortLeg: 'short leg (opposite 30°)',
    longLeg: 'long leg (opposite 60°)',
    hypotenuse: 'hypotenuse',
    area: 'area',
    perimeter: 'perimeter',
    altitude: 'altitude to the hypotenuse',
  };
  const derive: Record<Triangle306090Mode, string> = {
    shortLeg: `Short leg s = ${formatNumber(value)} (given).`,
    longLeg: `Short leg s = long leg ÷ √3 = ${formatNumber(value)} ÷ √3 = ${shortLeg.exact} ≈ ${formatNumber(s)}.`,
    hypotenuse: `Short leg s = hypotenuse ÷ 2 = ${formatNumber(value)} ÷ 2 = ${shortLeg.exact}.`,
    area: `Area = (s²√3)/2, so s = √(2 × area ÷ √3) = √(2 × ${formatNumber(value)} ÷ √3) ≈ ${formatNumber(s)}.`,
    perimeter: `Perimeter = s(3 + √3), so s = ${formatNumber(value)} ÷ (3 + √3) = ${shortLeg.exact} ≈ ${formatNumber(s)}.`,
    altitude: `Altitude = (s√3)/2, so s = 2 × altitude ÷ √3 = 2 × ${formatNumber(value)} ÷ √3 = ${shortLeg.exact} ≈ ${formatNumber(s)}.`,
  };

  const steps = [
    `Given ${givenLabel[mode]} = ${formatNumber(value)}. Every 30-60-90 triangle has sides in the ratio 1 : √3 : 2.`,
    derive[mode],
    `Long leg = s√3 = ${longLeg.exact} ≈ ${formatNumber(long)}.`,
    `Hypotenuse = 2s = ${hypotenuse.exact} ≈ ${formatNumber(hyp)}.`,
    `Area = (short leg × long leg) ÷ 2 = ${areaV.exact} ≈ ${formatNumber(area)}. Perimeter = ${perimeterV.exact} ≈ ${formatNumber(perimeter)}. Altitude to hypotenuse = ${altitudeV.exact} ≈ ${formatNumber(altitude)}.`,
    `Check with Pythagoras: ${shortLeg.exact}² + ${longLeg.exact}² = ${formatNumber(s * s)} + ${formatNumber(long * long)} = ${formatNumber(hyp * hyp)} = ${hypotenuse.exact}². ✓`,
  ];

  return {
    shortLeg,
    longLeg,
    hypotenuse,
    area: areaV,
    perimeter: perimeterV,
    altitude: altitudeV,
    angles: [30, 60, 90],
    steps,
  };
}

// ------------------------------------------------------------ 45-45-90 page

export type Triangle454590Mode = 'leg' | 'hypotenuse' | 'area' | 'perimeter' | 'altitude';

export interface Triangle454590Solution {
  leg: ExactValue;
  hypotenuse: ExactValue;
  area: ExactValue;
  perimeter: ExactValue;
  altitude: ExactValue;
  angles: [45, 45, 90];
  steps: string[];
}

export function solve454590(mode: Triangle454590Mode, value: number): Triangle454590Solution {
  validatePositive(value, 'Known value');
  const sqrt2 = Math.sqrt(2);

  let leg: number;
  switch (mode) {
    case 'leg': leg = value; break;
    case 'hypotenuse': leg = value / sqrt2; break;
    case 'area': leg = Math.sqrt(2 * value); break;
    case 'perimeter': leg = value / (2 + sqrt2); break;
    case 'altitude': leg = value * sqrt2; break;
  }

  const hyp = leg * sqrt2;
  const area = (leg * leg) / 2;
  const perimeter = leg * (2 + sqrt2);
  const altitude = leg / sqrt2;

  const v = toFrac(value);
  let legV: ExactValue, hypV: ExactValue, areaV: ExactValue, perimV: ExactValue, altV: ExactValue;

  if (v && mode === 'area') {
    // leg = √(2A), hypotenuse = 2√A, altitude = √A — clean radicals, but the
    // perimeter mixes two radicals, so it stays decimal.
    legV = { exact: sqrtFracExact(fScale(v, 2)), decimal: leg };
    hypV = { exact: sqrtFracExact(fScale(v, 4)), decimal: hyp };
    altV = { exact: sqrtFracExact(v), decimal: altitude };
    areaV = { exact: formatFrac(v), decimal: area };
    perimV = approxValue(perimeter);
  } else if (v) {
    let legQuad: QuadForm;
    switch (mode) {
      case 'leg': legQuad = { a: v, b: [0, 1], rad: 2 }; break;
      case 'hypotenuse': legQuad = { a: [0, 1], b: fDivInt(v, 2), rad: 2 }; break;
      case 'perimeter':
        // L = P/(2+√2) = P(2−√2)/2
        legQuad = { a: v, b: fDivInt(fScale(v, -1), 2), rad: 2 };
        break;
      case 'altitude': legQuad = { a: [0, 1], b: v, rad: 2 }; break;
      default: legQuad = { a: v, b: [0, 1], rad: 2 };
    }
    const { a, b } = legQuad;
    legV = quadValue(legQuad, leg);
    hypV = quadValue({ a: fScale(b, 2), b: a, rad: 2 }, hyp);
    altV = quadValue({ a: b, b: fDivInt(a, 2), rad: 2 }, altitude);
    perimV = quadValue(
      { a: fAdd(fScale(a, 2), fScale(b, 2)), b: fAdd(a, fScale(b, 2)), rad: 2 },
      perimeter
    );
    // area = L²/2 = ((a² + 2b²) + 2ab√2)/2
    areaV = quadValue(
      {
        a: fDivInt(fAdd(fMul(a, a), fScale(fMul(b, b), 2)), 2),
        b: fMul(a, b),
        rad: 2,
      },
      area
    );
  } else {
    legV = approxValue(leg);
    hypV = approxValue(hyp);
    areaV = approxValue(area);
    perimV = approxValue(perimeter);
    altV = approxValue(altitude);
  }

  const givenLabel: Record<Triangle454590Mode, string> = {
    leg: 'leg',
    hypotenuse: 'hypotenuse',
    area: 'area',
    perimeter: 'perimeter',
    altitude: 'altitude to the hypotenuse',
  };
  const derive: Record<Triangle454590Mode, string> = {
    leg: `Leg L = ${formatNumber(value)} (given). Both legs are equal.`,
    hypotenuse: `Leg L = hypotenuse ÷ √2 = ${formatNumber(value)} ÷ √2 = ${legV.exact} ≈ ${formatNumber(leg)}.`,
    area: `Area = L²/2, so L = √(2 × area) = √(2 × ${formatNumber(value)}) = ${legV.exact} ≈ ${formatNumber(leg)}.`,
    perimeter: `Perimeter = L(2 + √2), so L = ${formatNumber(value)} ÷ (2 + √2) = ${legV.exact} ≈ ${formatNumber(leg)}.`,
    altitude: `Altitude = L/√2, so L = altitude × √2 = ${formatNumber(value)} × √2 = ${legV.exact} ≈ ${formatNumber(leg)}.`,
  };

  const steps = [
    `Given ${givenLabel[mode]} = ${formatNumber(value)}. Every 45-45-90 triangle has sides in the ratio 1 : 1 : √2.`,
    derive[mode],
    `Hypotenuse = L√2 = ${hypV.exact} ≈ ${formatNumber(hyp)}.`,
    `Area = L²/2 = ${areaV.exact} ≈ ${formatNumber(area)}. Perimeter = ${perimV.exact} ≈ ${formatNumber(perimeter)}. Altitude to hypotenuse = ${altV.exact} ≈ ${formatNumber(altitude)}.`,
    `Check with Pythagoras: ${legV.exact}² + ${legV.exact}² = ${formatNumber(2 * leg * leg)} = ${hypV.exact}². ✓`,
  ];

  return {
    leg: legV,
    hypotenuse: hypV,
    area: areaV,
    perimeter: perimV,
    altitude: altV,
    angles: [45, 45, 90],
    steps,
  };
}

// ---------------------------------------------------------- hypotenuse page

export type HypotenuseInput =
  | { kind: 'legs'; a: number; b: number }
  | { kind: 'legAngle'; leg: number; angleDeg: number; position: 'adjacent' | 'opposite' }
  | { kind: 'legArea'; leg: number; area: number };

export interface HypotenuseSolution {
  legA: ExactValue;
  legB: ExactValue;
  hypotenuse: ExactValue;
  area: ExactValue;
  perimeter: ExactValue;
  altitude: ExactValue;
  /** Angle opposite leg A, degrees. */
  angleA: number;
  /** Angle opposite leg B, degrees. */
  angleB: number;
  steps: string[];
}

export function solveHypotenuse(input: HypotenuseInput): HypotenuseSolution {
  let a: number, b: number;
  let aExact: ExactValue, bExact: ExactValue;
  const introSteps: string[] = [];

  if (input.kind === 'legs') {
    validatePositive(input.a, 'Leg a');
    validatePositive(input.b, 'Leg b');
    a = input.a;
    b = input.b;
    const fa = toFrac(a);
    const fb = toFrac(b);
    aExact = fa ? { exact: formatFrac(fa), decimal: a } : approxValue(a);
    bExact = fb ? { exact: formatFrac(fb), decimal: b } : approxValue(b);
    introSteps.push(`Given legs a = ${formatNumber(a)} and b = ${formatNumber(b)}.`);
  } else if (input.kind === 'legArea') {
    validatePositive(input.leg, 'Known leg');
    validatePositive(input.area, 'Area');
    a = input.leg;
    b = (2 * input.area) / a;
    const fa = toFrac(a);
    const fArea = toFrac(input.area);
    aExact = fa ? { exact: formatFrac(fa), decimal: a } : approxValue(a);
    bExact =
      fa && fArea
        ? { exact: formatFrac(frac(2 * fArea[0] * fa[1], fArea[1] * fa[0])), decimal: b }
        : approxValue(b);
    introSteps.push(
      `Given leg a = ${formatNumber(a)} and area = ${formatNumber(input.area)}.`,
      `Other leg b = 2 × area ÷ a = 2 × ${formatNumber(input.area)} ÷ ${formatNumber(a)} = ${bExact.exact} ≈ ${formatNumber(b)}.`
    );
  } else {
    validatePositive(input.leg, 'Known leg');
    if (!Number.isFinite(input.angleDeg) || input.angleDeg <= 0 || input.angleDeg >= 90) {
      throw new Error('Acute angle must be between 0 and 90 degrees (exclusive).');
    }
    a = input.leg;
    const theta = (input.angleDeg * Math.PI) / 180;
    b = input.position === 'adjacent' ? a * Math.tan(theta) : a / Math.tan(theta);
    const fa = toFrac(a);
    aExact = fa ? { exact: formatFrac(fa), decimal: a } : approxValue(a);
    // Exact other-leg forms only for the special angles.
    const specialB: Record<string, QuadForm | null> =
      fa && [30, 45, 60].includes(input.angleDeg)
        ? input.position === 'adjacent'
          ? {
              '30': { a: [0, 1], b: fDivInt(fa, 3), rad: 3 },
              '45': { a: fa, b: [0, 1], rad: 2 },
              '60': { a: [0, 1], b: fa, rad: 3 },
            }
          : {
              '30': { a: [0, 1], b: fa, rad: 3 },
              '45': { a: fa, b: [0, 1], rad: 2 },
              '60': { a: [0, 1], b: fDivInt(fa, 3), rad: 3 },
            }
        : {};
    const qb = specialB[String(input.angleDeg)];
    bExact = qb ? quadValue(qb, b) : approxValue(b);
    introSteps.push(
      `Given leg a = ${formatNumber(a)} and the ${input.position} acute angle = ${formatNumber(input.angleDeg)}°.`,
      input.position === 'adjacent'
        ? `Other leg b = a × tan(${formatNumber(input.angleDeg)}°) = ${formatNumber(a)} × ${formatNumber(Math.tan(theta))} = ${bExact.exact} ≈ ${formatNumber(b)}.`
        : `Other leg b = a ÷ tan(${formatNumber(input.angleDeg)}°) = ${formatNumber(a)} ÷ ${formatNumber(Math.tan(theta))} = ${bExact.exact} ≈ ${formatNumber(b)}.`
    );
  }

  const c = Math.sqrt(a * a + b * b);
  const area = (a * b) / 2;
  const perimeter = a + b + c;
  const altitude = (a * b) / c;
  const angleA = (Math.atan2(a, b) * 180) / Math.PI;
  const angleB = 90 - angleA;

  // Exact hypotenuse/area/perimeter/altitude when both legs are rational or
  // a rational multiple of √2/√3 (special-angle mode).
  let hypV: ExactValue = approxValue(c);
  let areaV: ExactValue = approxValue(area);
  let perimV: ExactValue = approxValue(perimeter);
  let altV: ExactValue = approxValue(altitude);

  const fa = toFrac(a);
  const fb = toFrac(b);
  if (fa && fb) {
    const cSquared = fAdd(fMul(fa, fa), fMul(fb, fb));
    hypV = { exact: sqrtFracExact(cSquared), decimal: c };
    areaV = { exact: formatFrac(fDivInt(fMul(fa, fb), 2)), decimal: area };
    altV = {
      exact: sqrtFracExact(frac(fMul(fa, fa)[0] * fMul(fb, fb)[0] * cSquared[1], fMul(fa, fa)[1] * fMul(fb, fb)[1] * cSquared[0])),
      decimal: altitude,
    };
    const legSum = fAdd(fa, fb);
    perimV =
      hypV.exact === formatFrac(toFrac(c) ?? [0, 1]) && toFrac(c)
        ? { exact: formatFrac(fAdd(legSum, toFrac(c) as Frac)), decimal: perimeter }
        : { exact: `${formatFrac(legSum)} + ${hypV.exact}`, decimal: perimeter };
  } else if (input.kind === 'legAngle' && fa && [30, 45, 60].includes(input.angleDeg)) {
    // c is a rational multiple of √2/√3 or rational; area/perimeter follow
    // the a + b√r algebra, altitude² is rational.
    const rad: 2 | 3 = input.angleDeg === 45 ? 2 : 3;
    const cQuad: QuadForm =
      input.angleDeg === 45
        ? { a: [0, 1], b: fa, rad }
        : (input.position === 'adjacent') === (input.angleDeg === 60)
          ? { a: fScale(fa, 2), b: [0, 1], rad }
          : { a: [0, 1], b: fDivInt(fScale(fa, 2), 3), rad };
    hypV = quadValue(cQuad, c);
    const bQuad: QuadForm =
      input.angleDeg === 45
        ? { a: fa, b: [0, 1], rad }
        : (input.position === 'adjacent') === (input.angleDeg === 60)
          ? { a: [0, 1], b: fa, rad }
          : { a: [0, 1], b: fDivInt(fa, 3), rad };
    areaV = quadValue(
      { a: fDivInt(fMul(fa, bQuad.a), 2), b: fDivInt(fMul(fa, bQuad.b), 2), rad },
      area
    );
    perimV = quadValue(
      {
        a: fAdd(fAdd(fa, bQuad.a), cQuad.a),
        b: fAdd(bQuad.b, cQuad.b),
        rad,
      },
      perimeter
    );
    const altSquared = toFrac(altitude * altitude);
    if (altSquared) altV = { exact: sqrtFracExact(altSquared), decimal: altitude };
  }

  const steps = [
    ...introSteps,
    `Hypotenuse c = √(a² + b²) = √(${formatNumber(a)}² + ${formatNumber(b)}²) = √(${formatNumber(a * a)} + ${formatNumber(b * b)}) = √${formatNumber(a * a + b * b)} = ${hypV.exact} ≈ ${formatNumber(c)}.`,
    `Angles: opposite leg a ≈ ${formatNumber(angleA)}°, opposite leg b ≈ ${formatNumber(angleB)}° (they sum to 90°).`,
    `Area = (a × b) ÷ 2 = ${areaV.exact} ≈ ${formatNumber(area)}. Perimeter = ${perimV.exact} ≈ ${formatNumber(perimeter)}. Altitude to hypotenuse = (a × b) ÷ c = ${altV.exact} ≈ ${formatNumber(altitude)}.`,
  ];

  return {
    legA: aExact,
    legB: bExact,
    hypotenuse: hypV,
    area: areaV,
    perimeter: perimV,
    altitude: altV,
    angleA,
    angleB,
    steps,
  };
}

/** Format a length in feet as feet + inches to the nearest 1/16". */
export function formatFeetInches(feet: number): string {
  validatePositive(feet, 'Length in feet');
  const totalSixteenths = Math.round(feet * 12 * 16);
  const wholeFeet = Math.floor(totalSixteenths / (12 * 16));
  const remSixteenths = totalSixteenths - wholeFeet * 12 * 16;
  const wholeInches = Math.floor(remSixteenths / 16);
  const fracSixteenths = remSixteenths % 16;
  let inchPart = `${wholeInches}`;
  if (fracSixteenths > 0) {
    const g = gcd(fracSixteenths, 16);
    inchPart += ` ${fracSixteenths / g}/${16 / g}`;
  }
  return `${wholeFeet} ft ${inchPart} in`;
}
