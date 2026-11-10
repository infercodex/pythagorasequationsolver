import React, { useState } from 'react';
import { Layers, ArrowRight, RotateCw, Check } from 'lucide-react';
import { t } from '../utils/i18n';

interface InteractiveProofVisualizerProps {
  locale?: string;
}

export const InteractiveProofVisualizer: React.FC<InteractiveProofVisualizerProps> = ({ locale = 'en' }) => {
  const [mode, setMode] = useState<'hypotenuse' | 'legs'>('hypotenuse');
  const [a, setA] = useState<number>(3);
  const [b, setB] = useState<number>(4);

  // Scaled coordinates for a 360x360 SVG
  const total = a + b;
  const size = 320;
  const scale = size / total;

  const sA = a * scale;
  const sB = b * scale;
  const c = Math.sqrt(a * a + b * b);

  return (
    <div className="p-6 md:p-8 rounded-3xl bg-white/80 dark:bg-zinc-900/80 border border-zinc-200/80 dark:border-zinc-800/80 shadow-xl backdrop-blur-xl space-y-6 hover-gradient-card">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 text-xs font-bold uppercase tracking-wider mb-2">
            <Layers className="w-3.5 h-3.5" />
            <span>{t(locale, 'proof.title')}</span>
          </div>
          <h3 className="text-xl font-black text-zinc-900 dark:text-white">
            {t(locale, 'proof.title')}
          </h3>
          <p className="text-xs text-zinc-500 mt-1">
            {t(locale, 'proof.subtitle')}
          </p>
        </div>

        {/* State Toggle Buttons */}
        <div className="flex items-center p-1 rounded-xl bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 shrink-0">
          <button
            type="button"
            onClick={() => setMode('hypotenuse')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              mode === 'hypotenuse'
                ? 'bg-white dark:bg-zinc-900 text-indigo-600 dark:text-indigo-400 shadow-sm font-bold'
                : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
            }`}
          >
            {t(locale, 'proof.c_squared')}
          </button>
          <button
            type="button"
            onClick={() => setMode('legs')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              mode === 'legs'
                ? 'bg-white dark:bg-zinc-900 text-emerald-600 dark:text-emerald-400 shadow-sm font-bold'
                : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
            }`}
          >
            {t(locale, 'proof.ab_squared')}
          </button>
        </div>
      </div>

      {/* Interactive Controls & Canvas Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        {/* Controls Column (4 cols) */}
        <div className="lg:col-span-5 space-y-5">
          <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-850 border border-zinc-200 dark:border-zinc-750 space-y-4">
            <span className="text-xs font-bold uppercase tracking-wider text-zinc-500 block">
              {t(locale, 'calc.presets')}
            </span>
            <div>
              <div className="flex justify-between text-xs font-mono font-semibold mb-1">
                <label htmlFor="proof-interactive-slider-a" className="text-indigo-600 dark:text-indigo-400 cursor-pointer">
                  {t(locale, 'proof.slider_a')} = {a}
                </label>
                <span id="proof-slider-a-help" className="text-zinc-400">a² = {a * a}</span>
              </div>
              <input
                id="proof-interactive-slider-a"
                type="range"
                min="2"
                max="6"
                step="0.5"
                value={a}
                aria-label="Adjust length of Leg a"
                aria-describedby="proof-slider-a-help"
                aria-valuemin={2}
                aria-valuemax={6}
                aria-valuenow={a}
                onChange={(e) => setA(parseFloat(e.target.value))}
                className="w-full accent-indigo-600 cursor-pointer"
              />
            </div>
            <div>
              <div className="flex justify-between text-xs font-mono font-semibold mb-1">
                <label htmlFor="proof-interactive-slider-b" className="text-emerald-600 dark:text-emerald-400 cursor-pointer">
                  {t(locale, 'proof.slider_b')} = {b}
                </label>
                <span id="proof-slider-b-help" className="text-zinc-400">b² = {b * b}</span>
              </div>
              <input
                id="proof-interactive-slider-b"
                type="range"
                min="2"
                max="6"
                step="0.5"
                value={b}
                aria-label="Adjust length of Leg b"
                aria-describedby="proof-slider-b-help"
                aria-valuemin={2}
                aria-valuemax={6}
                aria-valuenow={b}
                onChange={(e) => setB(parseFloat(e.target.value))}
                className="w-full accent-emerald-600 cursor-pointer"
              />
            </div>
          </div>

          {/* Algebraic Explanation */}
          <div className="p-4 rounded-2xl bg-indigo-50/70 dark:bg-indigo-950/40 border border-indigo-200/80 dark:border-indigo-800/60 text-xs space-y-2">
            <p className="font-bold text-indigo-950 dark:text-indigo-200">
              {mode === 'hypotenuse'
                ? 'Arrangement 1: The Hypotenuse Square (c²)'
                : 'Arrangement 2: The Two Leg Squares (a² and b²)'}
            </p>
            <p className="text-indigo-800 dark:text-indigo-300 leading-relaxed font-mono">
              Total Square Area = (a + b)² = ({a} + {b})² = {(a + b) ** 2}
            </p>
            <p className="text-indigo-800 dark:text-indigo-300 leading-relaxed">
              {mode === 'hypotenuse' ? (
                <>
                  The 4 corner triangles consume 4 × (½ · {a} · {b}) = {2 * a * b}. The inner tilted square has area{' '}
                  <strong className="text-amber-600 dark:text-amber-400 font-mono">c² = {c * c}</strong>.
                </>
              ) : (
                <>
                  The 4 triangles are paired into two rectangles of area {a * b} each. The uncovered areas form{' '}
                  <strong className="text-indigo-600 dark:text-indigo-400 font-mono">a² = {a * a}</strong> and{' '}
                  <strong className="text-emerald-600 dark:text-emerald-400 font-mono">b² = {b * b}</strong>.
                </>
              )}
            </p>
            <p className="font-bold text-zinc-900 dark:text-white pt-1">
              Conclusion: Unshaded Area 1 = Unshaded Area 2  ⇒  c² = a² + b²
            </p>
          </div>
        </div>

        {/* SVG Visualization Canvas (7 cols) */}
        <div className="lg:col-span-7 flex justify-center">
          <div className="relative w-full max-w-[360px] aspect-square rounded-2xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 p-4 shadow-inner flex items-center justify-center">
            <svg
              viewBox={`0 0 ${size} ${size}`}
              className="w-full h-full select-none"
              xmlns="http://www.w3.org/2000/svg"
            >
              {/* Outer square border */}
              <rect
                x="0"
                y="0"
                width={size}
                height={size}
                fill="none"
                stroke="currentColor"
                className="text-zinc-300 dark:text-zinc-700"
                strokeWidth="2"
              />

              {mode === 'hypotenuse' ? (
                /* Arrangement 1: 4 Triangles in corners, c^2 in center */
                <g className="transition-all duration-300">
                  {/* Center square c^2 */}
                  <polygon
                    points={`${sA},0 ${size},${sA} ${sB},${size} 0,${sB}`}
                    fill="#f59e0b"
                    fillOpacity="0.25"
                    stroke="#f59e0b"
                    strokeWidth="2"
                  />
                  <text
                    x={size / 2}
                    y={size / 2 + 5}
                    textAnchor="middle"
                    className="text-sm font-black fill-amber-700 dark:fill-amber-300 font-mono"
                  >
                    c² = {c * c}
                  </text>

                  {/* Triangle 1: Top-left (0,0) -> (sA,0) -> (0,sB) */}
                  <polygon points={`0,0 ${sA},0 0,${sB}`} fill="#6366f1" fillOpacity="0.4" stroke="#6366f1" strokeWidth="1.5" />
                  {/* Triangle 2: Top-right (sA,0) -> (size,0) -> (size,sA) */}
                  <polygon points={`${sA},0 ${size},0 ${size},${sA}`} fill="#6366f1" fillOpacity="0.4" stroke="#6366f1" strokeWidth="1.5" />
                  {/* Triangle 3: Bottom-right (size,sA) -> (size,size) -> (sB,size) */}
                  <polygon points={`${size},${sA} ${size},${size} ${sB},${size}`} fill="#6366f1" fillOpacity="0.4" stroke="#6366f1" strokeWidth="1.5" />
                  {/* Triangle 4: Bottom-left (0,sB) -> (sB,size) -> (0,size) */}
                  <polygon points={`0,${sB} ${sB},${size} 0,${size}`} fill="#6366f1" fillOpacity="0.4" stroke="#6366f1" strokeWidth="1.5" />
                </g>
              ) : (
                /* Arrangement 2: Two squares a^2 and b^2 with 4 triangles grouped */
                <g className="transition-all duration-300">
                  {/* Square a^2 (Top-left) */}
                  <rect
                    x="0"
                    y="0"
                    width={sA}
                    height={sA}
                    fill="#6366f1"
                    fillOpacity="0.25"
                    stroke="#6366f1"
                    strokeWidth="2"
                  />
                  <text
                    x={sA / 2}
                    y={sA / 2 + 4}
                    textAnchor="middle"
                    className="text-xs font-black fill-indigo-700 dark:fill-indigo-300 font-mono"
                  >
                    a² = {a * a}
                  </text>

                  {/* Square b^2 (Bottom-right) */}
                  <rect
                    x={sA}
                    y={sA}
                    width={sB}
                    height={sB}
                    fill="#10b981"
                    fillOpacity="0.25"
                    stroke="#10b981"
                    strokeWidth="2"
                  />
                  <text
                    x={sA + sB / 2}
                    y={sA + sB / 2 + 4}
                    textAnchor="middle"
                    className="text-xs font-black fill-emerald-700 dark:fill-emerald-300 font-mono"
                  >
                    b² = {b * b}
                  </text>

                  {/* Rectangle 1 (Top-right: width sB, height sA split diagonally) */}
                  <polygon points={`${sA},0 ${size},0 ${sA},${sA}`} fill="#a855f7" fillOpacity="0.35" stroke="#a855f7" strokeWidth="1" />
                  <polygon points={`${size},0 ${size},${sA} ${sA},${sA}`} fill="#a855f7" fillOpacity="0.35" stroke="#a855f7" strokeWidth="1" />

                  {/* Rectangle 2 (Bottom-left: width sA, height sB split diagonally) */}
                  <polygon points={`0,${sA} ${sA},${sA} 0,${size}`} fill="#a855f7" fillOpacity="0.35" stroke="#a855f7" strokeWidth="1" />
                  <polygon points={`${sA},${sA} ${sA},${size} 0,${size}`} fill="#a855f7" fillOpacity="0.35" stroke="#a855f7" strokeWidth="1" />
                </g>
              )}
            </svg>
          </div>
        </div>
      </div>
    </div>
  );
};
