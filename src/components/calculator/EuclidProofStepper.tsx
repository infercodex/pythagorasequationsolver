import React, { startTransition, useState } from 'react';
import { t } from '../../utils/i18n';
import { ChevronLeft, ChevronRight, Compass } from 'lucide-react';

interface EuclidProofStepperProps {
  locale?: string;
}

const STEP_NOTES = [
  'Given right-angled triangle △ABC (∠ACB = 90°), construct exterior squares on all three sides: BC² = CBHK (area a²), AC² = ACGF (area b²), and hypotenuse AB² = ABED (area c²).',
  'Drop altitude CLM perpendicular from the right-angle vertex C through hypotenuse AB to opposite edge DE. This splits c² into two rectangles: left rectangle ALMD and right rectangle LBEM.',
  'Connect segments FB and CD. In △FAB and △CAD: FA = CA, AB = AD, and ∠FAB = 90° + ∠CAB = ∠CAD. By SAS congruence, △FAB ≅ △CAD. Because G–C–B is straight (90° + 90°) and CLM ∥ AD, shearing gives Area(ACGF) = 2·Area(△FAB) = 2·Area(△CAD) = Area(ALMD) = b².',
  'Connect segments KA and CE. Symmetrically, △KBA ≅ △CBE by SAS (KB = CB, BA = BE, ∠KBA = 90° + ∠CBA = ∠CBE). Using parallels KB ∥ CH and CLM ∥ BE, Area(CBHK) = 2·Area(△KBA) = 2·Area(△CBE) = Area(LBEM) = a².',
  'Finally, adding the two non-overlapping rectangles inside ABED yields Area(ABED) = Area(ALMD) + Area(LBEM) = b² + a², completing Euclid’s purely geometric proof without ratios or numbers.',
];

// Exact 3:4:5 geometry coordinates scaled by 24:
// A = (135, 220), B = (255, 220), c = 120, b = 96, a = 72
// C = (211.8, 162.4)
const PTS = {
  A: { x: 135, y: 220 },
  B: { x: 255, y: 220 },
  C: { x: 211.8, y: 162.4 },
  D: { x: 135, y: 340 },
  E: { x: 255, y: 340 },
  L: { x: 211.8, y: 220 },
  M: { x: 211.8, y: 340 },
  F: { x: 77.4, y: 143.2 },
  G: { x: 154.2, y: 85.6 },
  H: { x: 269.4, y: 119.2 },
  K: { x: 312.6, y: 176.8 },
};

const poly = (...keys: Array<keyof typeof PTS>) =>
  keys.map((k) => `${PTS[k].x},${PTS[k].y}`).join(' ');

