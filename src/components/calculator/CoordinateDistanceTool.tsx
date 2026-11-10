import React, { startTransition, useMemo, useState } from 'react';
import {
  calculateCoordinateDistance,
  type CoordinateDistanceSolution,
} from '../../utils/coordinateMath';
import { formatNumber } from '../../utils/pythagorasMath';
import { validateFiniteInput } from '../../utils/inputValidation';
import { t } from '../../utils/i18n';
import { AlertCircle, Check, Compass, Copy, LocateFixed, RotateCcw } from 'lucide-react';

interface CoordinateDistanceToolProps {
  locale?: string;
}

export const CoordinateDistanceTool: React.FC<CoordinateDistanceToolProps> = ({
  locale = 'en',
}) => {
  const [x1Input, setX1Input] = useState<string>('1');
  const [y1Input, setY1Input] = useState<string>('2');
  const [x2Input, setX2Input] = useState<string>('5');
  const [y2Input, setY2Input] = useState<string>('8');
  const [calcX1, setCalcX1] = useState<string>('1');
  const [calcY1, setCalcY1] = useState<string>('2');
  const [calcX2, setCalcX2] = useState<string>('5');
  const [calcY2, setCalcY2] = useState<string>('8');
  const [copiedType, setCopiedType] = useState<'latex' | 'steps' | null>(null);

  const x1Check = useMemo(() => validateFiniteInput(x1Input, 'x₁'), [x1Input]);
  const y1Check = useMemo(() => validateFiniteInput(y1Input, 'y₁'), [y1Input]);
  const x2Check = useMemo(() => validateFiniteInput(x2Input, 'x₂'), [x2Input]);
  const y2Check = useMemo(() => validateFiniteInput(y2Input, 'y₂'), [y2Input]);

  const dx1Check = useMemo(() => validateFiniteInput(calcX1, 'x₁'), [calcX1]);
  const dy1Check = useMemo(() => validateFiniteInput(calcY1, 'y₁'), [calcY1]);
  const dx2Check = useMemo(() => validateFiniteInput(calcX2, 'x₂'), [calcX2]);
  const dy2Check = useMemo(() => validateFiniteInput(calcY2, 'y₂'), [calcY2]);

  const firstError =
    x1Check.error || y1Check.error || x2Check.error || y2Check.error;

  const solution = useMemo<CoordinateDistanceSolution | null>(() => {
    if (
      dx1Check.value === null ||
      dy1Check.value === null ||
      dx2Check.value === null ||
      dy2Check.value === null
    ) {
      return null;
    }
    return calculateCoordinateDistance(
      { x: dx1Check.value, y: dy1Check.value },
      { x: dx2Check.value, y: dy2Check.value }
    );
  }, [dx1Check.value, dy1Check.value, dx2Check.value, dy2Check.value]);

  const applyPreset = (x1: number, y1: number, x2: number, y2: number) => {
    const sx1 = String(x1);
    const sy1 = String(y1);
    const sx2 = String(x2);
    const sy2 = String(y2);
    setX1Input(sx1);
    setY1Input(sy1);
    setX2Input(sx2);
    setY2Input(sy2);
    startTransition(() => {
      setCalcX1(sx1);
      setCalcY1(sy1);
      setCalcX2(sx2);
      setCalcY2(sy2);
    });
  };

  const liveAnnouncement = solution
    ? `Result updated: Distance is ${solution.exact.replace(/√/g, 'radical ')}, approximately ${formatNumber(solution.decimal, 4)}, midpoint is (${formatNumber(solution.midpoint.x, 4)}, ${formatNumber(solution.midpoint.y, 4)}).`
    : firstError || 'Enter finite coordinate numbers.';

  const handleCopy = (kind: 'latex' | 'steps') => {
    if (!solution || typeof navigator === 'undefined') return;
    const text =
      kind === 'latex'
        ? solution.katexSteps.join('\n')
        : solution.steps
            .map((s) => `${s.title}\n  ${s.substitution}\n  ${s.result}`)
            .join('\n\n');
    navigator.clipboard.writeText(text);
    setCopiedType(kind);
    setTimeout(() => setCopiedType(null), 2000);
  };

  // Interactive SVG Cartesian Grid Geometry
  const gridGeom = useMemo(() => {
    const p1 = solution?.p1 ?? { x: 0, y: 0 };
    const p2 = solution?.p2 ?? { x: 3, y: 4 };
    const mid = solution?.midpoint ?? { x: 1.5, y: 2 };

    const rawMinX = Math.min(0, p1.x, p2.x);
    const rawMaxX = Math.max(0, p1.x, p2.x);
    const rawMinY = Math.min(0, p1.y, p2.y);
    const rawMaxY = Math.max(0, p1.y, p2.y);

    const spanX = Math.max(4, rawMaxX - rawMinX);
    const spanY = Math.max(4, rawMaxY - rawMinY);
    const padX = Math.max(1.5, spanX * 0.22);
    const padY = Math.max(1.5, spanY * 0.22);

    const minX = rawMinX - padX;
    const maxX = rawMaxX + padX;
    const minY = rawMinY - padY;
    const maxY = rawMaxY + padY;

    const svgW = 420;
    const svgH = 310;
    const margin = 30;
    const drawW = svgW - margin * 2;
    const drawH = svgH - margin * 2;

    // Uniform scale so right triangle proportions look true to Cartesian geometry
    const worldW = maxX - minX;
    const worldH = maxY - minY;
    const pxPerUnit = Math.min(drawW / worldW, drawH / worldH);

    const usedW = worldW * pxPerUnit;
    const usedH = worldH * pxPerUnit;
    const offsetX = margin + (drawW - usedW) / 2;
    const offsetY = margin + (drawH - usedH) / 2;

    const toSvgX = (x: number) => offsetX + (x - minX) * pxPerUnit;
    const toSvgY = (y: number) => offsetY + (maxY - y) * pxPerUnit;

    const tickStepRaw = Math.max(worldW, worldH) / 8;
    const niceSteps = [0.5, 1, 2, 5, 10, 20, 50, 100];
    const tickStep =
      niceSteps.find((s) => s >= tickStepRaw) ?? Math.ceil(tickStepRaw);

    const xTicks: number[] = [];
    for (
      let x = Math.ceil(minX / tickStep) * tickStep;
      x <= maxX;
      x = Number((x + tickStep).toPrecision(10))
    ) {
      xTicks.push(x);
    }
    const yTicks: number[] = [];
    for (
      let y = Math.ceil(minY / tickStep) * tickStep;
      y <= maxY;
      y = Number((y + tickStep).toPrecision(10))
    ) {
      yTicks.push(y);
    }

    const p1Px = { x: toSvgX(p1.x), y: toSvgY(p1.y) };
    const p2Px = { x: toSvgX(p2.x), y: toSvgY(p2.y) };
    const cornerPx = { x: toSvgX(p2.x), y: toSvgY(p1.y) };
    const midPx = { x: toSvgX(mid.x), y: toSvgY(mid.y) };
    const originPx = { x: toSvgX(0), y: toSvgY(0) };

    return {
      svgW,
      svgH,
      xTicks,
      yTicks,
      toSvgX,
      toSvgY,
      p1Px,
      p2Px,
      cornerPx,
      midPx,
      originPx,
    };
  }, [solution]);

  return (
    <section
      id="calculator"
      aria-labelledby="coordinate-tool-heading"
      className="calc-container space-y-8"
    >
      <div role="status" aria-live="polite" aria-atomic="true" className="sr-only">
        {liveAnnouncement}
      </div>

      <div className="p-6 md:p-8 rounded-3xl glass-panel shadow-xl space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-zinc-200/80 dark:border-zinc-800/80">
          <div>
            <h2
              id="coordinate-tool-heading"
              className="text-lg font-extrabold text-zinc-900 dark:text-white flex items-center gap-2"
            >
              <LocateFixed className="w-5 h-5 text-indigo-500" />
              <span>{t(locale, 'wave.coord.h1')}</span>
            </h2>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5 font-mono">
              d = √((x₂ - x₁)² + (y₂ - y₁)²) · M = ((x₁ + x₂)/2, (y₁ + y₂)/2)
            </p>
          </div>

          <button
            type="button"
            onClick={() => applyPreset(1, 2, 5, 8)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-xs font-semibold text-zinc-700 dark:text-zinc-300 transition-colors cursor-pointer self-start sm:self-auto"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>
        </div>

        <div className="calc-cq-split-even">
          {/* Inputs & Presets */}
          <div className="space-y-5">
            <div className="calc-cq-inputs-2">
              {/* Point 1 */}
              <div className="p-4 rounded-2xl bg-zinc-50/90 dark:bg-zinc-900/60 border border-zinc-200/80 dark:border-zinc-800 space-y-3">
                <div className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                  {t(locale, 'wave.coord.p1_label')}
                </div>
                <span id="coord-help" className="sr-only">Enter finite coordinate numbers including negatives or decimals.</span>
                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label
                      htmlFor="coord-x1"
                      className="block text-[11px] font-semibold text-zinc-600 dark:text-zinc-400 mb-1"
                    >
                      x₁
                    </label>
                    <input
                      id="coord-x1"
                      type="number"
                      step="any"
                      value={x1Input}
                      aria-invalid={x1Check.error !== null}
                      aria-describedby={firstError ? 'coord-error-msg' : 'coord-help'}
                      onChange={(e) => {
                        const v = e.target.value;
                        setX1Input(v);
                        startTransition(() => setCalcX1(v));
                      }}
                      className="w-full px-3 py-2.5 rounded-xl bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 font-mono text-sm text-zinc-900 dark:text-zinc-100 focus:ring-2 focus:ring-indigo-500/50"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="coord-y1"
                      className="block text-[11px] font-semibold text-zinc-600 dark:text-zinc-400 mb-1"
                    >
                      y₁
                    </label>
                    <input
                      id="coord-y1"
                      type="number"
                      step="any"
                      value={y1Input}
                      aria-invalid={y1Check.error !== null}
                      aria-describedby={firstError ? 'coord-error-msg' : 'coord-help'}
                      onChange={(e) => {
                        const v = e.target.value;
                        setY1Input(v);
                        startTransition(() => setCalcY1(v));
                      }}
                      className="w-full px-3 py-2.5 rounded-xl bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 font-mono text-sm text-zinc-900 dark:text-zinc-100 focus:ring-2 focus:ring-indigo-500/50"
                    />
                  </div>
                </div>
              </div>

              {/* Point 2 */}
              <div className="p-4 rounded-2xl bg-zinc-50/90 dark:bg-zinc-900/60 border border-zinc-200/80 dark:border-zinc-800 space-y-3">
                <div className="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                  {t(locale, 'wave.coord.p2_label')}
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label
                      htmlFor="coord-x2"
                      className="block text-[11px] font-semibold text-zinc-600 dark:text-zinc-400 mb-1"
                    >
                      x₂
                    </label>
                    <input
                      id="coord-x2"
                      type="number"
                      step="any"
                      value={x2Input}
                      aria-invalid={x2Check.error !== null}
                      aria-describedby={firstError ? 'coord-error-msg' : 'coord-help'}
                      onChange={(e) => {
                        const v = e.target.value;
                        setX2Input(v);
                        startTransition(() => setCalcX2(v));
                      }}
                      className="w-full px-3 py-2.5 rounded-xl bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 font-mono text-sm text-zinc-900 dark:text-zinc-100 focus:ring-2 focus:ring-emerald-500/50"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="coord-y2"
                      className="block text-[11px] font-semibold text-zinc-600 dark:text-zinc-400 mb-1"
                    >
                      y₂
                    </label>
                    <input
                      id="coord-y2"
                      type="number"
                      step="any"
                      value={y2Input}
                      aria-invalid={y2Check.error !== null}
                      aria-describedby={firstError ? 'coord-error-msg' : 'coord-help'}
                      onChange={(e) => {
                        const v = e.target.value;
                        setY2Input(v);
                        startTransition(() => setCalcY2(v));
                      }}
                      className="w-full px-3 py-2.5 rounded-xl bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 font-mono text-sm text-zinc-900 dark:text-zinc-100 focus:ring-2 focus:ring-emerald-500/50"
                    />
                  </div>
                </div>
              </div>
            </div>

            {firstError && (
              <p
                id="coord-error-msg"
                role="alert"
                className="text-xs text-red-600 dark:text-red-400 flex items-center gap-1.5 font-medium"
              >
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{firstError}</span>
              </p>
            )}

            {/* Quick Presets */}
            <div className="space-y-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-400 block">
                {t(locale, 'wave.coord.presets')}
              </span>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => applyPreset(0, 0, 3, 4)}
                  className="btn-gradient-hover px-3 py-1.5 rounded-xl bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-xs font-mono font-semibold cursor-pointer"
                >
                  (0,0) to (3,4)
                </button>
                <button
                  type="button"
                  onClick={() => applyPreset(1, 2, 5, 8)}
                  className="btn-gradient-hover px-3 py-1.5 rounded-xl bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-xs font-mono font-semibold cursor-pointer"
                >
                  (1,2) to (5,8)
                </button>
                <button
                  type="button"
                  onClick={() => applyPreset(-2, 3, 4, -1)}
                  className="btn-gradient-hover px-3 py-1.5 rounded-xl bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-xs font-mono font-semibold cursor-pointer"
                >
                  (-2,3) to (4,-1)
                </button>
              </div>
            </div>

            {/* Result Cards */}
            {solution && (
              <div className="grid grid-cols-2 gap-3 pt-1">
                <div className="p-4 rounded-2xl bg-indigo-50/80 dark:bg-indigo-950/40 border border-indigo-200/80 dark:border-indigo-800/60">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                    {t(locale, 'wave.coord.exact_distance')}
                  </div>
                  <div className="text-2xl font-black font-mono text-zinc-900 dark:text-white mt-1">
                    {solution.exact}
                  </div>
                  <div className="text-[11px] font-mono text-zinc-500 dark:text-zinc-400 mt-0.5">
                    √{formatNumber(solution.sumOfSquares, 4)}
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-emerald-50/80 dark:bg-emerald-950/40 border border-emerald-200/80 dark:border-emerald-800/60">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                    {t(locale, 'wave.coord.decimal_distance')}
                  </div>
                  <div className="text-2xl font-black font-mono text-zinc-900 dark:text-white mt-1">
                    {formatNumber(solution.decimal, 6)}
                  </div>
                  <div className="text-[11px] font-mono text-zinc-500 dark:text-zinc-400 mt-0.5">
                    dx={formatNumber(solution.dx, 3)}, dy={formatNumber(solution.dy, 3)}
                  </div>
                </div>

                <div className="p-3.5 rounded-2xl bg-zinc-50 dark:bg-zinc-900/70 border border-zinc-200/80 dark:border-zinc-800">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                    {t(locale, 'wave.coord.midpoint')}
                  </div>
                  <div className="text-base font-bold font-mono text-zinc-900 dark:text-white mt-0.5">
                    ({formatNumber(solution.midpoint.x, 4)},{' '}
                    {formatNumber(solution.midpoint.y, 4)})
                  </div>
                </div>

                <div className="p-3.5 rounded-2xl bg-zinc-50 dark:bg-zinc-900/70 border border-zinc-200/80 dark:border-zinc-800">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                    {t(locale, 'wave.coord.slope_angle')}
                  </div>
                  <div className="text-base font-bold font-mono text-zinc-900 dark:text-white mt-0.5">
                    {solution.slope === null
                      ? '∞'
                      : solution.slopeFraction ?? formatNumber(solution.slope, 4)}{' '}
                    <span className="text-xs text-zinc-500">
                      ({formatNumber(solution.angleOfInclinationDeg, 2)}°)
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Interactive SVG Cartesian Grid (Aspect-Ratio Locked + CSS Containment) */}
          <div className="svg-stage-contain p-4 rounded-2xl bg-zinc-50/90 dark:bg-zinc-950/70 border border-zinc-200/80 dark:border-zinc-800/80 flex flex-col items-center justify-center">
            <svg
              viewBox={`0 0 ${gridGeom.svgW} ${gridGeom.svgH}`}
              className="w-full h-auto max-w-[460px]"
              role="img"
              aria-label="Cartesian coordinate plane plotting Points P1 and P2, right-triangle legs dx and dy, midpoint M, and hypotenuse distance d"
            >
              {/* Grid Lines */}
              {gridGeom.xTicks.map((tx) => {
                const px = gridGeom.toSvgX(tx);
                const isAxis = Math.abs(tx) < 1e-9;
                return (
                  <g key={`xt-${tx}`}>
                    <line
                      x1={px}
                      y1={16}
                      x2={px}
                      y2={gridGeom.svgH - 16}
                      className={
                        isAxis
                          ? 'stroke-zinc-400 dark:stroke-zinc-500'
                          : 'stroke-zinc-200/80 dark:stroke-zinc-800/80'
                      }
                      strokeWidth={isAxis ? 1.75 : 1}
                    />
                    <text
                      x={px}
                      y={gridGeom.svgH - 4}
                      textAnchor="middle"
                      className="fill-zinc-400 text-[9px] font-mono"
                    >
                      {formatNumber(tx, 1)}
                    </text>
                  </g>
                );
              })}

              {gridGeom.yTicks.map((ty) => {
                const py = gridGeom.toSvgY(ty);
                const isAxis = Math.abs(ty) < 1e-9;
                return (
                  <g key={`yt-${ty}`}>
                    <line
                      x1={22}
                      y1={py}
                      x2={gridGeom.svgW - 14}
                      y2={py}
                      className={
                        isAxis
                          ? 'stroke-zinc-400 dark:stroke-zinc-500'
                          : 'stroke-zinc-200/80 dark:stroke-zinc-800/80'
                      }
                      strokeWidth={isAxis ? 1.75 : 1}
                    />
                    <text
                      x={18}
                      y={py + 3}
                      textAnchor="end"
                      className="fill-zinc-400 text-[9px] font-mono"
                    >
                      {formatNumber(ty, 1)}
                    </text>
                  </g>
                );
              })}

              {solution && (
                <>
                  {/* Shaded Right Triangle */}
                  <polygon
                    points={`${gridGeom.p1Px.x},${gridGeom.p1Px.y} ${gridGeom.cornerPx.x},${gridGeom.cornerPx.y} ${gridGeom.p2Px.x},${gridGeom.p2Px.y}`}
                    className="fill-indigo-500/10"
                  />

                  {/* Horizontal leg dx (dashed) */}
                  <line
                    x1={gridGeom.p1Px.x}
                    y1={gridGeom.p1Px.y}
                    x2={gridGeom.cornerPx.x}
                    y2={gridGeom.cornerPx.y}
                    className="stroke-indigo-500"
                    strokeWidth={2}
                    strokeDasharray="5 4"
                  />

                  {/* Vertical leg dy (dashed) */}
                  <line
                    x1={gridGeom.cornerPx.x}
                    y1={gridGeom.cornerPx.y}
                    x2={gridGeom.p2Px.x}
                    y2={gridGeom.p2Px.y}
                    className="stroke-emerald-500"
                    strokeWidth={2}
                    strokeDasharray="5 4"
                  />

                  {/* Right-angle marker at corner (x2, y1) when both dx and dy > 0 */}
                  {solution.dx > 0 && solution.dy > 0 && (() => {
                    const sx = gridGeom.p1Px.x < gridGeom.cornerPx.x ? -1 : 1;
                    const sy = gridGeom.p2Px.y < gridGeom.cornerPx.y ? -1 : 1;
                    const box = 10;
                    return (
                      <polyline
                        points={`${gridGeom.cornerPx.x + sx * box},${gridGeom.cornerPx.y} ${gridGeom.cornerPx.x + sx * box},${gridGeom.cornerPx.y + sy * box} ${gridGeom.cornerPx.x},${gridGeom.cornerPx.y + sy * box}`}
                        fill="none"
                        className="stroke-zinc-500 dark:stroke-zinc-400"
                        strokeWidth={1.5}
                      />
                    );
                  })()}

                  {/* Hypotenuse line segment */}
                  <line
                    x1={gridGeom.p1Px.x}
                    y1={gridGeom.p1Px.y}
                    x2={gridGeom.p2Px.x}
                    y2={gridGeom.p2Px.y}
                    className="stroke-indigo-600 dark:stroke-indigo-400"
                    strokeWidth={3}
                    strokeLinecap="round"
                  />

                  {/* dx & dy leg labels */}
                  {solution.dx > 0 && (
                    <text
                      x={(gridGeom.p1Px.x + gridGeom.cornerPx.x) / 2}
                      y={gridGeom.cornerPx.y + (gridGeom.p2Px.y < gridGeom.cornerPx.y ? 14 : -7)}
                      textAnchor="middle"
                      className="fill-indigo-600 dark:fill-indigo-400 text-[10px] font-mono font-bold"
                    >
                      dx={formatNumber(solution.dx, 2)}
                    </text>
                  )}
                  {solution.dy > 0 && (
                    <text
                      x={gridGeom.cornerPx.x + (gridGeom.p1Px.x < gridGeom.cornerPx.x ? 8 : -8)}
                      y={(gridGeom.cornerPx.y + gridGeom.p2Px.y) / 2}
                      textAnchor={gridGeom.p1Px.x < gridGeom.cornerPx.x ? 'start' : 'end'}
                      className="fill-emerald-600 dark:fill-emerald-400 text-[10px] font-mono font-bold"
                    >
                      dy={formatNumber(solution.dy, 2)}
                    </text>
                  )}

                  {/* Midpoint marker */}
                  <circle
                    cx={gridGeom.midPx.x}
                    cy={gridGeom.midPx.y}
                    r={4}
                    className="fill-amber-500 stroke-white dark:stroke-zinc-900"
                    strokeWidth={1.5}
                  />
                  <text
                    x={gridGeom.midPx.x}
                    y={gridGeom.midPx.y - 9}
                    textAnchor="middle"
                    className="fill-amber-600 dark:fill-amber-400 text-[10px] font-mono font-bold"
                  >
                    d={solution.exact}
                  </text>

                  {/* P1 & P2 dots */}
                  <circle
                    cx={gridGeom.p1Px.x}
                    cy={gridGeom.p1Px.y}
                    r={5.5}
                    className="fill-indigo-600 stroke-white dark:stroke-zinc-900"
                    strokeWidth={2}
                  />
                  <text
                    x={gridGeom.p1Px.x}
                    y={gridGeom.p1Px.y - 10}
                    textAnchor="middle"
                    className="fill-zinc-900 dark:fill-zinc-100 text-[10px] font-mono font-bold"
                  >
                    P₁({solution.p1.x},{solution.p1.y})
                  </text>

                  <circle
                    cx={gridGeom.p2Px.x}
                    cy={gridGeom.p2Px.y}
                    r={5.5}
                    className="fill-emerald-600 stroke-white dark:stroke-zinc-900"
                    strokeWidth={2}
                  />
                  <text
                    x={gridGeom.p2Px.x}
                    y={gridGeom.p2Px.y - 10}
                    textAnchor="middle"
                    className="fill-zinc-900 dark:fill-zinc-100 text-[10px] font-mono font-bold"
                  >
                    P₂({solution.p2.x},{solution.p2.y})
                  </text>
                </>
              )}
            </svg>
          </div>
        </div>

        {/* Step-by-Step Derivation Card */}
        {solution && (
          <div className="derivation-contain pt-5 border-t border-zinc-200/80 dark:border-zinc-800/80 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="text-sm font-extrabold text-zinc-900 dark:text-white flex items-center gap-2">
                <Compass className="w-4 h-4 text-indigo-500" />
                <span>{t(locale, 'wave.coord.steps_heading')}</span>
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

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {solution.steps.map((step) => (
                <div
                  key={step.title}
                  className="p-4 rounded-2xl bg-zinc-50/90 dark:bg-zinc-900/70 border border-zinc-200/70 dark:border-zinc-800 space-y-1.5"
                >
                  <div className="text-xs font-bold text-indigo-600 dark:text-indigo-400">
                    {step.title}
                  </div>
                  <div className="font-mono text-xs text-zinc-600 dark:text-zinc-300">
                    {step.substitution}
                  </div>
                  <div className="font-mono text-xs font-bold text-zinc-900 dark:text-white">
                    {step.calculation}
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

