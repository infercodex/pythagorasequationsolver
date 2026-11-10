import React, { startTransition, useEffect, useMemo, useState } from 'react';
import {
  solveExactRadical,
  type HypotenuseRadicalSolution,
} from '../../utils/pythagoras';
import { formatNumber } from '../../utils/pythagorasMath';
import { t } from '../../utils/i18n';
import {
  preventInvalidNumberKeys,
  validatePositiveInput,
} from '../../utils/inputValidation';
import { DynamicTriangleCanvas } from './DynamicTriangleCanvas';
import { ErrorGuideCallout } from './ErrorGuideCallout';
import {
  AlertCircle,
  Check,
  ChevronDown,
  Copy,
  RotateCcw,
  Sparkles,
} from 'lucide-react';

interface ExactRadicalSolverProps {
  locale?: string;
}

type DisplayMode = 'radical' | 'decimal';

interface DerivationStep {
  number: number;
  label: string;
  formula: string;
  expression: string;
  explanation: string;
}

export const ExactRadicalSolver: React.FC<ExactRadicalSolverProps> = ({
  locale = 'en',
}) => {
  const [legAInput, setLegAInput] = useState<string>('6');
  const [legBInput, setLegBInput] = useState<string>('3');
  const [calcLegA, setCalcLegA] = useState<string>('6');
  const [calcLegB, setCalcLegB] = useState<string>('3');
  const [displayMode, setDisplayMode] = useState<DisplayMode>('radical');
  const [precision, setPrecision] = useState<number>(4);
  const [stepsExpanded, setStepsExpanded] = useState<boolean>(true);
  const [copiedType, setCopiedType] = useState<'steps' | 'latex' | null>(null);

  // Sync optional ?a=&b= URL query params on mount for MathSolver deep-links
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const paramA = params.get('a');
    const paramB = params.get('b');
    if (paramA !== null && Number(paramA) > 0 && Number.isFinite(Number(paramA))) {
      setLegAInput(paramA);
      startTransition(() => setCalcLegA(paramA));
    }
    if (paramB !== null && Number(paramB) > 0 && Number.isFinite(Number(paramB))) {
      setLegBInput(paramB);
      startTransition(() => setCalcLegB(paramB));
    }
  }, []);

  const legACheck = useMemo(() => validatePositiveInput(legAInput, 'Leg a'), [legAInput]);
  const legBCheck = useMemo(() => validatePositiveInput(legBInput, 'Leg b'), [legBInput]);

  const deferredLegACheck = useMemo(() => validatePositiveInput(calcLegA, 'Leg a'), [calcLegA]);
  const deferredLegBCheck = useMemo(() => validatePositiveInput(calcLegB, 'Leg b'), [calcLegB]);

  const calculation = useMemo<{
    a: number;
    b: number;
    solution: HypotenuseRadicalSolution;
    alphaDeg: number;
    betaDeg: number;
    altitudeC: number;
    inradius: number;
    circumradius: number;
  } | null>(() => {
    if (deferredLegACheck.value === null || deferredLegBCheck.value === null) {
      return null;
    }
    const a = deferredLegACheck.value;
    const b = deferredLegBCheck.value;
    const solution = solveExactRadical(a, b);
    const c = solution.decimal;
    const alphaDeg = (Math.atan2(a, b) * 180) / Math.PI;
    const betaDeg = 90 - alphaDeg;
    return {
      a,
      b,
      solution,
      alphaDeg,
      betaDeg,
      altitudeC: (a * b) / c,
      inradius: (a + b - c) / 2,
      circumradius: c / 2,
    };
  }, [deferredLegACheck.value, deferredLegBCheck.value]);

  const derivationSteps = useMemo<DerivationStep[]>(() => {
    if (!calculation) return [];
    const { a, b, solution } = calculation;
    const aSq = Number((a * a).toPrecision(12));
    const bSq = Number((b * b).toPrecision(12));
    const sumSq = solution.sumOfSquares;
    const decimalFormatted = formatNumber(solution.decimal, precision);

    const primeExpr =
      solution.primeFactors.length > 0
        ? `${sumSq} = ${solution.primeFactors.join(' × ')}`
        : `${sumSq} (non-integer decimal radicand)`;

    const extractionExpr = solution.isPerfectSquare
      ? `√${sumSq} = ${solution.exact}`
      : solution.coefficient > 1
        ? `√${sumSq} = √(${solution.largestSquareFactor} × ${solution.radicand}) = √${solution.largestSquareFactor} · √${solution.radicand} = ${solution.exact}`
        : `√${sumSq} cannot be reduced further → ${solution.exact}`;

    const extractionNote = solution.isPerfectSquare
      ? `${sumSq} is a perfect square, so its root simplifies directly to the integer ${solution.exact}.`
      : solution.coefficient > 1
        ? `Extract √${solution.largestSquareFactor} = ${solution.coefficient} outside the radical while keeping the square-free factor ${solution.radicand} inside.`
        : `No prime factor appears twice in ${sumSq}, so ${solution.exact} is already in simplest radical form.`;

    return [
      {
        number: 1,
        label: 'Formula',
        formula: 'c = √(a² + b²)',
        expression: 'a² + b² = c²  ⇒  c = √(a² + b²)',
        explanation:
          'Start with the Pythagorean Theorem equating the sum of the squared legs to the squared hypotenuse.',
      },
      {
        number: 2,
        label: 'Substitution',
        formula: `c = √(${formatNumber(a, precision)}² + ${formatNumber(b, precision)}²)`,
        expression: `c = √(${formatNumber(aSq, precision)} + ${formatNumber(bSq, precision)}) = √(${formatNumber(sumSq, precision)})`,
        explanation: `Square Leg a (${formatNumber(a, precision)}) and Leg b (${formatNumber(b, precision)}), then sum both terms under the radical.`,
      },
      {
        number: 3,
        label: 'Square Rooting',
        formula: `√(${formatNumber(sumSq, precision)}) ≈ ${decimalFormatted}`,
        expression: solution.isPerfectSquare
          ? `√${sumSq} = ${solution.decimal} (exact integer)`
          : `√${formatNumber(sumSq, precision)} ≈ ${decimalFormatted}`,
        explanation:
          'Evaluate the principal square root. To retain full symbolic precision instead of a rounded decimal, simplify the radical next.',
      },
      {
        number: 4,
        label: 'Prime Factorization',
        formula: primeExpr,
        expression:
          solution.primeFactors.length > 0
            ? `Largest square factor: ${solution.largestSquareFactor} (${solution.coefficient}²)`
            : 'Decimal radicand falls back to numerical evaluation',
        explanation:
          solution.primeFactors.length > 0
            ? `Factor ${sumSq} into primes (${solution.primeFactors.join(' × ')}) and group repeated prime pairs to find the largest perfect square factor (${solution.largestSquareFactor}).`
            : 'Prime factorization applies to whole-number radicands; decimal inputs are reported directly.',
      },
      {
        number: 5,
        label: 'Final Extraction',
        formula: extractionExpr,
        expression: `c = ${solution.exact}  (Decimal: ${decimalFormatted})`,
        explanation: extractionNote,
      },
    ];
  }, [calculation, precision]);

  const handleLegChange = (
    raw: string,
    setter: React.Dispatch<React.SetStateAction<string>>,
    deferredSetter: React.Dispatch<React.SetStateAction<string>>
  ) => {
    // Reject any pasted or typed negative sign immediately
    if (raw.includes('-')) return;
    setter(raw);
    startTransition(() => {
      deferredSetter(raw);
    });
  };

  const applyPreset = (aVal: number, bVal: number) => {
    const aStr = String(aVal);
    const bStr = String(bVal);
    setLegAInput(aStr);
    setLegBInput(bStr);
    startTransition(() => {
      setCalcLegA(aStr);
      setCalcLegB(bStr);
    });
  };

  const handleReset = () => {
    setLegAInput('6');
    setLegBInput('3');
    startTransition(() => {
      setCalcLegA('6');
      setCalcLegB('3');
      setDisplayMode('radical');
      setPrecision(4);
    });
  };

  const liveAnnouncement = calculation
    ? `Result updated: Hypotenuse is ${calculation.solution.exact.replace(/√/g, 'radical ')}, approximately ${formatNumber(calculation.solution.decimal, precision)}.`
    : legACheck.error || legBCheck.error || 'Enter positive values for Leg a and Leg b.';

  const handleCopy = (type: 'steps' | 'latex') => {
    if (!calculation || typeof navigator === 'undefined') return;
    const text =
      type === 'latex'
        ? `c = \\sqrt{${calculation.a}^2 + ${calculation.b}^2} = ${calculation.solution.latex}`
        : [
            `Pythagoras Exact Radical Solution (a = ${calculation.a}, b = ${calculation.b})`,
            ...derivationSteps.map(
              (s) => `${s.number}. ${s.label}: ${s.formula} -> ${s.expression}`
            ),
          ].join('\n');

    navigator.clipboard.writeText(text);
    setCopiedType(type);
    setTimeout(() => setCopiedType(null), 2000);
  };

  return (
    <section
      id="calculator"
      aria-labelledby="exact-radical-tool-heading"
      className="calc-container space-y-8"
    >
      <div role="status" aria-live="polite" aria-atomic="true" className="sr-only">
        {liveAnnouncement}
      </div>

      <div className="p-6 md:p-8 rounded-3xl glass-panel shadow-xl">
        <div className="calc-cq-split">
          {/* Left Column: Accessible Inputs & Controls */}
          <div className="space-y-6">
            <div className="flex items-center justify-between gap-3">
              <h2
                id="exact-radical-tool-heading"
                className="text-lg font-bold text-zinc-900 dark:text-white flex items-center gap-2"
              >
                <Sparkles className="w-4 h-4 text-indigo-500" />
                <span>Right Triangle Legs</span>
              </h2>
              <button
                type="button"
                onClick={handleReset}
                className="text-xs font-medium text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 flex items-center gap-1 px-2.5 py-1.5 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
                aria-label="Reset calculator inputs to defaults"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{t(locale, 'calc.clear')}</span>
              </button>
            </div>

            <div className="space-y-4">
              {/* Leg a */}
              <div>
                <div className="flex items-center justify-between text-xs font-semibold mb-1.5">
                  <label
                    htmlFor="leg-a-input"
                    className="text-zinc-800 dark:text-zinc-200 flex items-center gap-1.5"
                  >
                    <span className="w-2.5 h-2.5 rounded-full bg-indigo-500" aria-hidden="true" />
                    <span>Leg a</span>
                  </label>
                  <span className="text-[11px] text-zinc-500 dark:text-zinc-400 font-mono">
                    a &gt; 0
                  </span>
                </div>
                <input
                  id="leg-a-input"
                  name="legA"
                  type="number"
                  min="0.0001"
                  step="any"
                  inputMode="decimal"
                  value={legAInput}
                  onKeyDown={preventInvalidNumberKeys}
                  onChange={(e) => handleLegChange(e.target.value, setLegAInput, setCalcLegA)}
                  aria-invalid={legACheck.error !== null}
                  aria-describedby={legACheck.error ? 'leg-a-error' : 'leg-a-help'}
                  placeholder="e.g. 6"
                  className={`w-full px-4 py-3 rounded-xl bg-zinc-50 dark:bg-zinc-800/90 border font-mono text-base text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 transition-all ${
                    legACheck.error
                      ? 'border-red-500 focus:ring-red-500/40'
                      : 'border-zinc-200 dark:border-zinc-700 focus:ring-indigo-500/50 hover:border-indigo-400/60'
                  }`}
                />
                {legACheck.error ? (
                  <p
                    id="leg-a-error"
                    role="alert"
                    aria-live="polite"
                    className="mt-1.5 text-xs text-red-600 dark:text-red-400 flex items-center gap-1.5 font-medium"
                  >
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    <span>{legACheck.error}</span>
                  </p>
                ) : (
                  <p id="leg-a-help" className="sr-only">
                    Enter a positive length for Leg a.
                  </p>
                )}
              </div>

              {/* Leg b */}
              <div>
                <div className="flex items-center justify-between text-xs font-semibold mb-1.5">
                  <label
                    htmlFor="leg-b-input"
                    className="text-zinc-800 dark:text-zinc-200 flex items-center gap-1.5"
                  >
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" aria-hidden="true" />
                    <span>Leg b</span>
                  </label>
                  <span className="text-[11px] text-zinc-500 dark:text-zinc-400 font-mono">
                    b &gt; 0
                  </span>
                </div>
                <input
                  id="leg-b-input"
                  name="legB"
                  type="number"
                  min="0.0001"
                  step="any"
                  inputMode="decimal"
                  value={legBInput}
                  onKeyDown={preventInvalidNumberKeys}
                  onChange={(e) => handleLegChange(e.target.value, setLegBInput, setCalcLegB)}
                  aria-invalid={legBCheck.error !== null}
                  aria-describedby={legBCheck.error ? 'leg-b-error' : 'leg-b-help'}
                  placeholder="e.g. 3"
                  className={`w-full px-4 py-3 rounded-xl bg-zinc-50 dark:bg-zinc-800/90 border font-mono text-base text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 transition-all ${
                    legBCheck.error
                      ? 'border-red-500 focus:ring-red-500/40'
                      : 'border-zinc-200 dark:border-zinc-700 focus:ring-emerald-500/50 hover:border-emerald-400/60'
                  }`}
                />
                {legBCheck.error ? (
                  <p
                    id="leg-b-error"
                    role="alert"
                    aria-live="polite"
                    className="mt-1.5 text-xs text-red-600 dark:text-red-400 flex items-center gap-1.5 font-medium"
                  >
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    <span>{legBCheck.error}</span>
                  </p>
                ) : (
                  <p id="leg-b-help" className="sr-only">
                    Enter a positive length for Leg b.
                  </p>
                )}
              </div>

              {/* Decimal Precision Control */}
              <div className="flex items-center justify-between pt-2">
                <label
                  htmlFor="precision-select"
                  className="text-xs font-semibold text-zinc-600 dark:text-zinc-400"
                >
                  {t(locale, 'calc.precision')}
                </label>
                <select
                  id="precision-select"
                  aria-describedby="precision-help"
                  value={precision}
                  onChange={(e) => {
                    const val = Number(e.target.value);
                    startTransition(() => setPrecision(val));
                  }}
                  className="px-3 py-1.5 rounded-lg bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-xs font-mono text-zinc-800 dark:text-zinc-200 focus:ring-2 focus:ring-indigo-500/50"
                >
                  <option value={2}>2 decimals</option>
                  <option value={4}>4 decimals</option>
                  <option value={6}>6 decimals</option>
                  <option value={8}>8 decimals</option>
                </select>
                <span id="precision-help" className="sr-only">
                  Select decimal rounding precision for the hypotenuse output.
                </span>
              </div>
            </div>

            {/* Quick Presets */}
            <div className="pt-4 border-t border-zinc-200/80 dark:border-zinc-800/80 space-y-2.5">
              <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-400 block">
                Examples to Try
              </span>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => applyPreset(6, 3)}
                  className="btn-gradient-hover px-3 py-1.5 rounded-xl bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-xs font-mono font-semibold text-zinc-700 dark:text-zinc-200 cursor-pointer"
                >
                  6, 3 → 3√5
                </button>
                <button
                  type="button"
                  onClick={() => applyPreset(2, 3)}
                  className="btn-gradient-hover px-3 py-1.5 rounded-xl bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-xs font-mono font-semibold text-zinc-700 dark:text-zinc-200 cursor-pointer"
                >
                  2, 3 → √13
                </button>
                <button
                  type="button"
                  onClick={() => applyPreset(3, 4)}
                  className="btn-gradient-hover px-3 py-1.5 rounded-xl bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-xs font-mono font-semibold text-zinc-700 dark:text-zinc-200 cursor-pointer"
                >
                  3, 4 → 5
                </button>
                <button
                  type="button"
                  onClick={() => applyPreset(4, 8)}
                  className="btn-gradient-hover px-3 py-1.5 rounded-xl bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-xs font-mono font-semibold text-zinc-700 dark:text-zinc-200 cursor-pointer"
                >
                  4, 8 → 4√5
                </button>
              </div>
            </div>
          </div>

          {/* Right Column: Interactive Display Toggle, Primary Output & Live Canvas */}
          <div className="space-y-6">
            {/* Result Card */}
            <div className="p-6 rounded-2xl bg-zinc-50/90 dark:bg-zinc-950/70 border border-zinc-200/80 dark:border-zinc-800/80 space-y-5 cls-card-contain">
              {/* Mode Toggle */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <span className="text-xs font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                  Hypotenuse Output Mode
                </span>
                <div
                  role="group"
                  aria-label="Toggle between Simplified Radical and Decimal Value display"
                  className="inline-flex p-1 rounded-xl bg-zinc-200/70 dark:bg-zinc-800/90 border border-zinc-300/60 dark:border-zinc-700/60"
                >
                  <button
                    type="button"
                    aria-pressed={displayMode === 'radical'}
                    onClick={() => setDisplayMode('radical')}
                    className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer focus:outline-none focus:ring-2 focus:ring-indigo-500/60 ${
                      displayMode === 'radical'
                        ? 'bg-white dark:bg-zinc-900 text-indigo-600 dark:text-indigo-400 shadow-sm'
                        : 'text-zinc-600 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-white'
                    }`}
                  >
                    Simplified Radical
                  </button>
                  <button
                    type="button"
                    aria-pressed={displayMode === 'decimal'}
                    onClick={() => setDisplayMode('decimal')}
                    className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer focus:outline-none focus:ring-2 focus:ring-indigo-500/60 ${
                      displayMode === 'decimal'
                        ? 'bg-white dark:bg-zinc-900 text-emerald-600 dark:text-emerald-400 shadow-sm'
                        : 'text-zinc-600 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-white'
                    }`}
                  >
                    Decimal Value
                  </button>
                </div>
              </div>

              {calculation ? (
                <>
                  {/* Main Output Value */}
                  <div
                    aria-live="polite"
                    className="p-5 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover-gradient-card"
                  >
                    <div>
                      <span className="text-[11px] font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400 block mb-1">
                        {displayMode === 'radical'
                          ? 'Simplified Radical'
                          : 'Decimal Value'}
                      </span>
                      <div className="text-3xl sm:text-4xl font-black font-mono text-zinc-900 dark:text-white tracking-tight">
                        {displayMode === 'radical'
                          ? `c = ${calculation.solution.exact}`
                          : `c ≈ ${formatNumber(calculation.solution.decimal, precision)}`}
                      </div>
                      <p className="mt-1.5 text-xs font-mono text-zinc-500 dark:text-zinc-400">
                        {displayMode === 'radical'
                          ? `Decimal Value: ${formatNumber(calculation.solution.decimal, precision)}`
                          : `Simplified Radical: ${calculation.solution.exact}`}
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => handleCopy('steps')}
                        className="btn-gradient-hover px-3 py-2 rounded-xl bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-xs font-semibold text-zinc-700 dark:text-zinc-200 flex items-center gap-1.5 cursor-pointer"
                      >
                        {copiedType === 'steps' ? (
                          <Check className="w-3.5 h-3.5 text-emerald-500" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                        <span>{t(locale, 'calc.copy_steps')}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleCopy('latex')}
                        className="btn-gradient-hover px-3 py-2 rounded-xl bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-xs font-semibold text-zinc-700 dark:text-zinc-200 flex items-center gap-1.5 cursor-pointer"
                      >
                        {copiedType === 'latex' ? (
                          <Check className="w-3.5 h-3.5 text-emerald-500" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                        <span>{t(locale, 'calc.copy_latex')}</span>
                      </button>
                    </div>
                  </div>

                  {/* Quick Breakdown Summary Grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                    <div className="p-3.5 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 hover-gradient-card">
                      <span className="text-[11px] font-semibold text-zinc-400 block mb-0.5">
                        Sum of Squares (a² + b²)
                      </span>
                      <span className="font-mono text-base font-bold text-zinc-900 dark:text-white">
                        {formatNumber(calculation.solution.sumOfSquares, precision)}
                      </span>
                    </div>

                    <div className="p-3.5 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 hover-gradient-card">
                      <span className="text-[11px] font-semibold text-zinc-400 block mb-0.5">
                        Largest Square Factor
                      </span>
                      <span className="font-mono text-base font-bold text-indigo-600 dark:text-indigo-400">
                        {calculation.solution.largestSquareFactor} ({calculation.solution.coefficient}²)
                      </span>
                    </div>

                    <div className="p-3.5 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 hover-gradient-card">
                      <span className="text-[11px] font-semibold text-zinc-400 block mb-0.5">
                        Prime Factors
                      </span>
                      <span className="font-mono text-sm font-bold text-emerald-600 dark:text-emerald-400">
                        {calculation.solution.primeFactors.length > 0
                          ? calculation.solution.primeFactors.join(' × ')
                          : 'Decimal input'}
                      </span>
                    </div>
                  </div>
                </>
              ) : (
                <div className="space-y-3">
                  <div className="p-6 rounded-2xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/50 text-xs text-amber-800 dark:text-amber-200 font-medium">
                    Enter valid positive numbers (&gt; 0) for both Leg a and Leg b to view the simplified radical solution and derivation steps.
                  </div>
                  <ErrorGuideCallout locale={locale} />
                </div>
              )}
            </div>

            {/* Live Triangle Geometry Visualization */}
            {calculation && (
              <DynamicTriangleCanvas
                a={calculation.a}
                b={calculation.b}
                c={calculation.solution.decimal}
                alphaDeg={calculation.alphaDeg}
                betaDeg={calculation.betaDeg}
                altitudeC={calculation.altitudeC}
                inradius={calculation.inradius}
                circumradius={calculation.circumradius}
                precision={precision}
                locale={locale}
              />
            )}
          </div>
        </div>
      </div>

      {/* Collapsible / Expanded 5-Step Mathematical Derivation Card */}
      {calculation && (
        <div className="derivation-contain rounded-3xl glass-panel shadow-lg overflow-hidden hover-gradient-card">
          <button
            type="button"
            aria-expanded={stepsExpanded}
            aria-controls="derivation-steps-panel"
            onClick={() => setStepsExpanded((prev) => !prev)}
            className="w-full px-6 md:px-8 py-5 flex items-center justify-between gap-4 text-left hover:bg-zinc-50/60 dark:hover:bg-zinc-800/40 transition-colors cursor-pointer focus:outline-none focus:ring-2 focus:ring-inset focus:ring-indigo-500/60"
          >
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 block mb-0.5">
                Step-by-Step Proof Breakdown
              </span>
              <h3 className="text-base sm:text-lg font-extrabold text-zinc-900 dark:text-white">
                5-Step Mathematical Derivation ({calculation.solution.exact})
              </h3>
            </div>
            <ChevronDown
              className={`w-5 h-5 text-zinc-500 shrink-0 transition-transform duration-200 ${
                stepsExpanded ? 'rotate-180' : ''
              }`}
              aria-hidden="true"
            />
          </button>

          {stepsExpanded && (
            <div
              id="derivation-steps-panel"
              className="px-6 md:px-8 pb-8 pt-2 border-t border-zinc-200/80 dark:border-zinc-800/80"
            >
              <ol className="space-y-4 mt-4">
                {derivationSteps.map((step) => (
                  <li
                    key={step.number}
                    className="p-4 sm:p-5 rounded-2xl bg-zinc-50/80 dark:bg-zinc-950/60 border border-zinc-200/80 dark:border-zinc-800/80 space-y-2"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-2 text-sm font-bold text-zinc-900 dark:text-white">
                        <span className="w-6 h-6 rounded-full bg-indigo-600 text-white text-xs font-mono font-bold flex items-center justify-center">
                          {step.number}
                        </span>
                        <span>{step.label}</span>
                      </span>
                      <code className="px-2.5 py-1 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 text-xs font-mono font-semibold">
                        {step.formula}
                      </code>
                    </div>

                    <div className="font-mono text-sm font-bold text-zinc-800 dark:text-zinc-200 pl-8">
                      {step.expression}
                    </div>

                    <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed pl-8">
                      {step.explanation}
                    </p>
                  </li>
                ))}
              </ol>
            </div>
          )}
        </div>
      )}
    </section>
  );
};

