import React, { useDeferredValue, useState, useMemo } from 'react';
import { solveCoordinateDistance, formatNumber } from '../../utils/pythagorasMath';
import { t } from '../../utils/i18n';
import { MapPin, Copy, Check } from 'lucide-react';

interface CoordinateDistanceSolverProps {
  locale?: string;
}

export const CoordinateDistanceSolver: React.FC<CoordinateDistanceSolverProps> = ({ locale = 'en' }) => {
  const [x1, setX1] = useState<string>('1');
  const [y1, setY1] = useState<string>('2');
  const [x2, setX2] = useState<string>('5');
  const [y2, setY2] = useState<string>('6');
  const [copied, setCopied] = useState<boolean>(false);
  const dx1 = useDeferredValue(x1);
  const dy1 = useDeferredValue(y1);
  const dx2 = useDeferredValue(x2);
  const dy2 = useDeferredValue(y2);

  const result = useMemo(() => {
    const px1 = parseFloat(dx1);
    const py1 = parseFloat(dy1);
    const px2 = parseFloat(dx2);
    const py2 = parseFloat(dy2);
    if (isNaN(px1) || isNaN(py1) || isNaN(px2) || isNaN(py2)) return null;
    return solveCoordinateDistance(px1, py1, px2, py2, 4);
  }, [dx1, dy1, dx2, dy2]);

  const handleCopySteps = () => {
    if (!result) return;
    const text = result.steps
      .map(s => `${s.title}\nFormula: ${s.formula}\nSubstitution: ${s.substitution}\nCalculation: ${s.calculation}\nResult: ${s.result}`)
      .join('\n\n');
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="calc-container space-y-6">
      <div role="status" aria-live="polite" aria-atomic="true" className="sr-only">
        {result
          ? `Distance updated: ${formatNumber(result.distance, 4)}. Exact form: ${result.exactRadical?.formatted}.`
          : 'Enter valid coordinate points.'}
      </div>
      <div className="p-6 rounded-2xl bg-white/70 dark:bg-zinc-900/70 border border-zinc-200/80 dark:border-zinc-800/80 shadow-sm backdrop-blur-md">
        <div className="flex items-center gap-2 mb-2">
          <MapPin className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
          <h3 className="text-lg font-bold text-zinc-900 dark:text-zinc-100">
            {t(locale, 'distance.title')}
          </h3>
        </div>
        <p className="text-sm text-zinc-600 dark:text-zinc-400 mb-6">
          {t(locale, 'distance.subtitle')}
        </p>

        {/* Inputs */}
        <span id="coord-solver-help" className="sr-only">Enter finite 2D coordinates including negatives or decimals.</span>
        <div className="calc-cq-inputs-2 mb-6">
          <div className="p-4 rounded-xl bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200 dark:border-zinc-700">
            <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider block mb-3">
              {t(locale, 'distance.point1')}
            </span>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="cd-x1" className="block text-[11px] font-semibold text-zinc-500 mb-1">x₁</label>
                <input
                  id="cd-x1"
                  type="number"
                  value={x1}
                  aria-describedby="coord-solver-help"
                  aria-invalid={x1.trim() === '' || isNaN(parseFloat(x1))}
                  onChange={(e) => setX1(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-white dark:bg-zinc-850 border border-zinc-200 dark:border-zinc-700 font-mono text-sm focus:ring-2 focus:ring-indigo-500"
                  placeholder="1"
                />
              </div>
              <div>
                <label htmlFor="cd-y1" className="block text-[11px] font-semibold text-zinc-500 mb-1">y₁</label>
                <input
                  id="cd-y1"
                  type="number"
                  value={y1}
                  aria-describedby="coord-solver-help"
                  aria-invalid={y1.trim() === '' || isNaN(parseFloat(y1))}
                  onChange={(e) => setY1(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-white dark:bg-zinc-850 border border-zinc-200 dark:border-zinc-700 font-mono text-sm focus:ring-2 focus:ring-indigo-500"
                  placeholder="2"
                />
              </div>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200 dark:border-zinc-700">
            <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider block mb-3">
              {t(locale, 'distance.point2')}
            </span>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="cd-x2" className="block text-[11px] font-semibold text-zinc-500 mb-1">x₂</label>
                <input
                  id="cd-x2"
                  type="number"
                  value={x2}
                  aria-describedby="coord-solver-help"
                  aria-invalid={x2.trim() === '' || isNaN(parseFloat(x2))}
                  onChange={(e) => setX2(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-white dark:bg-zinc-850 border border-zinc-200 dark:border-zinc-700 font-mono text-sm focus:ring-2 focus:ring-emerald-500"
                  placeholder="5"
                />
              </div>
              <div>
                <label htmlFor="cd-y2" className="block text-[11px] font-semibold text-zinc-500 mb-1">y₂</label>
                <input
                  id="cd-y2"
                  type="number"
                  value={y2}
                  aria-describedby="coord-solver-help"
                  aria-invalid={y2.trim() === '' || isNaN(parseFloat(y2))}
                  onChange={(e) => setY2(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-white dark:bg-zinc-850 border border-zinc-200 dark:border-zinc-700 font-mono text-sm focus:ring-2 focus:ring-emerald-500"
                  placeholder="6"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Results */}
        {result && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="p-5 rounded-xl bg-gradient-to-br from-indigo-50 to-indigo-100/50 dark:from-indigo-950/40 dark:to-zinc-900 border border-indigo-200/80 dark:border-indigo-800/60">
                <span className="text-xs uppercase tracking-wider font-bold text-indigo-700 dark:text-indigo-300">
                  {t(locale, 'distance.distance')} (d)
                </span>
                <div className="text-3xl font-extrabold text-zinc-900 dark:text-white font-mono mt-2">
                  {formatNumber(result.distance, 4)}
                </div>
                <div className="text-xs text-indigo-800 dark:text-indigo-300 mt-1 font-semibold">
                  {t(locale, 'calc.exact_radical')}: {result.exactRadical?.formatted}
                </div>
              </div>

              <div className="p-5 rounded-xl bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200/80 dark:border-zinc-700/80">
                <span className="text-xs uppercase tracking-wider font-bold text-zinc-500">
                  {t(locale, 'distance.midpoint')}
                </span>
                <div className="text-2xl font-bold text-zinc-900 dark:text-zinc-100 font-mono mt-2">
                  ({formatNumber(result.midpoint.x, 2)}, {formatNumber(result.midpoint.y, 2)})
                </div>
                <div className="text-xs text-zinc-500 mt-1">
                  M = ((x₁+x₂)/2, (y₁+y₂)/2)
                </div>
              </div>

              <div className="p-5 rounded-xl bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200/80 dark:border-zinc-700/80">
                <span className="text-xs uppercase tracking-wider font-bold text-zinc-500">
                  {t(locale, 'distance.slope')}
                </span>
                <div className="text-2xl font-bold text-zinc-900 dark:text-zinc-100 font-mono mt-2">
                  {result.slope !== null ? formatNumber(result.slope, 4) : 'Undefined'}
                </div>
                <div className="text-xs text-zinc-500 mt-1 font-mono">
                  Δx = {result.dx}, Δy = {result.dy}
                </div>
              </div>
            </div>

            {/* Steps Breakdown */}
            <div className="p-5 rounded-xl bg-zinc-50/80 dark:bg-zinc-850/60 border border-zinc-200/80 dark:border-zinc-700/80">
              <div className="flex items-center justify-between mb-4">
                <h4 className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
                  {t(locale, 'distance.steps_title')}
                </h4>
                <button
                  type="button"
                  onClick={handleCopySteps}
                  className="flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-medium bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-700 transition-all shadow-sm"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copied ? t(locale, 'calc.copied_steps') : t(locale, 'calc.copy_steps')}</span>
                </button>
              </div>

              <div className="space-y-3">
                {result.steps.map((st, i) => (
                  <div key={i} className="p-3.5 rounded-lg bg-white dark:bg-zinc-900 border border-zinc-200/60 dark:border-zinc-800">
                    <p className="text-xs font-bold text-indigo-600 dark:text-indigo-400 mb-1">{st.title}</p>
                    <p className="text-xs font-mono text-zinc-700 dark:text-zinc-300">{st.formula}</p>
                    <p className="text-xs font-mono text-zinc-500 dark:text-zinc-400 mt-0.5">{st.substitution}</p>
                    <p className="text-xs font-bold text-zinc-900 dark:text-zinc-100 mt-1 font-mono">{st.result}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

