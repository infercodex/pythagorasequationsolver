/**
 * Pure Mathematical Engine for Pythagorean Theorem and Geometric Calculations
 * pythagorasequationsolver.com
 */

export interface RadicalResult {
  integerPart: number;
  radicandPart: number;
  isExactInteger: boolean;
  formatted: string;
  latex: string;
}

export interface TriangleSolveResult {
  a: number;
  b: number;
  c: number;
  alphaDeg: number;
  alphaRad: number;
  betaDeg: number;
  betaRad: number;
  gammaDeg: number;
  gammaRad: number;
  area: number;
  perimeter: number;
  semiPerimeter: number;
  altitudeC: number;
  inradius: number;
  circumradius: number;
  medianC: number;
  isIsosceles: boolean;
  exactRadicalC?: RadicalResult;
  exactRadicalA?: RadicalResult;
  exactRadicalB?: RadicalResult;
  steps: CalculationStep[];
  unit: string;
}

export interface CalculationStep {
  title: string;
  formula: string;
  substitution: string;
  calculation: string;
  result: string;
  note?: string;
}

export interface PythagoreanTriple {
  a: number;
  b: number;
  c: number;
  isPrimitive: boolean;
  multiplier: number;
  baseTriple?: [number, number, number];
  perimeter: number;
  area: number;
}

export interface Distance3DResult {
  x: number;
  y: number;
  z: number;
  baseDiagonalXY: number;
  spaceDiagonal: number;
  exactRadicalSpace?: RadicalResult;
  steps: CalculationStep[];
  unit: string;
}

export interface CoordinateDistanceResult {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  dx: number;
  dy: number;
  distance: number;
  midpoint: { x: number; y: number };
  slope: number | null;
  exactRadical?: RadicalResult;
  steps: CalculationStep[];
}

export interface TriangleClassification {
  type: 'right' | 'acute' | 'obtuse' | 'invalid';
  angleType: string;
  sumSquares: number;
  cSquared: number;
  difference: number;
  message: string;
}

/**
 * Greatest Common Divisor
 */
export function gcd(a: number, b: number): number {
  a = Math.abs(Math.round(a));
  b = Math.abs(Math.round(b));
  while (b) {
    const t = b;
    b = a % b;
    a = t;
  }
  return a;
}

export function gcd3(a: number, b: number, c: number): number {
  return gcd(gcd(a, b), c);
}

/**
 * Simplify square root of an integer N: \sqrt{N} = k * \sqrt{m}
 */
export function simplifyRadical(n: number): RadicalResult {
  const eps = 1e-7;
  const rounded = Math.round(n);
  
  // If not near an integer or negative, return fallback
  if (Math.abs(n - rounded) > eps || rounded < 0) {
    const val = Math.sqrt(Math.max(0, n));
    return {
      integerPart: 1,
      radicandPart: n,
      isExactInteger: false,
      formatted: `√(${n}) ≈ ${val.toFixed(4)}`,
      latex: `\\sqrt{${n}} \\approx ${val.toFixed(4)}`
    };
  }

  if (rounded === 0) {
    return { integerPart: 0, radicandPart: 0, isExactInteger: true, formatted: '0', latex: '0' };
  }

  let integerMultiplier = 1;
  let remainingRadicand = rounded;

  for (let i = 2; i * i <= remainingRadicand; i++) {
    const square = i * i;
    while (remainingRadicand % square === 0) {
      integerMultiplier *= i;
      remainingRadicand = Math.floor(remainingRadicand / square);
    }
  }

  if (remainingRadicand === 1) {
    return {
      integerPart: integerMultiplier,
      radicandPart: 1,
      isExactInteger: true,
      formatted: `${integerMultiplier}`,
      latex: `${integerMultiplier}`
    };
  }

  if (integerMultiplier === 1) {
    return {
      integerPart: 1,
      radicandPart: remainingRadicand,
      isExactInteger: false,
      formatted: `√${remainingRadicand}`,
      latex: `\\sqrt{${remainingRadicand}}`
    };
  }

  return {
    integerPart: integerMultiplier,
    radicandPart: remainingRadicand,
    isExactInteger: false,
    formatted: `${integerMultiplier}√${remainingRadicand}`,
    latex: `${integerMultiplier}\\sqrt{${remainingRadicand}}`
  };
}