export const EuclidProofStepper: React.FC<EuclidProofStepperProps> = ({
  locale = 'en',
}) => {
  const [stepIndex, setStepIndex] = useState<number>(0);

  const stepKeys = [
    'wave.euclid.s1',
    'wave.euclid.s2',
    'wave.euclid.s3',
    'wave.euclid.s4',
    'wave.euclid.s5',
  ] as const;

  return (
    <section
      id="euclid-stepper"
      aria-labelledby="euclid-stepper-heading"
      className="calc-container p-6 md:p-8 rounded-3xl glass-panel shadow-xl space-y-6"
    >
      <div role="status" aria-live="polite" aria-atomic="true" className="sr-only">
        {`Step ${stepIndex + 1} of ${stepKeys.length}: ${t(locale, stepKeys[stepIndex])}. ${STEP_NOTES[stepIndex]}`}
      </div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 text-xs font-bold uppercase tracking-wider mb-2">
            <Compass className="w-3.5 h-3.5" />
            <span>{t(locale, 'wave.euclid.badge')}</span>
          </span>
          <h2
            id="euclid-stepper-heading"
            className="text-xl sm:text-2xl font-black text-zinc-900 dark:text-white"
          >
            {t(locale, stepKeys[stepIndex])}
          </h2>
        </div>

        {/* Step Navigation Buttons */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            disabled={stepIndex === 0}
            onClick={() => startTransition(() => setStepIndex((i) => Math.max(0, i - 1)))}
            className="px-3.5 py-2 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-xs font-bold text-zinc-700 dark:text-zinc-200 inline-flex items-center gap-1 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>{t(locale, 'wave.euclid.prev')}</span>
          </button>
          <button
            type="button"
            disabled={stepIndex === stepKeys.length - 1}
            onClick={() => startTransition(() => setStepIndex((i) => Math.min(stepKeys.length - 1, i + 1)))}
            className="btn-gradient-hover px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold inline-flex items-center gap-1 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed shadow-md"
          >
            <span>{t(locale, 'wave.euclid.next')}</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Interactive Step Selector Pills */}
      <div className="grid grid-cols-5 gap-2">
        {stepKeys.map((key, idx) => (
          <button
            key={key}
            type="button"
            aria-pressed={stepIndex === idx}
            onClick={() => startTransition(() => setStepIndex(idx))}
            className={`py-2 px-2 rounded-xl text-xs font-mono font-bold transition-all cursor-pointer border ${stepIndex === idx
                ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                : 'bg-zinc-100 dark:bg-zinc-800/80 text-zinc-600 dark:text-zinc-300 border-zinc-200 dark:border-zinc-700 hover:bg-zinc-200 dark:hover:bg-zinc-700'
              }`}
          >
            Step {idx + 1}
          </button>
        ))}
      </div>

      <div className="calc-cq-split-even">
        {/* Interactive Windmill SVG */}
        <div className="svg-stage-square p-4 rounded-2xl bg-zinc-50/90 dark:bg-zinc-950/70 border border-zinc-200/80 dark:border-zinc-800/80 flex items-center justify-center">
          <svg
            viewBox="30 60 330 305"
            className="w-full h-auto max-w-[440px]"
            role="img"
            aria-label="Euclid Proposition 47 Windmill diagram showing squares on sides a, b, c and congruent shear triangles"
          >
            {/* Base Squares */}
            {/* Left Leg Square ACGF (b^2) */}
            <polygon
              points={poly('A', 'C', 'G', 'F')}
              className={
                stepIndex === 2 || stepIndex === 4
                  ? 'fill-indigo-500/25 stroke-indigo-600 dark:stroke-indigo-400'
                  : 'fill-indigo-500/10 stroke-indigo-500/70'
              }
              strokeWidth={stepIndex === 2 || stepIndex === 4 ? 2.5 : 1.5}
            />

            {/* Right Leg Square CBHK (a^2) */}
            <polygon
              points={poly('C', 'B', 'K', 'H')}
              className={
                stepIndex === 3 || stepIndex === 4
                  ? 'fill-emerald-500/25 stroke-emerald-600 dark:stroke-emerald-400'
                  : 'fill-emerald-500/10 stroke-emerald-500/70'
              }
              strokeWidth={stepIndex === 3 || stepIndex === 4 ? 2.5 : 1.5}
            />

            {/* Hypotenuse Square Left Rectangle ALMD */}
            <polygon
              points={poly('A', 'L', 'M', 'D')}
              className={
                stepIndex === 2 || stepIndex === 4
                  ? 'fill-indigo-500/25 stroke-indigo-600 dark:stroke-indigo-400'
                  : 'fill-zinc-400/10 stroke-zinc-500/70'
              }
              strokeWidth={stepIndex === 2 || stepIndex === 4 ? 2.2 : 1.4}
            />

            {/* Hypotenuse Square Right Rectangle LBEM */}
            <polygon
              points={poly('L', 'B', 'E', 'M')}
              className={
                stepIndex === 3 || stepIndex === 4
                  ? 'fill-emerald-500/25 stroke-emerald-600 dark:stroke-emerald-400'
                  : 'fill-zinc-400/10 stroke-zinc-500/70'
              }
              strokeWidth={stepIndex === 3 || stepIndex === 4 ? 2.2 : 1.4}
            />

            {/* Altitude CLM dividing c^2 (Steps >= 1) */}
            {stepIndex >= 1 && (
              <line
                x1={PTS.C.x}
                y1={PTS.C.y}
                x2={PTS.M.x}
                y2={PTS.M.y}
                className="stroke-amber-500"
                strokeWidth={2.25}
                strokeDasharray="5 3"
              />
            )}

            {/* Step 3: Left Congruent Triangles △FAB ≅ △CAD */}
            {stepIndex === 2 && (
              <>
                <polygon
                  points={poly('F', 'A', 'B')}
                  className="fill-purple-500/35 stroke-purple-600 dark:stroke-purple-400"
                  strokeWidth={2.2}
                />
                <polygon
                  points={poly('C', 'A', 'D')}
                  className="fill-indigo-500/35 stroke-indigo-600 dark:stroke-indigo-400"
                  strokeWidth={2.2}
                />
                <line
                  x1={PTS.F.x}
                  y1={PTS.F.y}
                  x2={PTS.B.x}
                  y2={PTS.B.y}
                  className="stroke-purple-600"
                  strokeWidth={2}
                />
                <line
                  x1={PTS.C.x}
                  y1={PTS.C.y}
                  x2={PTS.D.x}
                  y2={PTS.D.y}
                  className="stroke-indigo-600"
                  strokeWidth={2}
                />
              </>
            )}

            {/* Step 4: Right Congruent Triangles △KBA ≅ △CBE */}
            {stepIndex === 3 && (
              <>
                <polygon
                  points={poly('K', 'B', 'A')}
                  className="fill-teal-500/35 stroke-teal-600 dark:stroke-teal-400"
                  strokeWidth={2.2}
                />
                <polygon
                  points={poly('C', 'B', 'E')}
                  className="fill-emerald-500/35 stroke-emerald-600 dark:stroke-emerald-400"
                  strokeWidth={2.2}
                />
                <line
                  x1={PTS.K.x}
                  y1={PTS.K.y}
                  x2={PTS.A.x}
                  y2={PTS.A.y}
                  className="stroke-teal-600"
                  strokeWidth={2}
                />
                <line
                  x1={PTS.C.x}
                  y1={PTS.C.y}
                  x2={PTS.E.x}
                  y2={PTS.E.y}
                  className="stroke-emerald-600"
                  strokeWidth={2}
                />
              </>
            )}

            {/* Central Right Triangle △ABC */}
            <polygon
              points={poly('A', 'B', 'C')}
              className="fill-zinc-900/10 dark:fill-white/10 stroke-zinc-900 dark:stroke-white"
              strokeWidth={2.5}
            />

            {/* Area Labels */}
            <text
              x={145}
              y={142}
              textAnchor="middle"
              className="fill-indigo-700 dark:fill-indigo-300 text-xs font-mono font-black"
            >
              b²
            </text>
            <text
              x={262}
              y={152}
              textAnchor="middle"
              className="fill-emerald-700 dark:fill-emerald-300 text-xs font-mono font-black"
            >
              a²
            </text>
            <text
              x={173}
              y={285}
              textAnchor="middle"
              className="fill-indigo-700 dark:fill-indigo-300 text-[11px] font-mono font-bold"
            >
              ALMD (b²)
            </text>
            <text
              x={233}
              y={285}
              textAnchor="middle"
              className="fill-emerald-700 dark:fill-emerald-300 text-[11px] font-mono font-bold"
            >
              LBEM (a²)
            </text>

            {/* Vertex Labels */}
            {[
              { k: 'A' as const, dx: -12, dy: 4 },
              { k: 'B' as const, dx: 10, dy: 4 },
              { k: 'C' as const, dx: 0, dy: -10 },
              { k: 'D' as const, dx: -10, dy: 12 },
              { k: 'E' as const, dx: 10, dy: 12 },
              { k: 'F' as const, dx: -12, dy: 0 },
              { k: 'G' as const, dx: -8, dy: -8 },
              { k: 'H' as const, dx: 8, dy: -8 },
              { k: 'K' as const, dx: 12, dy: 0 },
              { k: 'L' as const, dx: 7, dy: -5 },
              { k: 'M' as const, dx: 0, dy: 14 },
            ].map(({ k, dx, dy }) => (
              <text
                key={k}
                x={PTS[k].x + dx}
                y={PTS[k].y + dy}
                textAnchor="middle"
                className="fill-zinc-700 dark:fill-zinc-300 text-[10px] font-mono font-bold"
              >
                {k}
              </text>
            ))}
          </svg>
        </div>

        {/* Geometric Explanation Card */}
        <div className="derivation-contain space-y-4">
          <div className="p-5 rounded-2xl bg-zinc-50/90 dark:bg-zinc-900/70 border border-zinc-200/80 dark:border-zinc-800 space-y-3">
            <div className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
              Proposition I.47 — Step {stepIndex + 1} / {stepKeys.length}
            </div>
            <p className="text-sm text-zinc-700 dark:text-zinc-200 leading-relaxed">
              {STEP_NOTES[stepIndex]}
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-indigo-50/70 dark:bg-indigo-950/30 border border-indigo-200/80 dark:border-indigo-800/60 font-mono text-xs space-y-1.5 text-zinc-800 dark:text-zinc-200">
            <div>Area(ACGF) = Area(ALMD) = b²</div>
            <div>Area(CBHK) = Area(LBEM) = a²</div>
            <div className="pt-1 border-t border-indigo-200/70 dark:border-indigo-800/60 font-bold text-indigo-700 dark:text-indigo-300">
              Area(ABED) = ALMD + LBEM = a² + b² = c²
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

