import React, { startTransition, useMemo, useState } from 'react';
import {
  calculateSquareUp,
  STANDARD_345_MULTIPLIERS,
  toFeetInchesFraction,
  type CarpentryUnit,
  type SquareUpResult,
} from '../../utils/carpentryMath';
import { formatNumber } from '../../utils/pythagorasMath';
import {
  preventInvalidNumberKeys,
  validatePositiveInput,
} from '../../utils/inputValidation';
import { t } from '../../utils/i18n';
import { AlertCircle, CheckCircle2, Copy, Check, RotateCcw, Ruler } from 'lucide-react';

interface CarpentrySquareToolProps {
  locale?: string;
}

export const CarpentrySquareTool: React.FC<CarpentrySquareToolProps> = ({
  locale = 'en',
}) => {
  const [unitSystem, setUnitSystem] = useState<'imperial' | 'metric'>('imperial');
  const [unit, setUnit] = useState<CarpentryUnit>('in');
  const [sideAInput, setSideAInput] = useState<string>('36');
  const [sideBInput, setSideBInput] = useState<string>('48');
  const [measuredInput, setMeasuredInput] = useState<string>('60');

  const [calcA, setCalcA] = useState<string>('36');
  const [calcB, setCalcB] = useState<string>('48');
  const [calcMeasured, setCalcMeasured] = useState<string>('60');
  const [copied, setCopied] = useState<boolean>(false);

  const aCheck = useMemo(
    () => validatePositiveInput(sideAInput, t(locale, 'wave.carpentry.run_label')),
    [sideAInput, locale]
  );
  const bCheck = useMemo(
    () => validatePositiveInput(sideBInput, t(locale, 'wave.carpentry.rise_label')),
    [sideBInput, locale]
  );

  const dACheck = useMemo(() => validatePositiveInput(calcA, 'Side A'), [calcA]);
  const dBCheck = useMemo(() => validatePositiveInput(calcB, 'Side B'), [calcB]);

  const measuredVal = useMemo(() => {
    const trimmed = calcMeasured.trim();
    if (!trimmed) return undefined;
    const parsed = Number(trimmed);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : undefined;
  }, [calcMeasured]);

  const solution = useMemo<SquareUpResult | null>(() => {
    if (dACheck.value === null || dBCheck.value === null) return null;
    return calculateSquareUp(dACheck.value, dBCheck.value, unit, measuredVal);
  }, [dACheck.value, dBCheck.value, unit, measuredVal]);

  const switchSystem = (sys: 'imperial' | 'metric') => {
    if (sys === 'imperial') {
      setUnitSystem('imperial');
      setUnit('in');
      setSideAInput('36');
      setSideBInput('48');
      setMeasuredInput('60');
      startTransition(() => {
        setCalcA('36');
        setCalcB('48');
        setCalcMeasured('60');
      });
    } else {
      setUnitSystem('metric');
      setUnit('cm');
      setSideAInput('300');
      setSideBInput('400');
      setMeasuredInput('500');
      startTransition(() => {
        setCalcA('300');
        setCalcB('400');
        setCalcMeasured('500');
      });
    }
  };

  const applyPreset = (
    u: CarpentryUnit,
    sys: 'imperial' | 'metric',
    a: number,
    b: number,
    m: number
  ) => {
    setUnitSystem(sys);
    setUnit(u);
    const sa = String(a);
    const sb = String(b);
    const sm = String(m);
    setSideAInput(sa);
    setSideBInput(sb);
    setMeasuredInput(sm);
    startTransition(() => {
      setCalcA(sa);
      setCalcB(sb);
      setCalcMeasured(sm);
    });
  };

  const handleCopy = () => {
    if (!solution || typeof navigator === 'undefined') return;
    navigator.clipboard.writeText(solution.katexSteps.join('\n'));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const firstError = aCheck.error || bCheck.error;
  const liveAnnouncement = solution
    ? `Result updated: Theoretical square diagonal is ${formatNumber(solution.theoreticalDiagonal, 3)} ${solution.unit}${solution.theoreticalFeetInches ? `, or ${solution.theoreticalFeetInches}` : ''}. ${solution.squareStatus === 'square' ? 'Corner is square within trade tolerance.' : solution.squareStatus ? 'Corner is out of square.' : ''}`
    : firstError || 'Enter positive framing side lengths.';

  return (
    <section
      id="calculator"
      aria-labelledby="carpentry-tool-heading"
      className="calc-container space-y-8"
    >
      <div role="status" aria-live="polite" aria-atomic="true" className="sr-only">
        {liveAnnouncement}
      </div>

      <div className="p-6 md:p-8 rounded-3xl glass-panel shadow-xl space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-zinc-200/80 dark:border-zinc-800/80">
          <div>
            <h2
              id="carpentry-tool-heading"
              className="text-lg font-extrabold text-zinc-900 dark:text-white flex items-center gap-2"
            >
              <Ruler className="w-5 h-5 text-indigo-500" />
              <span>{t(locale, 'wave.carpentry.h1')}</span>
            </h2>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5 font-mono">
              3² + 4² = 5² · Tolerance: {solution?.toleranceLabel ?? '±1/16 in / ±1.5 mm'}
            </p>
          </div>

          {/* Imperial / Metric Unit System Toggle */}
          <div className="flex flex-wrap items-center gap-2">
            <div
              role="group"
              aria-label="Measurement unit system"
              className="inline-flex p-1 rounded-xl bg-zinc-200/70 dark:bg-zinc-800 border border-zinc-300/60 dark:border-zinc-700/60"
            >
              <button
                type="button"
                aria-pressed={unitSystem === 'imperial'}
                onClick={() => switchSystem('imperial')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-all ${
                  unitSystem === 'imperial'
                    ? 'bg-white dark:bg-zinc-900 text-indigo-600 dark:text-indigo-400 shadow-sm'
                    : 'text-zinc-600 dark:text-zinc-300'
                }`}
              >
                Imperial (ft / in)
              </button>
              <button
                type="button"
                aria-pressed={unitSystem === 'metric'}
                onClick={() => switchSystem('metric')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-all ${
                  unitSystem === 'metric'
                    ? 'bg-white dark:bg-zinc-900 text-emerald-600 dark:text-emerald-400 shadow-sm'
                    : 'text-zinc-600 dark:text-zinc-300'
                }`}
              >
                Metric (m / cm / mm)
              </button>
            </div>

            <button
              type="button"
              onClick={() => applyPreset('in', 'imperial', 36, 48, 60)}
              aria-label="Reset carpentry calculator"
              className="p-2 rounded-xl text-zinc-500 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="calc-cq-split-even">
          {/* Inputs & Status */}
          <div className="space-y-5">
            <span id="carpentry-help" className="sr-only">
              Enter framing side lengths A and B plus optional measured diagonal to check corner squareness.
            </span>
            <div className="calc-cq-inputs-3">
              <div>
                <label htmlFor="carp-side-a" className="block text-xs font-bold text-zinc-800 dark:text-zinc-200 mb-1.5">
                  {t(locale, 'wave.carpentry.run_label')} ({unit})
                </label>
                <input
                  id="carp-side-a"
                  type="number"
                  min="0.0001"
                  step="any"
                  value={sideAInput}
                  onKeyDown={preventInvalidNumberKeys}
                  aria-invalid={aCheck.error !== null}
                  aria-describedby={aCheck.error ? 'carp-error' : 'carpentry-help'}
                  onChange={(e) => {
                    if (e.target.value.includes('-')) return;
                    const v = e.target.value;
                    setSideAInput(v);
                    startTransition(() => setCalcA(v));
                  }}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 font-mono text-sm text-zinc-900 dark:text-zinc-100 focus:ring-2 focus:ring-indigo-500/50"
                />
              </div>

              <div>
                <label htmlFor="carp-side-b" className="block text-xs font-bold text-zinc-800 dark:text-zinc-200 mb-1.5">
                  {t(locale, 'wave.carpentry.rise_label')} ({unit})
                </label>
                <input
                  id="carp-side-b"
                  type="number"
                  min="0.0001"
                  step="any"
                  value={sideBInput}
                  onKeyDown={preventInvalidNumberKeys}
                  aria-invalid={bCheck.error !== null}
                  aria-describedby={bCheck.error ? 'carp-error' : 'carpentry-help'}
                  onChange={(e) => {
                    if (e.target.value.includes('-')) return;
                    const v = e.target.value;
                    setSideBInput(v);
                    startTransition(() => setCalcB(v));
                  }}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 font-mono text-sm text-zinc-900 dark:text-zinc-100 focus:ring-2 focus:ring-emerald-500/50"
                />
              </div>

              <div>
                <label htmlFor="carp-unit-select" className="block text-xs font-bold text-zinc-800 dark:text-zinc-200 mb-1.5">
                  Unit
                </label>
                <select
                  id="carp-unit-select"
                  value={unit}
                  aria-describedby="carpentry-help"
                  onChange={(e) => {
                    const nextU = e.target.value as CarpentryUnit;
                    startTransition(() => {
                      setUnit(nextU);
                      setUnitSystem(nextU === 'in' || nextU === 'ft' ? 'imperial' : 'metric');
                    });
                  }}
                  className="w-full px-3 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 font-mono text-sm text-zinc-900 dark:text-zinc-100"
                >
                  <option value="in">Inches (in)</option>
                  <option value="ft">Feet (ft)</option>
                  <option value="cm">Centimeters (cm)</option>
                  <option value="m">Meters (m)</option>
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="carp-measured-diag" className="block text-xs font-bold text-zinc-800 dark:text-zinc-200 mb-1.5">
                {t(locale, 'wave.carpentry.measured_label')} ({unit})
              </label>
              <input
                id="carp-measured-diag"
                type="number"
                min="0.0001"
                step="any"
                placeholder="Enter tape measurement to test corner"
                value={measuredInput}
                onKeyDown={preventInvalidNumberKeys}
                aria-invalid={measuredInput.trim() !== '' && (Number(measuredInput) <= 0 || !Number.isFinite(Number(measuredInput)))}
                aria-describedby="carpentry-help"
                onChange={(e) => {
                  if (e.target.value.includes('-')) return;
                  const v = e.target.value;
                  setMeasuredInput(v);
                  startTransition(() => setCalcMeasured(v));
                }}
                className="w-full px-4 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 font-mono text-sm text-zinc-900 dark:text-zinc-100 focus:ring-2 focus:ring-amber-500/50"
              />
            </div>

            {firstError && (
              <p id="carp-error" role="alert" className="text-xs text-red-600 dark:text-red-400 flex items-center gap-1.5 font-medium">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{firstError}</span>
              </p>
            )}

            {/* Trade Presets */}
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => applyPreset('in', 'imperial', 36, 48, 60)}
                className="btn-gradient-hover px-3 py-1.5 rounded-xl bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-xs font-mono font-semibold cursor-pointer"
              >
                3&apos; × 4&apos; → 5&apos; (60&quot;)
              </button>
              <button
                type="button"
                onClick={() => applyPreset('ft', 'imperial', 8, 10, 12.8062)}
                className="btn-gradient-hover px-3 py-1.5 rounded-xl bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-xs font-mono font-semibold cursor-pointer"
              >
                8&apos; × 10&apos; Deck → 12&apos; 9 11/16&quot;
              </button>
              <button
                type="button"
                onClick={() => applyPreset('cm', 'metric', 300, 400, 500.4)}
                className="btn-gradient-hover px-3 py-1.5 rounded-xl bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-xs font-mono font-semibold cursor-pointer"
              >
                Out-of-Square Test (300×400, 500.4cm)
              </button>
            </div>

            {/* Primary Readout & Tolerance Card */}
            {solution && (
              <div className="cls-card-contain p-5 rounded-2xl bg-zinc-50/90 dark:bg-zinc-950/70 border border-zinc-200/80 dark:border-zinc-800 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 block">
                      {t(locale, 'wave.carpentry.theoretical_diag')}
                    </span>
                    <div className="text-2xl sm:text-3xl font-black font-mono text-zinc-900 dark:text-white mt-0.5">
                      {formatNumber(solution.theoreticalDiagonal, 4)} {solution.unit}
                    </div>
                    {solution.theoreticalFeetInches && (
                      <div className="text-xs font-mono font-bold text-indigo-600 dark:text-indigo-400 mt-0.5">
                        Fractional: {solution.theoreticalFeetInches} (to 1/16&quot;)
                      </div>
                    )}
                    {unit === 'cm' && (
                      <div className="text-xs font-mono text-zinc-500 mt-0.5">
                        {formatNumber(solution.theoreticalDiagonal * 10, 2)} mm
                      </div>
                    )}
                  </div>

                  {solution.squareStatus && (
                    <span
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold ${
                        solution.squareStatus === 'square'
                          ? 'bg-emerald-100 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-300 border border-emerald-300/60 dark:border-emerald-800'
                          : 'bg-red-100 dark:bg-red-950/70 text-red-800 dark:text-red-300 border border-red-300/60 dark:border-red-800'
                      }`}
                    >
                      {solution.squareStatus === 'square' ? (
                        <CheckCircle2 className="w-4 h-4" />
                      ) : (
                        <AlertCircle className="w-4 h-4" />
                      )}
                      <span>
                        {solution.squareStatus === 'square'
                          ? t(locale, 'wave.carpentry.square_ok')
                          : t(locale, 'wave.carpentry.out_of_square')}
                      </span>
                    </span>
                  )}
                </div>

                {solution.deviation !== undefined && (
                  <div className="pt-3 border-t border-zinc-200/70 dark:border-zinc-800 text-xs font-mono flex flex-wrap items-center justify-between gap-2 text-zinc-700 dark:text-zinc-300">
                    <span>
                      Error: {solution.deviation >= 0 ? '+' : ''}
                      {formatNumber(solution.deviation, 4)} {solution.unit}
                      {unit === 'in' && solution.absError !== undefined
                        ? ` (${toFeetInchesFraction(solution.absError)})`
                        : ''}
                    </span>
                    <span className="text-zinc-500">Tolerance: {solution.toleranceLabel}</span>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Framing Corner Visual Layout SVG */}
          <div className="svg-stage-contain p-4 rounded-2xl bg-zinc-50/90 dark:bg-zinc-950/70 border border-zinc-200/80 dark:border-zinc-800/80 flex flex-col items-center justify-center">
            <svg
              viewBox="0 0 420 310"
              className="w-full h-auto max-w-[440px]"
              role="img"
              aria-label="Carpentry framing corner showing Run side A, Rise side B, and tape-measured Diagonal hypotenuse"
            >
              {/* Framing Corner Wood Plates */}
              <rect x="65" y="232" width="290" height="18" rx="3" className="fill-amber-200/60 dark:fill-amber-900/40 stroke-amber-500" strokeWidth="1.5" />
              <rect x="65" y="52" width="18" height="198" rx="3" className="fill-amber-200/60 dark:fill-amber-900/40 stroke-amber-500" strokeWidth="1.5" />

              {/* Right-Angle Marker */}
              <polyline points="83,210 105,210 105,232" fill="none" className="stroke-indigo-500" strokeWidth="2" />

              {/* Run Side A Highlight */}
              <line x1="74" y1="241" x2="346" y2="241" className="stroke-indigo-600 dark:stroke-indigo-400" strokeWidth="3.5" strokeLinecap="round" />
              {/* Rise Side B Highlight */}
              <line x1="74" y1="241" x2="74" y2="62" className="stroke-emerald-600 dark:stroke-emerald-400" strokeWidth="3.5" strokeLinecap="round" />
              {/* Diagonal Tape Line */}
              <line x1="74" y1="62" x2="346" y2="241" className="stroke-amber-500" strokeWidth="3" strokeDasharray="7 4" strokeLinecap="round" />

              <circle cx="74" cy="241" r="5" className="fill-indigo-600 stroke-white" strokeWidth="1.5" />
              <circle cx="346" cy="241" r="5" className="fill-emerald-600 stroke-white" strokeWidth="1.5" />
              <circle cx="74" cy="62" r="5" className="fill-emerald-600 stroke-white" strokeWidth="1.5" />

              {solution && (
                <>
                  <text x="210" y="272" textAnchor="middle" className="fill-indigo-600 dark:fill-indigo-400 text-xs font-mono font-bold">
                    A = {formatNumber(solution.sideA, 3)} {solution.unit}
                  </text>
                  <text x="48" y="152" textAnchor="middle" transform="rotate(-90 48 152)" className="fill-emerald-600 dark:fill-emerald-400 text-xs font-mono font-bold">
                    B = {formatNumber(solution.sideB, 3)} {solution.unit}
                  </text>
                  <text x="225" y="138" textAnchor="start" className="fill-amber-600 dark:fill-amber-400 text-xs font-mono font-black">
                    d = {formatNumber(solution.theoreticalDiagonal, 3)} {solution.unit}
                  </text>
                  {solution.squareStatus && (
                    <rect x="235" y="42" width="150" height="28" rx="14" className={solution.squareStatus === 'square' ? 'fill-emerald-500/20 stroke-emerald-500' : 'fill-red-500/20 stroke-red-500'} strokeWidth="1.5" />
                  )}
                  {solution.squareStatus && (
                    <text x="310" y="60" textAnchor="middle" className={`text-[11px] font-bold ${solution.squareStatus === 'square' ? 'fill-emerald-700 dark:fill-emerald-300' : 'fill-red-700 dark:fill-red-300'}`}>
                      {solution.squareStatus === 'square' ? '✓ SQUARE (90°)' : '✕ OUT OF SQUARE'}
                    </text>
                  )}
                </>
              )}
            </svg>
          </div>
        </div>

        {/* Standard 3-4-5 Multiplier Table + Copyable KaTeX */}
        {solution && (
          <div className="derivation-contain pt-5 border-t border-zinc-200/80 dark:border-zinc-800/80 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="text-sm font-extrabold text-zinc-900 dark:text-white">
                {t(locale, 'wave.carpentry.table_h2')}
              </h3>
              <button
                type="button"
                onClick={handleCopy}
                className="px-3 py-1.5 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 hover:bg-indigo-100 dark:hover:bg-indigo-900/60 text-xs font-semibold text-indigo-700 dark:text-indigo-300 inline-flex items-center gap-1.5 cursor-pointer"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Copied' : 'Copy KaTeX'}</span>
              </button>
            </div>

            <div className="overflow-x-auto rounded-2xl border border-zinc-200/80 dark:border-zinc-800">
              <table className="w-full text-left text-xs font-mono">
                <thead className="bg-zinc-50 dark:bg-zinc-800/80 text-zinc-600 dark:text-zinc-300 uppercase">
                  <tr>
                    <th className="px-4 py-2.5">Scale</th>
                    <th className="px-4 py-2.5">Run (A)</th>
                    <th className="px-4 py-2.5">Rise (B)</th>
                    <th className="px-4 py-2.5">Diagonal (d)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-200/60 dark:divide-zinc-800/60">
                  {STANDARD_345_MULTIPLIERS.map((row) => (
                    <tr key={row.multiplier}>
                      <td className="px-4 py-2 text-zinc-500">{row.multiplier}×</td>
                      <td className="px-4 py-2 font-bold text-indigo-600 dark:text-indigo-400">{row.run} {unit}</td>
                      <td className="px-4 py-2 font-bold text-emerald-600 dark:text-emerald-400">{row.rise} {unit}</td>
                      <td className="px-4 py-2 font-bold text-amber-600 dark:text-amber-400">{row.diagonal} {unit}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};