/**
 * Round to specified decimal places cleanly without floating point artifacts
 */
export function roundTo(val: number, precision: number = 4): number {
  if (!isFinite(val)) return 0;
  const factor = Math.pow(10, precision);
  return Math.round((val + Number.EPSILON) * factor) / factor;
}

export function formatNumber(val: number, precision: number = 4): string {
  if (!isFinite(val)) return '0';
  const rounded = roundTo(val, precision);
  return rounded.toLocaleString('en-US', {
    maximumFractionDigits: precision,
    minimumFractionDigits: 0
  });
}

/**
 * Master Right Triangle Solver:
 * Accepts any 2 defined values and solves all parameters
 */
export function solveRightTriangle(inputs: {
  a?: number;
  b?: number;
  c?: number;
  alphaDeg?: number;
  betaDeg?: number;
  area?: number;
  unit?: string;
  precision?: number;
}): TriangleSolveResult {
  const precision = inputs.precision ?? 4;
  const unit = inputs.unit || '';
  const uSuffix = unit ? ` ${unit}` : '';
  const uSq = unit ? ` ${unit}²` : '';

  let a = inputs.a && inputs.a > 0 ? inputs.a : undefined;
  let b = inputs.b && inputs.b > 0 ? inputs.b : undefined;
  let c = inputs.c && inputs.c > 0 ? inputs.c : undefined;
  let alpha = inputs.alphaDeg && inputs.alphaDeg > 0 && inputs.alphaDeg < 90 ? inputs.alphaDeg : undefined;
  let beta = inputs.betaDeg && inputs.betaDeg > 0 && inputs.betaDeg < 90 ? inputs.betaDeg : undefined;
  let area = inputs.area && inputs.area > 0 ? inputs.area : undefined;

  const steps: CalculationStep[] = [];

  // Convert angles if one is provided
  if (alpha !== undefined && beta === undefined) {
    beta = 90 - alpha;
  } else if (beta !== undefined && alpha === undefined) {
    alpha = 90 - beta;
  }

  // 1. Solve when a and b are known (Find hypotenuse c)
  if (a !== undefined && b !== undefined) {
    const a2 = a * a;
    const b2 = b * b;
    const sum = a2 + b2;
    c = Math.sqrt(sum);

    const rad = simplifyRadical(sum);

    steps.push({
      title: '1. Identify the Pythagorean Theorem Formula',
      formula: 'c² = a² + b²  ⇒  c = √(a² + b²)',
      substitution: `c = √(${formatNumber(a, precision)}² + ${formatNumber(b, precision)}²)`,
      calculation: `c = √(${formatNumber(a2, precision)} + ${formatNumber(b2, precision)}) = √(${formatNumber(sum, precision)})`,
      result: `c = ${rad.formatted}${rad.isExactInteger ? '' : ` ≈ ${formatNumber(c, precision)}`}${uSuffix}`,
      note: 'The hypotenuse c is the longest side, directly opposite the 90° right angle.'
    });
  } 
  // 2. Solve when hypotenuse c and leg a are known (Find leg b)
  else if (c !== undefined && a !== undefined) {
    if (c <= a) {
      throw new Error(`Hypotenuse (c = ${c}) must be strictly greater than leg (a = ${a}).`);
    }
    const c2 = c * c;
    const a2 = a * a;
    const diff = c2 - a2;
    b = Math.sqrt(diff);

    const rad = simplifyRadical(diff);

    steps.push({
      title: '1. Rearrange Theorem to Solve for Leg b',
      formula: 'b² = c² - a²  ⇒  b = √(c² - a²)',
      substitution: `b = √(${formatNumber(c, precision)}² - ${formatNumber(a, precision)}²)`,
      calculation: `b = √(${formatNumber(c2, precision)} - ${formatNumber(a2, precision)}) = √(${formatNumber(diff, precision)})`,
      result: `b = ${rad.formatted}${rad.isExactInteger ? '' : ` ≈ ${formatNumber(b, precision)}`}${uSuffix}`,
      note: 'Subtracting the square of leg a from hypotenuse square gives leg b squared.'
    });
  } 
  // 3. Solve when hypotenuse c and leg b are known (Find leg a)
  else if (c !== undefined && b !== undefined) {
    if (c <= b) {
      throw new Error(`Hypotenuse (c = ${c}) must be strictly greater than leg (b = ${b}).`);
    }
    const c2 = c * c;
    const b2 = b * b;
    const diff = c2 - b2;
    a = Math.sqrt(diff);

    const rad = simplifyRadical(diff);

    steps.push({
      title: '1. Rearrange Theorem to Solve for Leg a',
      formula: 'a² = c² - b²  ⇒  a = √(c² - b²)',
      substitution: `a = √(${formatNumber(c, precision)}² - ${formatNumber(b, precision)}²)`,
      calculation: `a = √(${formatNumber(c2, precision)} - ${formatNumber(b2, precision)}) = √(${formatNumber(diff, precision)})`,
      result: `a = ${rad.formatted}${rad.isExactInteger ? '' : ` ≈ ${formatNumber(a, precision)}`}${uSuffix}`,
      note: 'Subtracting the square of leg b from hypotenuse square gives leg a squared.'
    });
  }
  // 4. Solve when side a and angle alpha are known
  else if (a !== undefined && alpha !== undefined) {
    const alphaRad = (alpha * Math.PI) / 180;
    c = a / Math.sin(alphaRad);
    b = Math.sqrt(c * c - a * a);

    steps.push({
      title: '1. Use Trigonometric Sine for Hypotenuse c',
      formula: 'sin(α) = a / c  ⇒  c = a / sin(α)',
      substitution: `c = ${formatNumber(a, precision)} / sin(${formatNumber(alpha, precision)}°)`,
      calculation: `c = ${formatNumber(a, precision)} / ${formatNumber(Math.sin(alphaRad), 6)}`,
      result: `c ≈ ${formatNumber(c, precision)}${uSuffix}`
    });
    steps.push({
      title: '2. Solve Leg b Using Pythagorean Theorem',
      formula: 'b = √(c² - a²)',
      substitution: `b = √(${formatNumber(c, precision)}² - ${formatNumber(a, precision)}²)`,
      calculation: `b = √(${formatNumber(c * c, precision)} - ${formatNumber(a * a, precision)})`,
      result: `b ≈ ${formatNumber(b, precision)}${uSuffix}`
    });
  }
  // 5. Solve when side b and angle alpha are known
  else if (b !== undefined && alpha !== undefined) {
    const alphaRad = (alpha * Math.PI) / 180;
    a = b * Math.tan(alphaRad);
    c = Math.sqrt(a * a + b * b);

    steps.push({
      title: '1. Use Trigonometric Tangent for Leg a',
      formula: 'tan(α) = a / b  ⇒  a = b · tan(α)',
      substitution: `a = ${formatNumber(b, precision)} · tan(${formatNumber(alpha, precision)}°)`,
      calculation: `a = ${formatNumber(b, precision)} · ${formatNumber(Math.tan(alphaRad), 6)}`,
      result: `a ≈ ${formatNumber(a, precision)}${uSuffix}`
    });
    steps.push({
      title: '2. Solve Hypotenuse c',
      formula: 'c = √(a² + b²)',
      substitution: `c = √(${formatNumber(a, precision)}² + ${formatNumber(b, precision)}²)`,
      calculation: `c = √(${formatNumber(a * a + b * b, precision)})`,
      result: `c ≈ ${formatNumber(c, precision)}${uSuffix}`
    });
  }
  // 6. Solve when hypotenuse c and angle alpha are known
  else if (c !== undefined && alpha !== undefined) {
    const alphaRad = (alpha * Math.PI) / 180;
    a = c * Math.sin(alphaRad);
    b = c * Math.cos(alphaRad);

    steps.push({
      title: '1. Use Sine & Cosine to Find Both Legs',
      formula: 'a = c · sin(α),  b = c · cos(α)',
      substitution: `a = ${formatNumber(c, precision)} · sin(${alpha}°), b = ${formatNumber(c, precision)} · cos(${alpha}°)`,
      calculation: `a = ${formatNumber(a, precision)}, b = ${formatNumber(b, precision)}`,
      result: `a ≈ ${formatNumber(a, precision)}${uSuffix}, b ≈ ${formatNumber(b, precision)}${uSuffix}`
    });
  }
  // 7. Solve when side a and area are known
  else if (a !== undefined && area !== undefined) {
    b = (2 * area) / a;
    c = Math.sqrt(a * a + b * b);

    steps.push({
      title: '1. Rearrange Area Formula for Leg b',
      formula: 'Area = (a · b) / 2  ⇒  b = (2 · Area) / a',
      substitution: `b = (2 · ${formatNumber(area, precision)}) / ${formatNumber(a, precision)}`,
      calculation: `b = ${formatNumber(2 * area, precision)} / ${formatNumber(a, precision)}`,
      result: `b ≈ ${formatNumber(b, precision)}${uSuffix}`
    });
    steps.push({
      title: '2. Solve Hypotenuse c',
      formula: 'c = √(a² + b²)',
      substitution: `c = √(${formatNumber(a, precision)}² + ${formatNumber(b, precision)}²)`,
      calculation: `c = √(${formatNumber(a * a + b * b, precision)})`,
      result: `c ≈ ${formatNumber(c, precision)}${uSuffix}`
    });
  } else {
    throw new Error('Please provide at least two valid dimensions (e.g. legs a and b, or a leg and hypotenuse c).');
  }

  // Ensure positive values
  if (!a || !b || !c || a <= 0 || b <= 0 || c <= 0) {
    throw new Error('Calculated dimensions must be positive real numbers.');
  }

  // Calculate angles
  const alphaRad = Math.asin(a / c);
  const betaRad = Math.asin(b / c);
  const alphaDeg = (alphaRad * 180) / Math.PI;
  const betaDeg = (betaRad * 180) / Math.PI;

  // Derived metrics
  const calculatedArea = 0.5 * a * b;
  const perimeter = a + b + c;
  const semiPerimeter = perimeter / 2;
  const altitudeC = (a * b) / c;
  const inradius = (a + b - c) / 2;
  const circumradius = c / 2;
  const medianC = c / 2;
  const isIsosceles = Math.abs(a - b) < 1e-6;

  // Add steps for angles and area
  steps.push({
    title: 'Calculate Acute Angles α and β',
    formula: 'α = arcsin(a / c),  β = 90° - α',
    substitution: `α = arcsin(${formatNumber(a, precision)} / ${formatNumber(c, precision)})`,
    calculation: `α = arcsin(${formatNumber(a / c, 4)})`,
    result: `α ≈ ${formatNumber(alphaDeg, 2)}°, β ≈ ${formatNumber(betaDeg, 2)}°`
  });

  steps.push({
    title: 'Calculate Area & Perimeter',
    formula: 'Area = ½ · a · b,  Perimeter = a + b + c',
    substitution: `Area = ½ · ${formatNumber(a, precision)} · ${formatNumber(b, precision)}, P = ${formatNumber(a, precision)} + ${formatNumber(b, precision)} + ${formatNumber(c, precision)}`,
    calculation: `Area = ${formatNumber(calculatedArea, precision)}${uSq}`,
    result: `Perimeter = ${formatNumber(perimeter, precision)}${uSuffix}, Area = ${formatNumber(calculatedArea, precision)}${uSq}`
  });

  return {
    a,
    b,
    c,
    alphaDeg,
    alphaRad,
    betaDeg,
    betaRad,
    gammaDeg: 90,
    gammaRad: Math.PI / 2,
    area: calculatedArea,
    perimeter,
    semiPerimeter,
    altitudeC,
    inradius,
    circumradius,
    medianC,
    isIsosceles,
    exactRadicalC: simplifyRadical(c * c),
    exactRadicalA: simplifyRadical(a * a),
    exactRadicalB: simplifyRadical(b * b),
    steps,
    unit
  };
}

