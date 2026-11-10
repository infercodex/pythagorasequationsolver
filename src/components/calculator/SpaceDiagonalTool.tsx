import React, { startTransition, useMemo, useState } from 'react';
import {
  calculateSpaceDiagonal,
  type SpaceDiagonalSolution,
} from '../../utils/spaceDiagonal';
import { formatNumber } from '../../utils/pythagorasMath';
import {
  preventInvalidNumberKeys,
  validatePositiveInput,
} from '../../utils/inputValidation';
import { t } from '../../utils/i18n';
import { ErrorGuideCallout } from './ErrorGuideCallout';
import { AlertCircle, Box, Check, Copy, RotateCcw, Sparkles } from 'lucide-react';

interface SpaceDiagonalToolProps {
  locale?: string;
}

export const SpaceDiagonalTool: React.FC<SpaceDiagonalToolProps> = ({
  locale = 'en',
}) => {
  const [lengthInput, setLengthInput] = useState<string>('3');
  const [widthInput, setWidthInput] = useState<string>('4');
  const [heightInput, setHeightInput] = useState<string>('12');
  const [calcLength, setCalcLength] = useState<string>('3');
  const [calcWidth, setCalcWidth] = useState<string>('4');
  const [calcHeight, setCalcHeight] = useState<string>('12');
  const [copiedType, setCopiedType] = useState<'latex' | 'steps' | null>(null);

  const lengthCheck = useMemo(
    () => validatePositiveInput(lengthInput, t(locale, 'wave.space3d.length_label')),
    [lengthInput, locale]
  );
  const widthCheck = useMemo(
    () => validatePositiveInput(widthInput, t(locale, 'wave.space3d.width_label')),
    [widthInput, locale]
  );
  const heightCheck = useMemo(
    () => validatePositiveInput(heightInput, t(locale, 'wave.space3d.height_label')),
    [heightInput, locale]
  );

  const dLengthCheck = useMemo(
    () => validatePositiveInput(calcLength, t(locale, 'wave.space3d.length_label')),
    [calcLength, locale]
  );
  const dWidthCheck = useMemo(
    () => validatePositiveInput(calcWidth, t(locale, 'wave.space3d.width_label')),
    [calcWidth, locale]
  );
  const dHeightCheck = useMemo(
    () => validatePositiveInput(calcHeight, t(locale, 'wave.space3d.height_label')),
    [calcHeight, locale]
  );

  const firstError =
    lengthCheck.error || widthCheck.error || heightCheck.error;

  const solution = useMemo<SpaceDiagonalSolution | null>(() => {
    if (
      dLengthCheck.value === null ||
      dWidthCheck.value === null ||
      dHeightCheck.value === null
    ) {
      return null;
    }
    return calculateSpaceDiagonal(
      dLengthCheck.value,
      dWidthCheck.value,
      dHeightCheck.value
    );
  }, [dLengthCheck.value, dWidthCheck.value, dHeightCheck.value]);

  const applyPreset = (l: number, w: number, h: number) => {
    const sl = String(l);
    const sw = String(w);
    const sh = String(h);
    setLengthInput(sl);
    setWidthInput(sw);
    setHeightInput(sh);
    startTransition(() => {
      setCalcLength(sl);
      setCalcWidth(sw);
      setCalcHeight(sh);
    });
  };

  const liveAnnouncement = solution
    ? `Result updated: 3D space diagonal is ${solution.spaceDiagonal.exact.replace(/√/g, 'radical ')}, approximately ${formatNumber(solution.spaceDiagonal.decimal, 4)}. Base diagonal is ${solution.baseDiagonal.exact.replace(/√/g, 'radical ')}.`
    : firstError || 'Enter positive cuboid dimensions.';

  const handleCopy = (kind: 'latex' | 'steps') => {
    if (!solution || typeof navigator === 'undefined') return;
    const text =
      kind === 'latex'
        ? solution.katexSteps.join('\n')
        : solution.steps
            .map((s) => `${s.title}\n  ${s.formula}\n  ${s.substitution}\n  ${s.result}`)
            .join('\n\n');
    navigator.clipboard.writeText(text);
    setCopiedType(kind);
    setTimeout(() => setCopiedType(null), 2000);
  };

  // Interactive Isometric 3D Cuboid Projection
  const boxGeom = useMemo(() => {
    const l = solution?.length ?? 3;
    const w = solution?.width ?? 4;
    const h = solution?.height ?? 12;

    // Clamp visual dynamic range so extreme ratios remain clean & legible
    const maxDim = Math.max(l, w, h, 1);
    const minVisible = maxDim * 0.25;
    const vl = Math.max(l, minVisible);
    const vw = Math.max(w, minVisible);
    const vh = Math.max(h, minVisible);

    // Oblique 3D projection: x -> right, y -> up-right depth, z -> straight up
    const rawProject = (x: number, y: number, z: number) => ({
      px: x + y * 0.58,
      py: -z - y * 0.42,
    });

    const corners3D = [
      rawProject(0, 0, 0),   // 0: front-bottom-left (origin)
      rawProject(vl, 0, 0),  // 1: front-bottom-right
      rawProject(vl, vw, 0), // 2: back-bottom-right
      rawProject(0, vw, 0),  // 3: back-bottom-left
      rawProject(0, 0, vh),  // 4: front-top-left
      rawProject(vl, 0, vh), // 5: front-top-right
      rawProject(vl, vw, vh),// 6: back-top-right
      rawProject(0, vw, vh), // 7: back-top-left
    ];

    const xs = corners3D.map((c) => c.px);
    const ys = corners3D.map((c) => c.py);
    const minX = Math.min(...xs);
    const maxX = Math.max(...xs);
    const minY = Math.min(...ys);
    const maxY = Math.max(...ys);

    const svgW = 420;
    const svgH = 300;
    const padX = 52;
    const padY = 42;
    const scale = Math.min(
      (svgW - padX * 2) / (maxX - minX || 1),
      (svgH - padY * 2) / (maxY - minY || 1)
    );

    const cxOffset = padX + ((svgW - padX * 2) - (maxX - minX) * scale) / 2;
    const cyOffset = padY + ((svgH - padY * 2) - (maxY - minY) * scale) / 2;

    const pts = corners3D.map((c) => ({
      x: cxOffset + (c.px - minX) * scale,
      y: cyOffset + (c.py - minY) * scale,
    }));

    return { svgW, svgH, pts };
  }, [solution]);

  return (
    <section
      id="calculator"
      aria-labelledby="space3d-tool-heading"
      className="calc-container space-y-8"
    >
      <div role="status" aria-live="polite" aria-atomic="true" className="sr-only">
        {liveAnnouncement}
      </div>

      <div className="p-6 md:p-8 rounded-3xl glass-panel shadow-xl space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-zinc-200/80 dark:border-zinc-800/80">
          <div>
            <h2
              id="space3d-tool-heading"
              className="text-lg font-extrabold text-zinc-900 dark:text-white flex items-center gap-2"
            >
              <Box className="w-5 h-5 text-indigo-500" />
              <span>{t(locale, 'wave.space3d.h1')}</span>
            </h2>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5 font-mono">
              d_base = √(x² + y²) · d_space = √(x² + y² + z²)
            </p>
          </div>

          <button
            type="button"
            onClick={() => applyPreset(3, 4, 12)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-xs font-semibold text-zinc-700 dark:text-zinc-300 transition-colors cursor-pointer self-start sm:self-auto"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>
        </div>

        <div className="calc-cq-split-even">
          {/* Inputs & Results */}
          <div className="space-y-5">
            <span id="cuboid-dims-help" className="sr-only">Enter strictly positive cuboid side dimensions.</span>
            <div className="calc-cq-inputs-3">
              <div>
                <label
                  htmlFor="cuboid-length"
                  className="block text-xs font-bold text-zinc-800 dark:text-zinc-200 mb-1.5"
                >
                  {t(locale, 'wave.space3d.length_label')}
                </label>
                <input
                  id="cuboid-length"
                  type="number"
                  min="0.0001"
                  step="any"
                  inputMode="decimal"
                  value={lengthInput}
                  onKeyDown={preventInvalidNumberKeys}
                  onChange={(e) => {
                    if (e.target.value.includes('-')) return;
                    const v = e.target.value;
                    setLengthInput(v);
                    startTransition(() => setCalcLength(v));
                  }}
                  aria-invalid={lengthCheck.error !== null}
                  aria-describedby={firstError ? 'cuboid-error-alert' : 'cuboid-dims-help'}
                  className={`w-full px-3.5 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-800 border font-mono text-sm text-zinc-900 dark:text-zinc-100 focus:ring-2 ${
                    lengthCheck.error
                      ? 'border-red-500 focus:ring-red-500/40'
                      : 'border-zinc-200 dark:border-zinc-700 focus:ring-indigo-500/50'
                  }`}
                />
              </div>

              <div>
                <label
                  htmlFor="cuboid-width"
                  className="block text-xs font-bold text-zinc-800 dark:text-zinc-200 mb-1.5"
                >
                  {t(locale, 'wave.space3d.width_label')}
                </label>
                <input
                  id="cuboid-width"
                  type="number"
                  min="0.0001"
                  step="any"
                  inputMode="decimal"
                  value={widthInput}
                  onKeyDown={preventInvalidNumberKeys}
                  onChange={(e) => {
                    if (e.target.value.includes('-')) return;
                    const v = e.target.value;
                    setWidthInput(v);
                    startTransition(() => setCalcWidth(v));
                  }}
                  aria-invalid={widthCheck.error !== null}
                  aria-describedby={firstError ? 'cuboid-error-alert' : 'cuboid-dims-help'}
                  className={`w-full px-3.5 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-800 border font-mono text-sm text-zinc-900 dark:text-zinc-100 focus:ring-2 ${
                    widthCheck.error
                      ? 'border-red-500 focus:ring-red-500/40'
                      : 'border-zinc-200 dark:border-zinc-700 focus:ring-indigo-500/50'
                  }`}
                />
              </div>

              <div>
                <label
                  htmlFor="cuboid-height"
                  className="block text-xs font-bold text-zinc-800 dark:text-zinc-200 mb-1.5"
                >
                  {t(locale, 'wave.space3d.height_label')}
                </label>
                <input
                  id="cuboid-height"
                  type="number"
                  min="0.0001"
                  step="any"
                  inputMode="decimal"
                  value={heightInput}
                  onKeyDown={preventInvalidNumberKeys}
                  onChange={(e) => {
                    if (e.target.value.includes('-')) return;
                    const v = e.target.value;
                    setHeightInput(v);
                    startTransition(() => setCalcHeight(v));
                  }}
                  aria-invalid={heightCheck.error !== null}
                  aria-describedby={firstError ? 'cuboid-error-alert' : 'cuboid-dims-help'}
                  className={`w-full px-3.5 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-800 border font-mono text-sm text-zinc-900 dark:text-zinc-100 focus:ring-2 ${
                    heightCheck.error
                      ? 'border-red-500 focus:ring-red-500/40'
                      : 'border-zinc-200 dark:border-zinc-700 focus:ring-indigo-500/50'
                  }`}
                />
              </div>
            </div>

            {firstError && (
              <div className="space-y-2">
                <p
                  id="cuboid-error-alert"
                  role="alert"
                  className="text-xs text-red-600 dark:text-red-400 flex items-center gap-1.5 font-medium"
                >
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{firstError}</span>
                </p>
                <ErrorGuideCallout locale={locale} />
              </div>
            )}

            {/* Presets */}
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => applyPreset(3, 4, 12)}
                className="btn-gradient-hover px-3 py-1.5 rounded-xl bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-xs font-mono font-semibold cursor-pointer"
              >
                3 × 4 × 12 → 13
              </button>
              <button
                type="button"
                onClick={() => applyPreset(1, 2, 2)}
                className="btn-gradient-hover px-3 py-1.5 rounded-xl bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-xs font-mono font-semibold cursor-pointer"
              >
                1 × 2 × 2 → 3
              </button>
              <button
                type="button"
                onClick={() => applyPreset(2, 4, 6)}
                className="btn-gradient-hover px-3 py-1.5 rounded-xl bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-xs font-mono font-semibold cursor-pointer"
              >
                2 × 4 × 6 → 2√14
              </button>
            </div>

            {/* Dual-Stage & Cuboid Metrics */}
            {solution && (
              <div className="grid grid-cols-2 gap-3">
                <div className="p-4 rounded-2xl bg-indigo-50/80 dark:bg-indigo-950/40 border border-indigo-200/80 dark:border-indigo-800/60">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                    {t(locale, 'wave.space3d.stage2_label')}
                  </div>
                  <div className="text-2xl font-black font-mono text-zinc-900 dark:text-white mt-1">
                    {solution.spaceDiagonal.exact}
                  </div>
                  <div className="text-[11px] font-mono text-zinc-500 dark:text-zinc-400 mt-0.5">
                    ≈ {formatNumber(solution.spaceDiagonal.decimal, 6)}
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-emerald-50/80 dark:bg-emerald-950/40 border border-emerald-200/80 dark:border-emerald-800/60">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                    {t(locale, 'wave.space3d.stage1_label')}
                  </div>
                  <div className="text-2xl font-black font-mono text-zinc-900 dark:text-white mt-1">
                    {solution.baseDiagonal.exact}
                  </div>
                  <div className="text-[11px] font-mono text-zinc-500 dark:text-zinc-400 mt-0.5">
                    ≈ {formatNumber(solution.baseDiagonal.decimal, 6)}
                  </div>
                </div>

                <div className="p-3.5 rounded-2xl bg-zinc-50 dark:bg-zinc-900/70 border border-zinc-200/80 dark:border-zinc-800">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                    {t(locale, 'wave.space3d.volume')}
                  </div>
                  <div className="text-base font-bold font-mono text-zinc-900 dark:text-white mt-0.5">
                    {formatNumber(solution.volume, 4)} units³
                  </div>
                </div>

                <div className="p-3.5 rounded-2xl bg-zinc-50 dark:bg-zinc-900/70 border border-zinc-200/80 dark:border-zinc-800">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                    {t(locale, 'wave.space3d.surface_area')}
                  </div>
                  <div className="text-base font-bold font-mono text-zinc-900 dark:text-white mt-0.5">
                    {formatNumber(solution.surfaceArea, 4)} units²
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* 3D Isometric Prism SVG (Aspect-Ratio Locked + CSS Containment) */}
          <div className="svg-stage-contain p-4 rounded-2xl bg-zinc-50/90 dark:bg-zinc-950/70 border border-zinc-200/80 dark:border-zinc-800/80 flex flex-col items-center justify-center">
            <svg
              viewBox={`0 0 ${boxGeom.svgW} ${boxGeom.svgH}`}
              className="w-full h-auto max-w-[460px]"
              role="img"
              aria-label="3D rectangular prism showing floor base diagonal and internal space diagonal"
            >
              {/* Transparent Top & Front Faces */}
              <polygon
                points={`${boxGeom.pts[4].x},${boxGeom.pts[4].y} ${boxGeom.pts[5].x},${boxGeom.pts[5].y} ${boxGeom.pts[6].x},${boxGeom.pts[6].y} ${boxGeom.pts[7].x},${boxGeom.pts[7].y}`}
                className="fill-indigo-500/8"
              />
              <polygon
                points={`${boxGeom.pts[0].x},${boxGeom.pts[0].y} ${boxGeom.pts[1].x},${boxGeom.pts[1].y} ${boxGeom.pts[5].x},${boxGeom.pts[5].y} ${boxGeom.pts[4].x},${boxGeom.pts[4].y}`}
                className="fill-sky-500/8"
              />

              {/* Highlighted Internal Vertical Right Triangle: O(0) -> B(2) -> TopCorner(6) */}
              <polygon
                points={`${boxGeom.pts[0].x},${boxGeom.pts[0].y} ${boxGeom.pts[2].x},${boxGeom.pts[2].y} ${boxGeom.pts[6].x},${boxGeom.pts[6].y}`}
                className="fill-indigo-500/15"
              />

              {/* Hidden Back Wireframe Edges (Dashed) */}
              {[
                [0, 3],
                [3, 2],
                [3, 7],
              ].map(([a, b]) => (
                <line
                  key={`hid-${a}-${b}`}
                  x1={boxGeom.pts[a].x}
                  y1={boxGeom.pts[a].y}
                  x2={boxGeom.pts[b].x}
                  y2={boxGeom.pts[b].y}
                  className="stroke-zinc-400/70 dark:stroke-zinc-600/70"
                  strokeWidth={1.5}
                  strokeDasharray="4 4"
                />
              ))}

              {/* Visible Prism Wireframe Edges */}
              {[
                [0, 1],
                [1, 2],
                [4, 5],
                [5, 6],
                [6, 7],
                [7, 4],
                [0, 4],
                [1, 5],
                [2, 6],
              ].map(([a, b]) => (
                <line
                  key={`vis-${a}-${b}`}
                  x1={boxGeom.pts[a].x}
                  y1={boxGeom.pts[a].y}
                  x2={boxGeom.pts[b].x}
                  y2={boxGeom.pts[b].y}
                  className="stroke-zinc-500 dark:stroke-zinc-400"
                  strokeWidth={1.75}
                />
              ))}

              {/* Stage 1 Base XY Diagonal: pts[0] -> pts[2] */}
              <line
                x1={boxGeom.pts[0].x}
                y1={boxGeom.pts[0].y}
                x2={boxGeom.pts[2].x}
                y2={boxGeom.pts[2].y}
                className="stroke-emerald-500"
                strokeWidth={2.75}
                strokeDasharray="6 3"
              />

              {/* Highlighted Height Edge z: pts[2] -> pts[6] */}
              <line
                x1={boxGeom.pts[2].x}
                y1={boxGeom.pts[2].y}
                x2={boxGeom.pts[6].x}
                y2={boxGeom.pts[6].y}
                className="stroke-amber-500"
                strokeWidth={2.5}
              />

              {/* Stage 2 Internal 3D Space Diagonal: pts[0] -> pts[6] */}
              <line
                x1={boxGeom.pts[0].x}
                y1={boxGeom.pts[0].y}
                x2={boxGeom.pts[6].x}
                y2={boxGeom.pts[6].y}
                className="stroke-indigo-600 dark:stroke-indigo-400"
                strokeWidth={3.5}
                strokeLinecap="round"
              />

              {/* Corner Vertices */}
              <circle
                cx={boxGeom.pts[0].x}
                cy={boxGeom.pts[0].y}
                r={5}
                className="fill-indigo-600 stroke-white dark:stroke-zinc-900"
                strokeWidth={2}
              />
              <circle
                cx={boxGeom.pts[2].x}
                cy={boxGeom.pts[2].y}
                r={4.5}
                className="fill-emerald-600 stroke-white dark:stroke-zinc-900"
                strokeWidth={2}
              />
              <circle
                cx={boxGeom.pts[6].x}
                cy={boxGeom.pts[6].y}
                r={5}
                className="fill-indigo-600 stroke-white dark:stroke-zinc-900"
                strokeWidth={2}
              />

              {/* Dimension & Diagonal Labels */}
              {solution && (
                <>
                  <text
                    x={(boxGeom.pts[0].x + boxGeom.pts[1].x) / 2}
                    y={boxGeom.pts[0].y + 16}
                    textAnchor="middle"
                    className="fill-zinc-700 dark:fill-zinc-300 text-[11px] font-mono font-bold"
                  >
                    x = {solution.length}
                  </text>
                  <text
                    x={(boxGeom.pts[1].x + boxGeom.pts[2].x) / 2 + 12}
                    y={(boxGeom.pts[1].y + boxGeom.pts[2].y) / 2 + 10}
                    textAnchor="start"
                    className="fill-zinc-700 dark:fill-zinc-300 text-[11px] font-mono font-bold"
                  >
                    y = {solution.width}
                  </text>
                  <text
                    x={boxGeom.pts[2].x + 10}
                    y={(boxGeom.pts[2].y + boxGeom.pts[6].y) / 2}
                    textAnchor="start"
                    className="fill-amber-600 dark:fill-amber-400 text-[11px] font-mono font-bold"
                  >
                    z = {solution.height}
                  </text>
                  <text
                    x={(boxGeom.pts[0].x + boxGeom.pts[2].x) / 2}
                    y={(boxGeom.pts[0].y + boxGeom.pts[2].y) / 2 + 14}
                    textAnchor="middle"
                    className="fill-emerald-600 dark:fill-emerald-400 text-[11px] font-mono font-bold"
                  >
                    d_base = {solution.baseDiagonal.exact}
                  </text>
                  <text
                    x={(boxGeom.pts[0].x + boxGeom.pts[6].x) / 2 - 10}
                    y={(boxGeom.pts[0].y + boxGeom.pts[6].y) / 2 - 10}
                    textAnchor="end"
                    className="fill-indigo-600 dark:fill-indigo-400 text-[12px] font-mono font-black"
                  >
                    d_space = {solution.spaceDiagonal.exact}
                  </text>
                </>
              )}
            </svg>
          </div>
        </div>

        {/* Dual-Stage KaTeX Derivation Card */}
        {solution && (
          <div className="derivation-contain pt-5 border-t border-zinc-200/80 dark:border-zinc-800/80 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="text-sm font-extrabold text-zinc-900 dark:text-white flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-indigo-500" />
                <span>{t(locale, 'wave.space3d.steps_heading')}</span>
              </h3>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleCopy('steps')}
                  className="px-3 py-1.5 rounded-xl bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-xs font-semibold text-zinc-700 dark:text-zinc-200 inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                >
                  {copiedType === 'steps' ? (
                    <Check className="w-3.5 h-3.5 text-emerald-500" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                  <span>{copiedType === 'steps' ? 'Copied' : 'Copy Steps'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleCopy('latex')}
                  className="px-3 py-1.5 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 hover:bg-indigo-100 dark:hover:bg-indigo-900/60 text-xs font-semibold text-indigo-700 dark:text-indigo-300 inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                >
                  {copiedType === 'latex' ? (
                    <Check className="w-3.5 h-3.5 text-emerald-500" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                  <span>{copiedType === 'latex' ? 'Copied' : 'Copy LaTeX'}</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {solution.steps.map((step) => (
                <div
                  key={step.stage}
                  className="p-5 rounded-2xl bg-zinc-50/90 dark:bg-zinc-900/70 border border-zinc-200/80 dark:border-zinc-800 space-y-2"
                >
                  <span
                    className={`inline-block text-[11px] font-bold uppercase tracking-wider px-2 py-0.5 rounded ${
                      step.stage === 1
                        ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300'
                        : 'bg-indigo-100 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300'
                    }`}
                  >
                    {step.title}
                  </span>
                  <div className="font-mono text-xs text-zinc-600 dark:text-zinc-300">
                    {step.substitution}
                  </div>
                  <div className="font-mono text-xs font-bold text-zinc-900 dark:text-white">
                    {step.result}
                  </div>
                  <div className="p-2.5 rounded-xl bg-white dark:bg-zinc-950/80 border border-zinc-200/60 dark:border-zinc-800 font-mono text-[11px] text-zinc-500 dark:text-zinc-400 overflow-x-auto">
                    {step.latex}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};

