import { formatNumber, simplifyRadical } from './pythagorasMath';

export type ScreenUnit = 'in' | 'cm';

export interface AspectPreset {
  id: string;
  label: string;
  tag: string;
  ratioW: number;
  ratioH: number;
}

export const SCREEN_ASPECT_PRESETS: AspectPreset[] = [
  { id: '16:9', label: '16:9', tag: 'HD / 4K UHD', ratioW: 16, ratioH: 9 },
  { id: '21:9', label: '21:9', tag: 'Ultrawide', ratioW: 21, ratioH: 9 },
  { id: '32:9', label: '32:9', tag: 'Super Ultrawide', ratioW: 32, ratioH: 9 },
  { id: '16:10', label: '16:10', tag: 'Widescreen Pro', ratioW: 16, ratioH: 10 },
  { id: '4:3', label: '4:3', tag: 'Classic / iPad', ratioW: 4, ratioH: 3 },
];

export interface ScreenDerivationStep {
  number: number;
  title: string;
  formula: string;
  result: string;
  latex: string;
}

export interface ScreenDimensionsResult {
  diagonal: number;
  ratioW: number;
  ratioH: number;
  unit: ScreenUnit;
  ratioSquaresSum: number;
  normalizationFactor: number;
  normRadical: string;
  scaleFactor: number;
  width: number;
  height: number;
  area: number;
  perimeter: number;
  aspectRatioValue: number;
  steps: ScreenDerivationStep[];
  katexSteps: string[];
}

function validatePositiveFinite(val: number, label: string): void {
  if (!Number.isFinite(val) || val <= 0) {
    throw new Error(`${label} must be a finite positive number.`);
  }
}

/**
 * TV & Screen Aspect Ratio Engine.
 * Normalizes ratioW:ratioH via norm = √(ratioW² + ratioH²), then computes:
 * w = (ratioW * diagonal) / norm, h = (ratioH * diagonal) / norm, and screen area = w * h.
 */
export function calculateScreenDimensions(
  diagonal: number,
  ratioW: number,
  ratioH: number,
  unit: ScreenUnit = 'in'
): ScreenDimensionsResult {
  validatePositiveFinite(diagonal, 'Screen diagonal');
  validatePositiveFinite(ratioW, 'Aspect ratio width');
  validatePositiveFinite(ratioH, 'Aspect ratio height');

  const ratioSquaresSum = Number((ratioW * ratioW + ratioH * ratioH).toPrecision(12));
  const normalizationFactor = Math.sqrt(ratioSquaresSum);
  const normRad = simplifyRadical(ratioSquaresSum);
  const scaleFactor = diagonal / normalizationFactor;

  const width = (ratioW * diagonal) / normalizationFactor;
  const height = (ratioH * diagonal) / normalizationFactor;
  const area = width * height;
  const perimeter = 2 * (width + height);

  const dStr = formatNumber(diagonal, 2);
  const wStr = formatNumber(width, 2);
  const hStr = formatNumber(height, 2);
  const areaStr = formatNumber(area, 2);
  const normStr = formatNumber(normalizationFactor, 4);

  const steps: ScreenDerivationStep[] = [
    {
      number: 1,
      title: '1. Compute Aspect Ratio Diagonal Norm',
      formula: 'norm = √(ratioW² + ratioH²)',
      result: `norm = √(${ratioW}² + ${ratioH}²) = ${normRad.formatted} ≈ ${normStr}`,
      latex: `\\text{norm} = \\sqrt{${ratioW}^2 + ${ratioH}^2} = \\sqrt{${ratioSquaresSum}} \\approx ${normStr}`,
    },
    {
      number: 2,
      title: '2. Solve Width from Pythagorean Scale Factor',
      formula: 'w = (ratioW × diagonal) / norm',
      result: `w = (${ratioW} × ${dStr}) / ${normStr} ≈ ${wStr} ${unit}`,
      latex: `w = \\frac{${ratioW} \\times ${dStr}}{${normRad.latex}} \\approx ${wStr}\\text{ ${unit}}`,
    },
    {
      number: 3,
      title: '3. Solve Height & Verify Area',
      formula: 'h = (ratioH × diagonal) / norm,  Area = w × h',
      result: `h ≈ ${hStr} ${unit},  Area ≈ ${areaStr} ${unit}²`,
      latex: `h = \\frac{${ratioH} \\times ${dStr}}{${normRad.latex}} \\approx ${hStr}\\text{ ${unit}}, \\quad A \\approx ${areaStr}\\text{ ${unit}}^2`,
    },
  ];

  return {
    diagonal,
    ratioW,
    ratioH,
    unit,
    ratioSquaresSum,
    normalizationFactor,
    normRadical: normRad.formatted,
    scaleFactor,
    width,
    height,
    area,
    perimeter,
    aspectRatioValue: ratioW / ratioH,
    steps,
    katexSteps: steps.map((s) => s.latex),
  };
}