/**
 * Check if (a, b, c) forms a Pythagorean Triple
 */
export function checkPythagoreanTriple(a: number, b: number, c: number): PythagoreanTriple | null {
  const sorted = [Math.round(a), Math.round(b), Math.round(c)].sort((x, y) => x - y);
  const [s1, s2, hyp] = sorted;

  if (s1 <= 0 || s2 <= 0 || hyp <= 0) return null;

  const sumSquares = s1 * s1 + s2 * s2;
  const hypSquare = hyp * hyp;

  if (sumSquares !== hypSquare) {
    return null;
  }

  const g = gcd3(s1, s2, hyp);
  const isPrimitive = g === 1;
  const baseTriple: [number, number, number] = [s1 / g, s2 / g, hyp / g];

  return {
    a: s1,
    b: s2,
    c: hyp,
    isPrimitive,
    multiplier: g,
    baseTriple: isPrimitive ? undefined : baseTriple,
    perimeter: s1 + s2 + hyp,
    area: 0.5 * s1 * s2
  };
}

/**
 * Generate Primitive Pythagorean Triples using Euclid's Formula
 * a = m² - n², b = 2mn, c = m² + n²
 * where m > n > 0, gcd(m,n) = 1, and (m - n) is odd
 */
export function generatePrimitiveTriples(limitCount: number = 30): PythagoreanTriple[] {
  const triples: PythagoreanTriple[] = [];
  let m = 2;

  while (triples.length < limitCount && m < 150) {
    for (let n = 1; n < m; n++) {
      // Must have gcd(m, n) == 1 and one odd, one even (so (m-n)%2 == 1)
      if ((m - n) % 2 === 1 && gcd(m, n) === 1) {
        const a = m * m - n * n;
        const b = 2 * m * n;
        const c = m * m + n * n;
        const [side1, side2] = a < b ? [a, b] : [b, a];

        triples.push({
          a: side1,
          b: side2,
          c,
          isPrimitive: true,
          multiplier: 1,
          perimeter: side1 + side2 + c,
          area: 0.5 * side1 * side2
        });

        if (triples.length >= limitCount) break;
      }
    }
    m++;
  }

  return triples.sort((x, y) => x.c - y.c);
}

