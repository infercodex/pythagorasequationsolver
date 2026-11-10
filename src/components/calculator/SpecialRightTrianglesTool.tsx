import React, { startTransition, useMemo, useState } from 'react';
import {
  solve30_60_90,
  solve45_45_90,
  type Special30InputSide,
  type Special45InputSide,
  type SpecialRightTriangleSolution,
  type SpecialTriangleType,
} from '../../utils/specialTriangles';
import { formatNumber } from '../../utils/pythagorasMath';
import {
  preventInvalidNumberKeys,
  validatePositiveInput,
} from '../../utils/inputValidation';
import { ErrorGuideCallout } from './ErrorGuideCallout';
import { AlertCircle, Check, Compass, Copy, RotateCcw, Sparkles } from 'lucide-react';

interface SpecialRightTrianglesToolProps {
  locale?: string;
}

export const SpecialRightTrianglesTool: React.FC<SpecialRightTrianglesToolProps> = ({
  locale = 'en',
}) => {
  const [triangleType, setTriangleType] = useState<SpecialTriangleType>('45-45-90');
  const [side45, setSide45] = useState<Special45InputSide>('leg');
  const [side30, setSide30] = useState<Special30InputSide>('shortLeg');
  const [valueInput, setValueInput] = useState<string>('5');
  const [calcValue, setCalcValue] = useState<string>('5');
  const [copiedType, setCopiedType] = useState<'latex' | 'steps' | null>(null);

  const inputCheck = useMemo(
    () => validatePositiveInput(valueInput, 'Known side length'),
    [valueInput]
  );

  const deferredInputCheck = useMemo(
    () => validatePositiveInput(calcValue, 'Known side length'),
    [calcValue]
  );

  const solution = useMemo<SpecialRightTriangleSolution | null>(() => {
    if (deferredInputCheck.value === null) return null;
    try {
      return triangleType === '45-45-90'
        ? solve45_45_90(deferredInputCheck.value, side45)
        : solve30_60_90(deferredInputCheck.value, side30);
    } catch {
      return null;
    }
  }, [deferredInputCheck.value, triangleType, side45, side30]);

  const liveAnnouncement = solution
    ? `Result updated: ${solution.type} triangle legs are ${solution.shortLeg.exact.replace(/√/g, 'radical ')} and ${solution.longLeg.exact.replace(/√/g, 'radical ')}, hypotenuse is ${solution.hypotenuse.exact.replace(/√/g, 'radical ')}.`
    : inputCheck.error || 'Enter a positive side length.';

  const handleCopy = (kind: 'latex' | 'steps') => {
    if (!solution || typeof navigator === 'undefined') return;
    const text =
      kind === 'latex'
        ? solution.katexSteps.join('\n')
        : [
            `${solution.type} Right Triangle (${solution.ratioLabel})`,
            ...solution.steps,
          ].join('\n');
    navigator.clipboard.writeText(text);
    setCopiedType(kind);
    setTimeout(() => setCopiedType(null), 2000);
  };

  // Proportional SVG triangle geometry
  const svgGeom = useMemo(() => {
    const width = 400;
    const height = 290;
    const padX = 64;
    const padY = 52;
    const maxW = width - padX * 2;
    const maxH = height - padY * 2;

    // 45-45-90 has ratio 1 : 1; 30-60-90 has vertical:horizontal 1 : √3 (or √3 : 1)
    const vRatio = triangleType === '45-45-90' ? 1 : 1;
    const hRatio = triangleType === '45-45-90' ? 1 : Math.sqrt(3);
    const scale = Math.min(maxW / hRatio, maxH / vRatio);
    const scaledH = hRatio * scale;
    const scaledV = vRatio * scale;

    const Cx = padX;
    const Cy = height - padY;
    const Bx = Cx + scaledH;
    const By = Cy;
    const Ax = Cx;
    const Ay = Cy - scaledV;
    return { width, height, Ax, Ay, Bx, By, Cx, Cy };
  }, [triangleType]);

  return (
    <section
      id="calculator"
      aria-labelledby="special-triangles-tool-title"
      className="calc-container space-y-8"
    >
      <div role="status" aria-live="polite" aria-atomic="true" className="sr-only">
        {liveAnnouncement}
      </div>

      <div className="p-6 md:p-8 rounded-3xl glass-panel shadow-xl space-y-6">
        {/* Interactive Triangle Tabs */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-zinc-200/80 dark:border-zinc-800/80">
          <div>
            <h2
              id="special-triangles-tool-title"
              className="text-lg font-extrabold text-zinc-900 dark:text-white flex items-center gap-2"
            >
              <Compass className="w-5 h-5 text-indigo-500" />
              <span>Special Right Triangles Calculator</span>
            </h2>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
              Select triangle type and enter any one side to rationalize denominators cleanly.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Select special right triangle ratio"
            className="inline-flex p-1 rounded-2xl bg-zinc-200/75 dark:bg-zinc-800 border border-zinc-300/60 dark:border-zinc-700/60"
          >
            <button
              type="button"
              role="tab"
              id="tab-45-45-90"
              aria-selected={triangleType === '45-45-90'}
              onClick={() => setTriangleType('45-45-90')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                triangleType === '45-45-90'
                  ? 'bg-white dark:bg-zinc-900 text-indigo-600 dark:text-indigo-400 shadow-sm'
                  : 'text-zinc-600 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-white'
              }`}
            >
              45-45-90 Triangle
            </button>
            <button
              type="button"
              role="tab"
              id="tab-30-60-90"
              aria-selected={triangleType === '30-60-90'}
              onClick={() => setTriangleType('30-60-90')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                triangleType === '30-60-90'
                  ? 'bg-white dark:bg-zinc-900 text-emerald-600 dark:text-emerald-400 shadow-sm'
                  : 'text-zinc-600 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-white'
              }`}
            >
              30-60-90 Triangle
            </button>
          </div>
        </div>

        {/* Inputs & Proportional Diagram Split */}
        <div className="calc-cq-split">
          {/* Left Controls */}
          <div className="space-y-5">
            <div>
              <span className="block text-xs font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-2">
                Known Side Given
              </span>

              {triangleType === '45-45-90' ? (
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { id: 'leg' as const, label: 'Leg (a or b)', hint: 'Opposite 45°' },
                    { id: 'hypotenuse' as const, label: 'Hypotenuse (c)', hint: 'Opposite 90°' },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      aria-pressed={side45 === opt.id}
                      onClick={() => setSide45(opt.id)}
                      className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                        side45 === opt.id
                          ? 'bg-indigo-50/90 dark:bg-indigo-950/60 border-indigo-400 dark:border-indigo-500 text-indigo-800 dark:text-indigo-200 font-bold'
                          : 'bg-zinc-50 dark:bg-zinc-800/70 border-zinc-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300'
                      }`}
                    >
                      <span className="text-xs block">{opt.label}</span>
                      <span className="text-[10px] font-mono text-zinc-400">{opt.hint}</span>
                    </button>
                  ))}
                </div>
              ) : (
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'shortLeg' as const, label: 'Short Leg (a)', hint: 'Opp 30°' },
                    { id: 'longLeg' as const, label: 'Long Leg (b)', hint: 'Opp 60°' },
                    { id: 'hypotenuse' as const, label: 'Hypotenuse (c)', hint: 'Opp 90°' },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      aria-pressed={side30 === opt.id}
                      onClick={() => setSide30(opt.id)}
                      className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                        side30 === opt.id
                          ? 'bg-emerald-50/90 dark:bg-emerald-950/60 border-emerald-400 dark:border-emerald-500 text-emerald-800 dark:text-emerald-200 font-bold'
                          : 'bg-zinc-50 dark:bg-zinc-800/70 border-zinc-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300'
                      }`}
                    >
                      <span className="text-xs block">{opt.label}</span>
                      <span className="text-[10px] font-mono text-zinc-400">{opt.hint}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div>
              <div className="flex items-center justify-between text-xs font-semibold mb-1.5">
                <label
                  htmlFor="special-side-input"
                  className="text-zinc-800 dark:text-zinc-200"
                >
                  Side Length Value
                </label>
                <button
                  type="button"
                  onClick={() => setValueInput('5')}
                  className="text-[11px] text-zinc-500 hover:text-zinc-900 dark:hover:text-white inline-flex items-center gap-1 cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>Reset</span>
                </button>
              </div>
              <input
                id="special-side-input"
                type="number"
                min="0.0001"
                step="any"
                inputMode="decimal"
                value={valueInput}
                onKeyDown={preventInvalidNumberKeys}
                onChange={(e) => {
                  if (e.target.value.includes('-')) return;
                  const val = e.target.value;
                  setValueInput(val);
                  startTransition(() => setCalcValue(val));
                }}
                aria-invalid={inputCheck.error !== null}
                aria-describedby={inputCheck.error ? 'special-side-error' : 'special-side-help'}
                className={`w-full px-4 py-3 rounded-xl bg-zinc-50 dark:bg-zinc-800/90 border font-mono text-base text-zinc-900 dark:text-zinc-100 focus:ring-2 transition-all ${
                  inputCheck.error
                    ? 'border-red-500 focus:ring-red-500/40'
                    : 'border-zinc-200 dark:border-zinc-700 focus:ring-indigo-500/50'
                }`}
              />
              <span id="special-side-help" className="sr-only">
                Enter a strictly positive side length for the selected special right triangle.
              </span>
              {inputCheck.error && (
                <div className="mt-2 space-y-2">
                  <p id="special-side-error" role="alert" className="text-xs text-red-600 dark:text-red-400 flex items-center gap-1.5 font-medium">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    <span>{inputCheck.error}</span>
                  </p>
                  <ErrorGuideCallout locale={locale} />
                </div>
              )}
            </div>

            {/* Presets */}
            <div className="space-y-2 pt-2 border-t border-zinc-200/80 dark:border-zinc-800/80">
              <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-400 block">
                Preset Examples
              </span>
              {triangleType === '45-45-90' ? (
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => { setSide45('leg'); setValueInput('5'); startTransition(() => setCalcValue('5')); }}
                    className="btn-gradient-hover px-3 py-1.5 rounded-xl bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-xs font-mono font-semibold cursor-pointer"
                  >
                    Leg a = 5 → c = 5√2
                  </button>
                  <button
                    type="button"
                    onClick={() => { setSide45('hypotenuse'); setValueInput('8'); startTransition(() => setCalcValue('8')); }}
                    className="btn-gradient-hover px-3 py-1.5 rounded-xl bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-xs font-mono font-semibold cursor-pointer"
                  >
                    c = 8 → a = 4√2
                  </button>
                  <button
                    type="button"
                    onClick={() => { setSide45('hypotenuse'); setValueInput('7'); startTransition(() => setCalcValue('7')); }}
                    className="btn-gradient-hover px-3 py-1.5 rounded-xl bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-xs font-mono font-semibold cursor-pointer"
                  >
                    c = 7 → (7√2)/2
                  </button>
                </div>
              ) : (
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => { setSide30('shortLeg'); setValueInput('5'); startTransition(() => setCalcValue('5')); }}
                    className="btn-gradient-hover px-3 py-1.5 rounded-xl bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-xs font-mono font-semibold cursor-pointer"
                  >
                    a = 5 → 5√3, 10
                  </button>
                  <button
                    type="button"
                    onClick={() => { setSide30('longLeg'); setValueInput('6'); startTransition(() => setCalcValue('6')); }}
                    className="btn-gradient-hover px-3 py-1.5 rounded-xl bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-xs font-mono font-semibold cursor-pointer"
                  >
                    b = 6 → 2√3, 4√3
                  </button>
                  <button
                    type="button"
                    onClick={() => { setSide30('hypotenuse'); setValueInput('12'); startTransition(() => setCalcValue('12')); }}
                    className="btn-gradient-hover px-3 py-1.5 rounded-xl bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-xs font-mono font-semibold cursor-pointer"
                  >
                    c = 12 → 6, 6√3
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Right: Live Proportional SVG & Side Output Grid */}
          <div className="space-y-5">
            {/* Live SVG Canvas with Exact Angles & Radical Labels */}
            {solution && (
              <>
                <div className="svg-stage-contain p-4 rounded-2xl bg-zinc-50/90 dark:bg-zinc-950/70 border border-zinc-200/80 dark:border-zinc-800 flex flex-col items-center">
                  <div className="w-full flex items-center justify-between text-xs mb-2">
                    <span className="font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                      Ratio {solution.ratioLabel}
                    </span>
                    <span className="font-mono text-zinc-500">
                      Angles: {solution.angles.join('° / ')}°
                    </span>
                  </div>

                  <svg
                    viewBox={`0 0 ${svgGeom.width} ${svgGeom.height}`}
                    className="w-full max-w-[380px] h-auto"
                    role="img"
                    aria-label={`${solution.type} special right triangle diagram with sides ${solution.shortLeg.exact}, ${solution.longLeg.exact}, and ${solution.hypotenuse.exact}`}
                  >
                    <polygon
                      points={`${svgGeom.Cx},${svgGeom.Cy} ${svgGeom.Bx},${svgGeom.By} ${svgGeom.Ax},${svgGeom.Ay}`}
                      fill="rgba(99, 102, 241, 0.1)"
                    />
                    <path
                      d={`M ${svgGeom.Cx + 16} ${svgGeom.Cy} L ${svgGeom.Cx + 16} ${svgGeom.Cy - 16} L ${svgGeom.Cx} ${svgGeom.Cy - 16}`}
                      fill="none"
                      stroke="#6366f1"
                      strokeWidth="2"
                    />
                    <line
                      x1={svgGeom.Cx}
                      y1={svgGeom.Cy}
                      x2={svgGeom.Ax}
                      y2={svgGeom.Ay}
                      stroke="#6366f1"
                      strokeWidth="3.5"
                      strokeLinecap="round"
                    />
                    <line
                      x1={svgGeom.Cx}
                      y1={svgGeom.Cy}
                      x2={svgGeom.Bx}
                      y2={svgGeom.By}
                      stroke="#10b981"
                      strokeWidth="3.5"
                      strokeLinecap="round"
                    />
                    <line
                      x1={svgGeom.Ax}
                      y1={svgGeom.Ay}
                      x2={svgGeom.Bx}
                      y2={svgGeom.By}
                      stroke="#f59e0b"
                      strokeWidth="4"
                      strokeLinecap="round"
                    />

                    {/* Angle Tags Inside Vertices */}
                    <text
                      x={svgGeom.Ax + 8}
                      y={svgGeom.Ay + 28}
                      className="fill-indigo-600 dark:fill-indigo-400 font-mono text-[11px] font-bold"
                    >
                      {triangleType === '45-45-90' ? '45°' : '60°'}
                    </text>
                    <text
                      x={svgGeom.Bx - 34}
                      y={svgGeom.By - 8}
                      className="fill-emerald-600 dark:fill-emerald-400 font-mono text-[11px] font-bold"
                    >
                      {triangleType === '45-45-90' ? '45°' : '30°'}
                    </text>
                    <text
                      x={svgGeom.Cx + 20}
                      y={svgGeom.Cy - 6}
                      className="fill-zinc-500 font-mono text-[10px] font-semibold"
                    >
                      90°
                    </text>

                    {/* Side Exact Radical Labels */}
                    <text
                      x={svgGeom.Cx - 10}
                      y={(svgGeom.Cy + svgGeom.Ay) / 2}
                      textAnchor="end"
                      dominantBaseline="middle"
                      className="fill-indigo-600 dark:fill-indigo-400 font-mono text-xs font-extrabold"
                    >
                      a={solution.shortLeg.exact}
                    </text>
                    <text
                      x={(svgGeom.Cx + svgGeom.Bx) / 2}
                      y={svgGeom.Cy + 20}
                      textAnchor="middle"
                      className="fill-emerald-600 dark:fill-emerald-400 font-mono text-xs font-extrabold"
                    >
                      b={solution.longLeg.exact}
                    </text>
                    <text
                      x={(svgGeom.Ax + svgGeom.Bx) / 2 + 12}
                      y={(svgGeom.Ay + svgGeom.By) / 2 - 8}
                      textAnchor="start"
                      className="fill-amber-600 dark:fill-amber-400 font-mono text-xs font-extrabold"
                    >
                      c={solution.hypotenuse.exact}
                    </text>
                  </svg>
                </div>

                {/* Output Side Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="p-4 rounded-2xl bg-white dark:bg-zinc-900 border border-indigo-200/80 dark:border-indigo-900/50 hover-gradient-card">
                    <span className="text-[11px] font-bold text-indigo-600 dark:text-indigo-400 uppercase block mb-1">
                      {triangleType === '45-45-90' ? 'Leg a (45°)' : 'Short Leg a (30°)'}
                    </span>
                    <div className="font-mono text-xl font-black text-zinc-900 dark:text-white">
                      {solution.shortLeg.exact}
                    </div>
                    <div className="text-[11px] font-mono text-zinc-500 mt-0.5">
                      ≈ {formatNumber(solution.shortLeg.decimal, 4)}
                    </div>
                  </div>

                  <div className="p-4 rounded-2xl bg-white dark:bg-zinc-900 border border-emerald-200/80 dark:border-emerald-900/50 hover-gradient-card">
                    <span className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400 uppercase block mb-1">
                      {triangleType === '45-45-90' ? 'Leg b (45°)' : 'Long Leg b (60°)'}
                    </span>
                    <div className="font-mono text-xl font-black text-zinc-900 dark:text-white">
                      {solution.longLeg.exact}
                    </div>
                    <div className="text-[11px] font-mono text-zinc-500 mt-0.5">
                      ≈ {formatNumber(solution.longLeg.decimal, 4)}
                    </div>
                  </div>

                  <div className="p-4 rounded-2xl bg-white dark:bg-zinc-900 border border-amber-200/80 dark:border-amber-900/50 hover-gradient-card">
                    <span className="text-[11px] font-bold text-amber-600 dark:text-amber-400 uppercase block mb-1">
                      Hypotenuse c (90°)
                    </span>
                    <div className="font-mono text-xl font-black text-zinc-900 dark:text-white">
                      {solution.hypotenuse.exact}
                    </div>
                    <div className="text-[11px] font-mono text-zinc-500 mt-0.5">
                      ≈ {formatNumber(solution.hypotenuse.decimal, 4)}
                    </div>
                  </div>
                </div>

                {/* Area, Perimeter & Copy Toolbar */}
                <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-200/80 dark:border-zinc-800 text-xs">
                  <div className="flex flex-wrap gap-4 font-mono text-zinc-700 dark:text-zinc-300">
                    <span>Area = {formatNumber(solution.area, 4)}</span>
                    <span>Perimeter = {formatNumber(solution.perimeter, 4)}</span>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => handleCopy('steps')}
                      className="btn-gradient-hover px-3 py-1.5 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 font-semibold flex items-center gap-1.5 cursor-pointer"
                    >
                      {copiedType === 'steps' ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>Copy Steps</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleCopy('latex')}
                      className="btn-gradient-hover px-3 py-1.5 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 font-semibold flex items-center gap-1.5 cursor-pointer"
                    >
                      {copiedType === 'latex' ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>Copy LaTeX</span>
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Derivation Card: Geometric Shortcut vs Full Standard Pythagorean Computation */}
      {solution && (
        <div className="derivation-contain p-6 md:p-8 rounded-3xl glass-panel shadow-lg space-y-6 hover-gradient-card">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-indigo-500" />
            <h3 className="text-lg font-extrabold text-zinc-900 dark:text-white">
              Shortcut Ratio ({solution.ratioLabel}) vs. Full Pythagorean Verification
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="p-5 rounded-2xl bg-indigo-50/70 dark:bg-indigo-950/30 border border-indigo-200/70 dark:border-indigo-800/60 space-y-3">
              <span className="text-xs font-bold uppercase tracking-wider text-indigo-700 dark:text-indigo-300 block">
                1. Geometric Shortcut ({solution.type})
              </span>
              <ol className="space-y-2 text-xs sm:text-sm text-zinc-700 dark:text-zinc-200 font-mono">
                {solution.steps.map((step) => (
                  <li key={step}>{step}</li>
                ))}
              </ol>
            </div>

            <div className="p-5 rounded-2xl bg-zinc-50/90 dark:bg-zinc-950/60 border border-zinc-200/80 dark:border-zinc-800 space-y-3">
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 block">
                2. Standard Pythagorean Theorem Check (a² + b² = c²)
              </span>
              <div className="font-mono text-xs sm:text-sm space-y-2 text-zinc-700 dark:text-zinc-300">
                <div>a² = ({formatNumber(solution.shortLeg.decimal, 4)})² = {formatNumber(solution.shortLeg.decimal ** 2, 4)}</div>
                <div>b² = ({formatNumber(solution.longLeg.decimal, 4)})² = {formatNumber(solution.longLeg.decimal ** 2, 4)}</div>
                <div>a² + b² = {formatNumber(solution.shortLeg.decimal ** 2 + solution.longLeg.decimal ** 2, 4)}</div>
                <div className="font-bold text-emerald-700 dark:text-emerald-400">
                  √(a² + b²) = {formatNumber(Math.hypot(solution.shortLeg.decimal, solution.longLeg.decimal), 4)} = c ({solution.hypotenuse.exact})
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

