import { formatNumber, simplifyRadical } from './pythagorasMath';

export interface DiagonalValue {
  sumOfSquares: number;
  decimal: number;
  exact: string;
  radical: string;
  latex: string;
  coefficient: number;
  radicand: number;
  isExactInteger: boolean;
}

export interface SpaceDiagonalStep {
  stage: 1 | 2;
  title: string;
  formula: string;
  substitution: string;
  calculation: string;
  result: string;
  latex: string;
}

export interface SpaceDiagonalSolution {
  length: number;
  width: number;
  height: number;
  baseDiagonal: DiagonalValue;
  spaceDiagonal: DiagonalValue;
  surfaceArea: number;
  volume: number;
  steps: SpaceDiagonalStep[];
  katexSteps: string[];
}

function normalizeValue(raw: number): number {
  if (Number.isInteger(raw)) return raw;
  const snapped = Number(raw.toPrecision(12));
  return Number.isInteger(snapped) ? snapped : snapped;
}

function validateDimension(val: number, label: string): void {
  if (!Number.isFinite(val) || val <= 0) {
    throw new Error(`${label} must be a finite positive number.`);
  }
}

function buildDiagonalValue(sumOfSquares: number): DiagonalValue {
  const normalizedSq = normalizeValue(sumOfSquares);
  const decimal = Math.sqrt(normalizedSq);
  const rad = simplifyRadical(normalizedSq);

  return {
    sumOfSquares: normalizedSq,
    decimal,
    exact: rad.formatted,
    radical: rad.formatted,
    latex: rad.latex,
    coefficient: rad.integerPart,
    radicand: rad.radicandPart,
    isExactInteger: rad.isExactInteger,
  };
}

/**
 * Dual-stage 3D Pythagorean Space Diagonal Calculator:
 * - Stage 1 (XY base face): d_base = √(length² + width²)
 * - Stage 2 (3D vertical plane): d_space = √(d_base² + height²) = √(length² + width² + height²)
 * Also computes cuboid surface area and volume, plus KaTeX derivation strings.
 */
export function calculateSpaceDiagonal(
  length: number,
  width: number,
  height: number
): SpaceDiagonalSolution {
  validateDimension(length, 'Length (x)');
  validateDimension(width, 'Width (y)');
  validateDimension(height, 'Height (z)');

  const lSq = normalizeValue(length * length);
  const wSq = normalizeValue(width * width);
  const hSq = normalizeValue(height * height);

  const baseSumSq = normalizeValue(lSq + wSq);
  const totalSumSq = normalizeValue(baseSumSq + hSq);

  const baseDiagonal = buildDiagonalValue(baseSumSq);
  const spaceDiagonal = buildDiagonalValue(totalSumSq);

  const surfaceArea = normalizeValue(
    2 * (length * width + width * height + length * height)
  );
  const volume = normalizeValue(length * width * height);

  const lStr = formatNumber(length, 4);
  const wStr = formatNumber(width, 4);
  const hStr = formatNumber(height, 4);

  const steps: SpaceDiagonalStep[] = [
    {
      stage: 1,
      title: 'Stage 1: Solve the 2D Base Face Diagonal (XY Plane)',
      formula: 'd_base = √(l² + w²)',
      substitution: `d_base = √(${lStr}² + ${wStr}²)`,
      calculation: `d_base = √(${formatNumber(lSq, 4)} + ${formatNumber(wSq, 4)}) = √${formatNumber(baseSumSq, 4)}`,
      result: baseDiagonal.isExactInteger
        ? `d_base = ${baseDiagonal.exact}`
        : `d_base = ${baseDiagonal.exact} (≈ ${formatNumber(baseDiagonal.decimal, 4)})`,
      latex: `d_{\\text{base}} = \\sqrt{${lStr}^2 + ${wStr}^2} = \\sqrt{${formatNumber(baseSumSq, 4)}} = ${baseDiagonal.latex}`,
    },
    {
      stage: 2,
      title: 'Stage 2: Solve the 3D Internal Space Diagonal (Vertical Right Triangle)',
      formula: 'd_space = √(d_base² + h²) = √(l² + w² + h²)',
      substitution: `d_space = √((√${formatNumber(baseSumSq, 4)})² + ${hStr}²) = √(${formatNumber(baseSumSq, 4)} + ${formatNumber(hSq, 4)})`,
      calculation: `d_space = √${formatNumber(totalSumSq, 4)}`,
      result: spaceDiagonal.isExactInteger
        ? `d_space = ${spaceDiagonal.exact}`
        : `d_space = ${spaceDiagonal.exact} (≈ ${formatNumber(spaceDiagonal.decimal, 4)})`,
      latex: `d_{\\text{space}} = \\sqrt{d_{\\text{base}}^2 + ${hStr}^2} = \\sqrt{${formatNumber(baseSumSq, 4)} + ${formatNumber(hSq, 4)}} = \\sqrt{${formatNumber(totalSumSq, 4)}} = ${spaceDiagonal.latex}`,
    },
  ];

  const katexSteps = steps.map((s) => s.latex);

  return {
    length,
    width,
    height,
    baseDiagonal,
    spaceDiagonal,
    surfaceArea,
    volume,
    steps,
    katexSteps,
  };
}