/**
 * 3D Pythagorean Theorem (Space Diagonal)
 * d = √(x² + y² + z²)
 */
export function solve3DPythagoras(x: number, y: number, z: number, unit: string = '', precision: number = 4): Distance3DResult {
  if (x < 0 || y < 0 || z < 0) {
    throw new Error('All dimensions in 3D space must be non-negative.');
  }

  const uSuffix = unit ? ` ${unit}` : '';
  const x2 = x * x;
  const y2 = y * y;
  const z2 = z * z;
  const baseDiagSq = x2 + y2;
  const baseDiagonalXY = Math.sqrt(baseDiagSq);
  const totalSq = baseDiagSq + z2;
  const spaceDiagonal = Math.sqrt(totalSq);

  const exactRadicalSpace = simplifyRadical(totalSq);

  const steps: CalculationStep[] = [
    {
      title: '1. Calculate Base 2D Diagonal on XY Plane',
      formula: 'd_base = √(x² + y²)',
      substitution: `d_base = √(${formatNumber(x, precision)}² + ${formatNumber(y, precision)}²)`,
      calculation: `d_base = √(${formatNumber(x2, precision)} + ${formatNumber(y2, precision)}) = √(${formatNumber(baseDiagSq, precision)})`,
      result: `d_base ≈ ${formatNumber(baseDiagonalXY, precision)}${uSuffix}`,
      note: 'This gives the diagonal across the floor or base face of the rectangular box.'
    },
    {
      title: '2. Apply Pythagorean Theorem in 3D Space',
      formula: 'D = √(d_base² + z²) = √(x² + y² + z²)',
      substitution: `D = √(${formatNumber(baseDiagSq, precision)} + ${formatNumber(z, precision)}²)`,
      calculation: `D = √(${formatNumber(baseDiagSq, precision)} + ${formatNumber(z2, precision)}) = √(${formatNumber(totalSq, precision)})`,
      result: `D = ${exactRadicalSpace.formatted}${exactRadicalSpace.isExactInteger ? '' : ` ≈ ${formatNumber(spaceDiagonal, precision)}`}${uSuffix}`,
      note: 'The 3D space diagonal connects two furthest opposite corners of the rectangular prism.'
    }
  ];

  return {
    x,
    y,
    z,
    baseDiagonalXY,
    spaceDiagonal,
    exactRadicalSpace,
    steps,
    unit
  };
}

