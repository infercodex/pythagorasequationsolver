import React, { startTransition, useMemo, useState } from 'react';
import { solveMissingLeg, type MissingLegSolution } from '../../utils/pythagoras';
import { formatNumber } from '../../utils/pythagorasMath';
import {
  preventInvalidNumberKeys,
  validatePositiveInput,
} from '../../utils/inputValidation';
import { DynamicTriangleCanvas } from './DynamicTriangleCanvas';
import { ErrorGuideCallout } from './ErrorGuideCallout';
import { AlertCircle, Calculator, Check, Copy, RotateCcw } from 'lucide-react';

interface MissingLegWidgetProps {
  locale?: string;
}

type TargetLeg = 'a' | 'b';

const WORKED_PRESETS: Array<{ label: string; c: number; known: number }> = [
  { label: 'c=5, b=4 → 3', c: 5, known: 4 },
  { label: 'c=13, b=5 → 12', c: 13, known: 5 },
  { label: 'c=9, b=6 → 3√5', c: 9, known: 6 },
  { label: 'c=4, b=3 → √7', c: 4, known: 3 },
  { label: 'c=10.5, b=6.3 → 8.4', c: 10.5, known: 6.3 },
];

export const MissingLegWidget: React.FC<MissingLegWidgetProps> = ({
  locale = 'en',
}) => {
  const [targetLeg, setTargetLeg] = useState<TargetLeg>('a');
  const [hypotenuseInput, setHypotenuseInput] = useState<string>('13');
  const [knownLegInput, setKnownLegInput] = useState<string>('5');
  const [calcHyp, setCalcHyp] = useState<string>('13');
  const [calcKnown, setCalcKnown] = useState<string>('5');
  const [copied, setCopied] = useState(false);

  const knownLabel = targetLeg === 'a' ? 'Known Leg b' : 'Known Leg a';
  const targetSymbol = targetLeg;
  const knownSymbol = targetLeg === 'a' ? 'b' : 'a';

  const hypCheck = useMemo(
    () => validatePositiveInput(hypotenuseInput, 'Hypotenuse c'),
    [hypotenuseInput]
  );
  const legCheck = useMemo(
    () => validatePositiveInput(knownLegInput, knownLabel),
    [knownLegInput, knownLabel]
  );

  const deferredHypCheck = useMemo(
    () => validatePositiveInput(calcHyp, 'Hypotenuse c'),
    [calcHyp]
  );
  const deferredLegCheck = useMemo(
    () => validatePositiveInput(calcKnown, knownLabel),
    [calcKnown, knownLabel]
  );

  const calculation = useMemo<{
    result: MissingLegSolution | null;
    relationError: string | null;
    c: number;
    known: number;
  }>(() => {
    if (deferredHypCheck.value === null || deferredLegCheck.value === null) {
      return { result: null, relationError: null, c: 0, known: 0 };
    }

    const c = deferredHypCheck.value;
    const known = deferredLegCheck.value;

    if (c <= known) {
      return {
        result: null,
        relationError: `Invalid right triangle: Hypotenuse c (${c}) must be strictly greater than ${knownSymbol} (${known}), because c is always the longest side opposite the 90° angle.`,
        c,
        known,
      };
    }

    try {
      const result = solveMissingLeg(c, known);
      return { result, relationError: null, c, known };
    } catch (err) {
      return {
        result: null,
        relationError:
          err instanceof Error ? err.message : 'Unable to compute missing leg.',
        c,
        known,
      };
    }
  }, [deferredHypCheck.value, deferredLegCheck.value, knownSymbol]);

  const handlePositiveInput = (
    raw: string,
    setter: React.Dispatch<React.SetStateAction<string>>,
    deferredSetter: React.Dispatch<React.SetStateAction<string>>
  ) => {
    if (raw.includes('-')) return;
    setter(raw);
    startTransition(() => {
      deferredSetter(raw);
    });
  };

  const handleReset = () => {
    setTargetLeg('a');
    setHypotenuseInput('13');
    setKnownLegInput('5');
    startTransition(() => {
      setCalcHyp('13');
      setCalcKnown('5');
    });
  };

  const liveAnnouncement = calculation.result
    ? `Result updated: Missing leg ${targetSymbol} is ${calculation.result.exact.replace(/√/g, 'radical ')}, approximately ${formatNumber(calculation.result.decimal, 4)}.`
    : calculation.relationError || hypCheck.error || legCheck.error || 'Enter positive lengths with hypotenuse greater than known leg.';

  const handleCopy = () => {
    if (!calculation.result || typeof navigator === 'undefined') return;
    const { c, known, result } = calculation;
    const c2 = Number((c * c).toPrecision(12));
    const k2 = Number((known * known).toPrecision(12));
    const text = `${targetSymbol} = √(${c}² - ${known}²) = √(${c2} - ${k2}) = √${result.differenceOfSquares} = ${result.exact} (≈ ${formatNumber(result.decimal, 4)})`;
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const cSq = calculation.c > 0 ? Number((calculation.c * calculation.c).toPrecision(12)) : 0;
  const knownSq =
    calculation.known > 0 ? Number((calculation.known * calculation.known).toPrecision(12)) : 0;

  const canvasA =
    calculation.result !== null
      ? targetLeg === 'a'
        ? calculation.result.decimal
        : calculation.known
      : 0;
  const canvasB =
    calculation.result !== null
      ? targetLeg === 'b'
        ? calculation.result.decimal
        : calculation.known
      : 0;
  const alphaDeg =
    calculation.result !== null ? (Math.atan2(canvasA, canvasB) * 180) / Math.PI : 45;

  return (
    <section
      id="calculator"
      aria-labelledby="missing-leg-widget-title"
      className="calc-container p-6 md:p-7 rounded-3xl glass-panel shadow-xl space-y-6"
    >
      <div role="status" aria-live="polite" aria-atomic="true" className="sr-only">
        {liveAnnouncement}
      </div>
      {/* Header & Solve-For Switch */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h2
            id="missing-leg-widget-title"
            className="text-lg font-extrabold text-zinc-900 dark:text-white flex items-center gap-2"
          >
            <Calculator className="w-4 h-4 text-indigo-500" />
            <span>Inline Missing Leg Calculator ({targetSymbol} = √(c² - {knownSymbol}²))</span>
          </h2>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            Enter hypotenuse <strong>c</strong> and one known leg to solve immediately in exact radical and decimal form.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div
            role="group"
            aria-label="Choose missing leg to solve"
            className="inline-flex p-1 rounded-xl bg-zinc-200/70 dark:bg-zinc-800 border border-zinc-300/60 dark:border-zinc-700/60"
          >
            <button
              type="button"
              aria-pressed={targetLeg === 'a'}
              onClick={() => setTargetLeg('a')}
              className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                targetLeg === 'a'
                  ? 'bg-white dark:bg-zinc-900 text-indigo-600 dark:text-indigo-400 shadow-sm'
                  : 'text-zinc-600 dark:text-zinc-300'
              }`}
            >
              Solve Leg a
            </button>
            <button
              type="button"
              aria-pressed={targetLeg === 'b'}
              onClick={() => setTargetLeg('b')}
              className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                targetLeg === 'b'
                  ? 'bg-white dark:bg-zinc-900 text-emerald-600 dark:text-emerald-400 shadow-sm'
                  : 'text-zinc-600 dark:text-zinc-300'
              }`}
            >
              Solve Leg b
            </button>
          </div>

          <button
            type="button"
            onClick={handleReset}
            aria-label="Reset missing leg calculator"
            className="p-2 rounded-xl text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
            title="Reset"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Inputs Row */}
      <div className="calc-cq-inputs-2">
        <div>
          <div className="flex items-center justify-between text-xs font-semibold mb-1.5">
            <label
              htmlFor="hypotenuse-c-input"
              className="text-zinc-800 dark:text-zinc-200 flex items-center gap-1.5"
            >
              <span className="w-2.5 h-2.5 rounded-full bg-amber-500" aria-hidden="true" />
              <span>Hypotenuse (c)</span>
            </label>
            <span id="hyp-c-help" className="text-[11px] font-mono text-zinc-400">Longest side (c &gt; {knownSymbol})</span>
          </div>
          <input
            id="hypotenuse-c-input"
            type="number"
            min="0.0001"
            step="any"
            inputMode="decimal"
            value={hypotenuseInput}
            onKeyDown={preventInvalidNumberKeys}
            onChange={(e) => handlePositiveInput(e.target.value, setHypotenuseInput, setCalcHyp)}
            aria-invalid={hypCheck.error !== null || calculation.relationError !== null}
            aria-describedby={hypCheck.error ? 'hyp-c-error' : 'hyp-c-help'}
            className={`w-full px-4 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-800/90 border font-mono text-base text-zinc-900 dark:text-zinc-100 focus:ring-2 transition-all ${
              hypCheck.error || calculation.relationError
                ? 'border-red-500 focus:ring-red-500/40'
                : 'border-zinc-200 dark:border-zinc-700 focus:ring-amber-500/50'
            }`}
          />
          {hypCheck.error && (
            <p id="hyp-c-error" role="alert" className="mt-1.5 text-xs text-red-600 dark:text-red-400 font-medium">
              {hypCheck.error}
            </p>
          )}
        </div>

        <div>
          <div className="flex items-center justify-between text-xs font-semibold mb-1.5">
            <label
              htmlFor="known-leg-input"
              className="text-zinc-800 dark:text-zinc-200 flex items-center gap-1.5"
            >
              <span
                className={`w-2.5 h-2.5 rounded-full ${
                  targetLeg === 'a' ? 'bg-emerald-500' : 'bg-indigo-500'
                }`}
                aria-hidden="true"
              />
              <span>{knownLabel}</span>
            </label>
            <span id="known-leg-help" className="text-[11px] font-mono text-zinc-400">0 &lt; {knownSymbol} &lt; c</span>
          </div>
          <input
            id="known-leg-input"
            type="number"
            min="0.0001"
            step="any"
            inputMode="decimal"
            value={knownLegInput}
            onKeyDown={preventInvalidNumberKeys}
            onChange={(e) => handlePositiveInput(e.target.value, setKnownLegInput, setCalcKnown)}
            aria-invalid={legCheck.error !== null || calculation.relationError !== null}
            aria-describedby={legCheck.error ? 'known-leg-error' : 'known-leg-help'}
            className={`w-full px-4 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-800/90 border font-mono text-base text-zinc-900 dark:text-zinc-100 focus:ring-2 transition-all ${
              legCheck.error || calculation.relationError
                ? 'border-red-500 focus:ring-red-500/40'
                : 'border-zinc-200 dark:border-zinc-700 focus:ring-indigo-500/50'
            }`}
          />
          {legCheck.error && (
            <p id="known-leg-error" role="alert" className="mt-1.5 text-xs text-red-600 dark:text-red-400 font-medium">
              {legCheck.error}
            </p>
          )}
        </div>
      </div>

      {/* c <= b Error Alert & Smart Diagnostic Guide Redirect */}
      {(calculation.relationError || hypCheck.error || legCheck.error) && (
        <div className="space-y-3">
          {calculation.relationError && (
            <div
              role="alert"
              aria-live="polite"
              className="p-4 rounded-2xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800/70 flex items-start gap-3 text-xs text-red-800 dark:text-red-200 font-medium"
            >
              <AlertCircle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p className="font-bold">Cannot solve: Hypotenuse must exceed the known leg (c &gt; {knownSymbol})</p>
                <p>{calculation.relationError}</p>
              </div>
            </div>
          )}
          <ErrorGuideCallout locale={locale} />
        </div>
      )}

      {/* Result Display & Proportional Triangle */}
      {calculation.result && (
        <div className="calc-cq-split-even">
          <div
            className="derivation-contain p-5 rounded-2xl bg-zinc-50/90 dark:bg-zinc-950/60 border border-zinc-200/80 dark:border-zinc-800 space-y-4 hover-gradient-card"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 block mb-1">
                  Missing Leg {targetSymbol} Solution
                </span>
                <div className="text-3xl font-black font-mono text-zinc-900 dark:text-white">
                  {targetSymbol} = {calculation.result.exact}
                </div>
                {!calculation.result.isPerfectSquare && (
                  <p className="text-xs font-mono text-zinc-500 dark:text-zinc-400 mt-1">
                    Decimal ≈ {formatNumber(calculation.result.decimal, 4)}
                  </p>
                )}
              </div>

              <button
                type="button"
                onClick={handleCopy}
                className="btn-gradient-hover px-3 py-1.5 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 text-xs font-semibold text-zinc-700 dark:text-zinc-200 flex items-center gap-1.5 cursor-pointer"
              >
                {copied ? (
                  <Check className="w-3.5 h-3.5 text-emerald-500" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
                <span>Copy</span>
              </button>
            </div>

            <div className="p-3.5 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 font-mono text-xs space-y-1.5 text-zinc-700 dark:text-zinc-300">
              <div>1. Formula: {targetSymbol} = √(c² - {knownSymbol}²)</div>
              <div>2. Substitute: {targetSymbol} = √({calculation.c}² - {calculation.known}²)</div>
              <div>3. Subtract: {targetSymbol} = √({cSq} - {knownSq}) = √{calculation.result.differenceOfSquares}</div>
              <div className="font-bold text-indigo-600 dark:text-indigo-400">
                4. Result: {targetSymbol} = {calculation.result.exact}
                {!calculation.result.isPerfectSquare &&
                  ` (≈ ${formatNumber(calculation.result.decimal, 4)})`}
              </div>
            </div>

            {/* Quick Presets */}
            <div className="space-y-1.5 pt-1">
              <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-400 block">
                Load Worked Example
              </span>
              <div className="flex flex-wrap gap-1.5">
                {WORKED_PRESETS.map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => {
                      setTargetLeg('a');
                      const cStr = String(preset.c);
                      const kStr = String(preset.known);
                      setHypotenuseInput(cStr);
                      setKnownLegInput(kStr);
                      startTransition(() => {
                        setCalcHyp(cStr);
                        setCalcKnown(kStr);
                      });
                    }}
                    className="btn-gradient-hover px-2.5 py-1 rounded-lg bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 text-[11px] font-mono font-semibold text-zinc-700 dark:text-zinc-200 cursor-pointer"
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div>
            <DynamicTriangleCanvas
              a={canvasA}
              b={canvasB}
              c={calculation.c}
              alphaDeg={alphaDeg}
              betaDeg={90 - alphaDeg}
              precision={4}
              locale={locale}
            />
          </div>
        </div>
      )}
    </section>
  );
};

