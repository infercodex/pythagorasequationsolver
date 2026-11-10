import React, { useDeferredValue, useState, useMemo } from 'react';
import { solve3DPythagoras, formatNumber } from '../../utils/pythagorasMath';
import { t } from '../../utils/i18n';
import { Box, Copy, Check, ArrowRight } from 'lucide-react';

interface Pythagoras3DSolverProps {
  locale?: string;
}

export const Pythagoras3DSolver: React.FC<Pythagoras3DSolverProps> = ({ locale = 'en' }) => {
  const [length, setLength] = useState<string>('4');
  const [width, setWidth] = useState<string>('3');
  const [height, setHeight] = useState<string>('12');
  const [unit, setUnit] = useState<string>('cm');
  const [copied, setCopied] = useState<boolean>(false);
  const dLength = useDeferredValue(length);
  const dWidth = useDeferredValue(width);
  const dHeight = useDeferredValue(height);

  const result = useMemo(() => {
    const l = parseFloat(dLength);
    const w = parseFloat(dWidth);
    const h = parseFloat(dHeight);
    if (!l || !w || !h || l < 0 || w < 0 || h < 0) return null;
    try {
      return solve3DPythagoras(l, w, h, unit, 4);
    } catch {
      return null;
    }
  }, [dLength, dWidth, dHeight, unit]);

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
          ? `3D space diagonal updated: ${formatNumber(result.spaceDiagonal, 4)} ${result.unit}`
          : 'Enter positive 3D box dimensions.'}
      </div>
      <div className="p-6 rounded-2xl bg-white/70 dark:bg-zinc-900/70 border border-zinc-200/80 dark:border-zinc-800/80 shadow-sm backdrop-blur-md">
        <div className="flex items-center gap-2 mb-2">
          <Box className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
          <h3 className="text-lg font-bold text-zinc-900 dark:text-zinc-100">
            {t(locale, 'solver3d.title')}
          </h3>
        </div>
        <p className="text-sm text-zinc-600 dark:text-zinc-400 mb-6">
          {t(locale, 'solver3d.subtitle')}
        </p>

        {/* Inputs */}
        <span id="solver3d-help" className="sr-only">Enter length, width, and height dimensions greater than zero.</span>
        <div className="calc-cq-inputs-2 mb-6">
          <div>
            <label htmlFor="s3d-length" className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400 uppercase tracking-wider mb-1.5">
              {t(locale, 'solver3d.length')}
            </label>
            <input
              id="s3d-length"
              type="number"
              value={length}
              aria-describedby="solver3d-help"
              aria-invalid={!length || parseFloat(length) < 0}
              onChange={(e) => setLength(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-zinc-100 font-mono text-base focus:ring-2 focus:ring-indigo-500/50"
              placeholder="e.g. 4"
            />
          </div>
          <div>
            <label htmlFor="s3d-width" className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400 uppercase tracking-wider mb-1.5">
              {t(locale, 'solver3d.width')}
            </label>
            <input
              id="s3d-width"
              type="number"
              value={width}
              aria-describedby="solver3d-help"
              aria-invalid={!width || parseFloat(width) < 0}
              onChange={(e) => setWidth(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-zinc-100 font-mono text-base focus:ring-2 focus:ring-indigo-500/50"
              placeholder="e.g. 3"
            />
          </div>
          <div>
            <label htmlFor="s3d-height" className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400 uppercase tracking-wider mb-1.5">
              {t(locale, 'solver3d.height')}
            </label>
            <input
              id="s3d-height"
              type="number"
              value={height}
              aria-describedby="solver3d-help"
              aria-invalid={!height || parseFloat(height) < 0}
              onChange={(e) => setHeight(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-zinc-100 font-mono text-base focus:ring-2 focus:ring-indigo-500/50"
              placeholder="e.g. 12"
            />
          </div>
          <div>
            <label htmlFor="s3d-unit" className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400 uppercase tracking-wider mb-1.5">
              {t(locale, 'calc.unit')}
            </label>
            <select
              id="s3d-unit"
              value={unit}
              onChange={(e) => setUnit(e.target.value)}
              aria-label="3D Unit of measurement"
              aria-describedby="solver3d-help"
              className="w-full px-4 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-zinc-100 text-sm focus:ring-2 focus:ring-indigo-500/50"
            >
              <option value="">Dimensionless</option>
              <option value="cm">cm (centimeter)</option>
              <option value="m">m (meter)</option>
              <option value="in">in (inch)</option>
              <option value="ft">ft (feet)</option>
              <option value="mm">mm (millimeter)</option>
              <option value="yd">yd (yard)</option>
            </select>
          </div>
        </div>

        {/* Results */}
        {result && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-5 rounded-xl bg-gradient-to-br from-indigo-50 to-indigo-100/50 dark:from-indigo-950/40 dark:to-zinc-900 border border-indigo-200/80 dark:border-indigo-800/60">
                <span className="text-xs uppercase tracking-wider font-bold text-indigo-700 dark:text-indigo-300">
                  {t(locale, 'solver3d.space_diag')}
                </span>
                <div className="text-3xl font-extrabold text-zinc-900 dark:text-white font-mono mt-2">
                  {formatNumber(result.spaceDiagonal, 4)} {result.unit}
                </div>
                <div className="text-xs text-indigo-800 dark:text-indigo-300 mt-1 font-semibold">
                  {t(locale, 'calc.exact_radical')}: {result.exactRadicalSpace?.formatted} {result.unit}
                </div>
              </div>

              <div className="p-5 rounded-xl bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200/80 dark:border-zinc-700/80">
                <span className="text-xs uppercase tracking-wider font-bold text-zinc-500">
                  {t(locale, 'solver3d.base_diag')}
                </span>
                <div className="text-2xl font-bold text-zinc-900 dark:text-zinc-100 font-mono mt-2">
                  {formatNumber(result.baseDiagonalXY, 4)} {result.unit}
                </div>
                <div className="text-xs text-zinc-500 mt-1">
                  {length} × {width}
                </div>
              </div>
            </div>

            {/* Step-by-Step Breakdown */}
            <div className="p-5 rounded-xl bg-zinc-50/80 dark:bg-zinc-850/60 border border-zinc-200/80 dark:border-zinc-700/80">
              <div className="flex items-center justify-between mb-4">
                <h4 className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
                  {t(locale, 'solver3d.steps_title')}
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

              <div className="space-y-4">
                {result.steps.map((st, i) => (
                  <div key={i} className="p-3.5 rounded-lg bg-white dark:bg-zinc-900 border border-zinc-200/60 dark:border-zinc-800">
                    <p className="text-xs font-bold text-indigo-600 dark:text-indigo-400 mb-1">{st.title}</p>
                    <p className="text-xs font-mono text-zinc-700 dark:text-zinc-300">{st.formula}</p>
                    <p className="text-xs font-mono text-zinc-500 dark:text-zinc-400 mt-0.5">{st.substitution}</p>
                    <p className="text-xs font-bold text-zinc-900 dark:text-zinc-100 mt-1 font-mono">{st.result}</p>
                    {st.note && <p className="text-[11px] text-zinc-400 mt-1 italic">{st.note}</p>}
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