/**
 * 2D Coordinate Distance Solver
 * d = √((x2 - x1)² + (y2 - y1)²)
 */
export function solveCoordinateDistance(x1: number, y1: number, x2: number, y2: number, precision: number = 4): CoordinateDistanceResult {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const dx2 = dx * dx;
  const dy2 = dy * dy;
  const sumSq = dx2 + dy2;
  const distance = Math.sqrt(sumSq);
  const midpoint = { x: (x1 + x2) / 2, y: (y1 + y2) / 2 };
  const slope = dx !== 0 ? dy / dx : null;

  const exactRadical = simplifyRadical(sumSq);

  const steps: CalculationStep[] = [
    {
      title: '1. Find Coordinate Differences (Horizontal and Vertical Legs)',
      formula: 'Δx = x₂ - x₁,  Δy = y₂ - y₁',
      substitution: `Δx = ${x2} - (${x1}) = ${dx},  Δy = ${y2} - (${y1}) = ${dy}`,
      calculation: `(Δx)² = (${dx})² = ${dx2},  (Δy)² = (${dy})² = ${dy2}`,
      result: `Horizontal leg = |${dx}|, Vertical leg = |${dy}|`
    },
    {
      title: '2. Apply Distance Formula (Derived from Pythagorean Theorem)',
      formula: 'd = √((Δx)² + (Δy)²)',
      substitution: `d = √(${dx2} + ${dy2})`,
      calculation: `d = √(${sumSq})`,
      result: `d = ${exactRadical.formatted}${exactRadical.isExactInteger ? '' : ` ≈ ${formatNumber(distance, precision)}`}`
    }
  ];

  return {
    x1,
    y1,
    x2,
    y2,
    dx,
    dy,
    distance,
    midpoint,
    slope,
    exactRadical,
    steps
  };
}

