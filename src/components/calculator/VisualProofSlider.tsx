import React, { startTransition, useMemo, useState } from 'react';
import { formatNumber } from '../../utils/pythagorasMath';
import { Layers, Play, RotateCcw } from 'lucide-react';

interface VisualProofSliderProps {
  locale?: string;
}

export const VisualProofSlider: React.FC<VisualProofSliderProps> = () => {
  // progress = 0 -> (a+b)^2 exposing a^2 + b^2
  // progress = 100 -> central tilted c^2 square
  const [progress, setProgress] = useState<number>(100);
  const [legA, setLegA] = useState<number>(3);
  const [legB, setLegB] = useState<number>(4);
  const [calcProgress, setCalcProgress] = useState<number>(100);
  const [calcLegA, setCalcLegA] = useState<number>(3);
  const [calcLegB, setCalcLegB] = useState<number>(4);

  const p = calcProgress / 100; // 0 = a^2 + b^2 configuration, 1 = central c^2 configuration
  const inv = 1 - p; // displacement factor away from central c^2 into paired rectangles

  const size = 300;
  const pad = 28;
  const viewBoxSize = size + pad * 2;
  const total = calcLegA + calcLegB;
  const scale = size / total;
  const sA = calcLegA * scale;
  const sB = calcLegB * scale;
  const c = Math.sqrt(calcLegA * calcLegA + calcLegB * calcLegB);

  // Triangle definitions in central c^2 configuration (at progress = 100%, inv = 0)
  // Using coordinates relative to inner square [pad, pad + size]
  const geometries = useMemo(() => {
    const x0 = pad;
    const y0 = pad;
    const xEnd = pad + size;
    const yEnd = pad + size;

    // T1 (Top-Left): anchored in both states: width sA, height sB
    const t1 = {
      points: `${x0},${y0} ${x0 + sA},${y0} ${x0},${y0 + sB}`,
      dx: 0,
      dy: 0,
      color: 'fill-indigo-500/80 stroke-indigo-700 dark:stroke-indigo-300',
    };

    // T2 (Top-Right): width sB, height sA -> glides down (+sB) when inv -> 1
    const t2 = {
      points: `${xEnd},${y0} ${x0 + sA},${y0} ${xEnd},${y0 + sA}`,
      dx: 0,
      dy: sB * inv,
      color: 'fill-emerald-500/80 stroke-emerald-700 dark:stroke-emerald-300',
    };

    // T3 (Bottom-Right): width sA, height sB -> glides (-sB, -sA) to join T1 when inv -> 1
    const t3 = {
      points: `${xEnd},${yEnd} ${x0 + sB},${yEnd} ${xEnd},${y0 + sA}`,
      dx: -sB * inv,
      dy: -sA * inv,
      color: 'fill-sky-500/80 stroke-sky-700 dark:stroke-sky-300',
    };

    // T4 (Bottom-Left): width sB, height sA -> glides right (+sA) to join T2 when inv -> 1
    const t4 = {
      points: `${x0},${yEnd} ${x0},${y0 + sB} ${x0 + sB},${yEnd}`,
      dx: sA * inv,
      dy: 0,
      color: 'fill-purple-500/80 stroke-purple-700 dark:stroke-purple-300',
    };

    return { t1, t2, t3, t4, x0, y0 };
  }, [sA, sB, inv]);

  const animateToggle = () => {
    const next = progress < 50 ? 100 : 0;
    setProgress(next);
    startTransition(() => setCalcProgress(next));
  };

  return (
    <section
      id="calculator"
      aria-labelledby="visual-proof-slider-heading"
      className="calc-container p-6 md:p-8 rounded-3xl glass-panel shadow-xl space-y-6"
    >
      <div role="status" aria-live="polite" aria-atomic="true" className="sr-only">
        {`Proof rearrangement at ${calcProgress} percent with legs a=${calcLegA} and b=${calcLegB}. Uncovered area is a squared plus b squared equals ${formatNumber(c * c, 2)}.`}
      </div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 text-xs font-bold uppercase tracking-wider mb-2">
            <Layers className="w-3.5 h-3.5" />
            <span>Interactive Geometric Proof Without Words</span>
          </span>
          <h2
            id="visual-proof-slider-heading"
            className="text-xl sm:text-2xl font-black text-zinc-900 dark:text-white"
          >
            Bhaskara &amp; Rearrangement Area Slider
          </h2>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => { setProgress(0); startTransition(() => setCalcProgress(0)); }}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
              progress === 0
                ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
                : 'bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300'
            }`}
          >
            0% (a² + b²)
          </button>
          <button
            type="button"
            onClick={() => { setProgress(100); startTransition(() => setCalcProgress(100)); }}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
              progress === 100
                ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                : 'bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300'
            }`}
          >
            100% (c²)
          </button>
        </div>
      </div>

      <div className="calc-cq-split">
        {/* Left Controls */}
        <div className="space-y-5">
          {/* Proof Morph Slider (0% - 100%) */}
          <div className="p-5 rounded-2xl bg-indigo-50/70 dark:bg-indigo-950/30 border border-indigo-200/80 dark:border-indigo-800/60 space-y-3">
            <div className="flex items-center justify-between text-xs font-bold">
              <label htmlFor="proof-progress-slider" className="text-indigo-950 dark:text-indigo-200">
                Rearrangement Progress
              </label>
              <span className="font-mono text-indigo-600 dark:text-indigo-400">
                {progress}%
              </span>
            </div>
            <input
              id="proof-progress-slider"
              type="range"
              min="0"
              max="100"
              step="1"
              value={progress}
              aria-label="Adjust visual proof animation progress"
              aria-describedby="proof-slider-help"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={progress}
              onChange={(e) => {
                const v = Number(e.target.value);
                setProgress(v);
                startTransition(() => setCalcProgress(v));
              }}
              className="w-full accent-indigo-600 cursor-pointer"
            />
            <div id="proof-slider-help" className="flex justify-between text-[11px] font-mono text-zinc-500">
              <span>0%: Two Squares (a² + b²)</span>
              <span>100%: Tilted Square (c²)</span>
            </div>

            <button
              type="button"
              onClick={animateToggle}
              className="btn-gradient-hover w-full mt-2 px-4 py-2 rounded-xl bg-white dark:bg-zinc-900 border border-indigo-200 dark:border-indigo-800 text-xs font-bold text-indigo-700 dark:text-indigo-300 inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <Play className="w-3.5 h-3.5" />
              <span>Toggle Arrangement</span>
            </button>
          </div>

          {/* Triangle Proportions Sliders */}
          <div className="p-5 rounded-2xl bg-zinc-50/90 dark:bg-zinc-950/60 border border-zinc-200/80 dark:border-zinc-800 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-zinc-500">
                Adjust Triangle Sides
              </span>
              <button
                type="button"
                onClick={() => {
                  setLegA(3);
                  setLegB(4);
                  setProgress(100);
                  startTransition(() => {
                    setCalcLegA(3);
                    setCalcLegB(4);
                    setCalcProgress(100);
                  });
                }}
                aria-label="Reset triangle sides"
                className="text-xs text-zinc-500 hover:text-zinc-900 dark:hover:text-white inline-flex items-center gap-1 cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Reset</span>
              </button>
            </div>

            <div>
              <div className="flex justify-between text-xs font-mono font-semibold mb-1">
                <label htmlFor="proof-leg-a" className="text-indigo-600 dark:text-indigo-400">
                  Leg a = {legA}
                </label>
                <span id="proof-leg-a-help" className="text-zinc-400">a² = {legA * legA}</span>
              </div>
              <input
                id="proof-leg-a"
                type="range"
                min="2"
                max="6"
                step="0.5"
                value={legA}
                aria-label="Adjust length of triangle leg a"
                aria-describedby="proof-leg-a-help"
                aria-valuemin={2}
                aria-valuemax={6}
                aria-valuenow={legA}
                onChange={(e) => {
                  const v = Number(e.target.value);
                  setLegA(v);
                  startTransition(() => setCalcLegA(v));
                }}
                className="w-full accent-indigo-600 cursor-pointer"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs font-mono font-semibold mb-1">
                <label htmlFor="proof-leg-b" className="text-emerald-600 dark:text-emerald-400">
                  Leg b = {legB}
                </label>
                <span id="proof-leg-b-help" className="text-zinc-400">b² = {legB * legB}</span>
              </div>
              <input
                id="proof-leg-b"
                type="range"
                min="2"
                max="6"
                step="0.5"
                value={legB}
                aria-label="Adjust length of triangle leg b"
                aria-describedby="proof-leg-b-help"
                aria-valuemin={2}
                aria-valuemax={6}
                aria-valuenow={legB}
                onChange={(e) => {
                  const v = Number(e.target.value);
                  setLegB(v);
                  startTransition(() => setCalcLegB(v));
                }}
                className="w-full accent-emerald-600 cursor-pointer"
              />
            </div>
          </div>

          {/* Live Geometric Takeaway */}
          <div className="p-4 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 text-xs space-y-1.5 font-mono">
            <div className="text-zinc-500">Outer Square = ({calcLegA} + {calcLegB})² = {total * total}</div>
            <div className="text-zinc-500">4 Identical Triangles = 4 × (½·{calcLegA}·{calcLegB}) = {2 * calcLegA * calcLegB}</div>
            <div className="font-bold text-indigo-600 dark:text-indigo-400 pt-1">
              Remaining Uncovered Area = {calcLegA * calcLegA} + {calcLegB * calcLegB} = {formatNumber(c * c, 2)} = c²
            </div>
          </div>
        </div>

        {/* Right SVG Visual Canvas */}
        <div className="svg-stage-square flex flex-col items-center justify-center p-5 rounded-3xl bg-zinc-50/90 dark:bg-zinc-950/70 border border-zinc-200/80 dark:border-zinc-800">
          <svg
            viewBox={`0 0 ${viewBoxSize} ${viewBoxSize}`}
            className="w-full max-w-[360px] h-auto select-none"
            role="img"
            aria-label={`Visual rearrangement proof showing 4 right triangles inside an (a+b) square at ${progress}% transition`}
          >
            {/* Outer Bounding Square (a + b)^2 */}
            <rect
              x={geometries.x0}
              y={geometries.y0}
              width={size}
              height={size}
              className="fill-white dark:fill-zinc-900 stroke-zinc-300 dark:stroke-zinc-700"
              strokeWidth="2"
            />

            {/* Highlighted a^2 + b^2 Squares when at 0% (inv high) */}
            {inv > 0.35 && (
              <g style={{ opacity: inv }}>
                {/* Left-Bottom Square (a^2) */}
                <rect
                  x={geometries.x0}
                  y={geometries.y0 + sB}
                  width={sA}
                  height={sA}
                  fill="rgba(99, 102, 241, 0.14)"
                  stroke="#6366f1"
                  strokeDasharray="4 4"
                  strokeWidth="1.5"
                />
                <text
                  x={geometries.x0 + sA / 2}
                  y={geometries.y0 + sB + sA / 2}
                  textAnchor="middle"
                  dominantBaseline="middle"
                  className="fill-indigo-600 dark:fill-indigo-400 font-mono text-base font-black"
                >
                  a² = {calcLegA * calcLegA}
                </text>

                {/* Top-Right Square (b^2) */}
                <rect
                  x={geometries.x0 + sA}
                  y={geometries.y0}
                  width={sB}
                  height={sB}
                  fill="rgba(16, 185, 129, 0.14)"
                  stroke="#10b981"
                  strokeDasharray="4 4"
                  strokeWidth="1.5"
                />
                <text
                  x={geometries.x0 + sA + sB / 2}
                  y={geometries.y0 + sB / 2}
                  textAnchor="middle"
                  dominantBaseline="middle"
                  className="fill-emerald-600 dark:fill-emerald-400 font-mono text-base font-black"
                >
                  b² = {calcLegB * calcLegB}
                </text>
              </g>
            )}

            {/* Central Tilted c^2 Highlight when near 100% (p high) */}
            {p > 0.35 && (
              <g style={{ opacity: p }}>
                <polygon
                  points={`${geometries.x0 + sA},${geometries.y0} ${geometries.x0 + size},${geometries.y0 + sA} ${geometries.x0 + sB},${geometries.y0 + size} ${geometries.x0},${geometries.y0 + sB}`}
                  fill="rgba(245, 158, 11, 0.15)"
                  stroke="#f59e0b"
                  strokeWidth="2"
                />
                <text
                  x={geometries.x0 + size / 2}
                  y={geometries.y0 + size / 2}
                  textAnchor="middle"
                  dominantBaseline="middle"
                  className="fill-amber-600 dark:fill-amber-400 font-mono text-lg font-black"
                >
                  c² = {formatNumber(c * c, 2)}
                </text>
              </g>
            )}

            {/* 4 Congruent Right Triangles Translating Smoothly */}
            {[geometries.t1, geometries.t2, geometries.t3, geometries.t4].map((tri, idx) => (
              <polygon
                key={idx}
                points={tri.points}
                transform={`translate(${tri.dx}, ${tri.dy})`}
                className={`${tri.color} transition-transform duration-150 ease-out`}
                strokeWidth="1.5"
                strokeLinejoin="round"
              />
            ))}
          </svg>

          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-3 text-center max-w-md">
            Slide between <strong>0%</strong> and <strong>100%</strong>: because none of the 4 colored triangles change size, the remaining white/highlighted space in both configurations has equal area (<strong className="text-zinc-800 dark:text-zinc-200 font-mono">a² + b² = c²</strong>).
          </p>
        </div>
      </div>
    </section>
  );
};