/**
 * Converse of Pythagorean Theorem Tester
 * Given 3 sides a, b, c, determines whether it is Right, Acute, or Obtuse
 */
export function testConversePythagoras(a: number, b: number, c: number): TriangleClassification {
  if (a <= 0 || b <= 0 || c <= 0) {
    return {
      type: 'invalid',
      angleType: 'Invalid Sides',
      sumSquares: 0,
      cSquared: 0,
      difference: 0,
      message: 'All triangle side lengths must be positive numbers.'
    };
  }

  const sides = [a, b, c].sort((x, y) => x - y);
  const [s1, s2, longest] = sides;

  // Triangle inequality check
  if (s1 + s2 <= longest) {
    return {
      type: 'invalid',
      angleType: 'Cannot Form Triangle',
      sumSquares: s1 * s1 + s2 * s2,
      cSquared: longest * longest,
      difference: 0,
      message: `Violates Triangle Inequality Theorem: side ${s1} + side ${s2} = ${s1 + s2}, which is not greater than longest side ${longest}.`
    };
  }

  const sumSquares = s1 * s1 + s2 * s2;
  const cSquared = longest * longest;
  const difference = sumSquares - cSquared;
  const eps = 1e-7;

  if (Math.abs(difference) < eps) {
    return {
      type: 'right',
      angleType: 'Right-Angled Triangle (90°)',
      sumSquares,
      cSquared,
      difference: 0,
      message: `a² + b² (${sumSquares}) is exactly equal to c² (${cSquared}). By the Converse of Pythagorean Theorem, the triangle contains an exact 90° right angle.`
    };
  } else if (sumSquares > cSquared) {
    return {
      type: 'acute',
      angleType: 'Acute Triangle (< 90°)',
      sumSquares,
      cSquared,
      difference,
      message: `a² + b² (${sumSquares}) is greater than c² (${cSquared}). All three internal angles are strictly less than 90°.`
    };
  } else {
    return {
      type: 'obtuse',
      angleType: 'Obtuse Triangle (> 90°)',
      sumSquares,
      cSquared,
      difference,
      message: `a² + b² (${sumSquares}) is less than c² (${cSquared}). One angle is strictly greater than 90°.`
    };
  }
}

