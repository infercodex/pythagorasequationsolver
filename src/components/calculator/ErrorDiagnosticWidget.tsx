import React, { startTransition, useMemo, useState } from 'react';
import {
  diagnosePythagoreanCalculation,
  type DiagnosticOperation,
} from '../../utils/errorDiagnostics';
import { AlertCircle, CheckCircle2, RotateCcw, Stethoscope } from 'lucide-react';

interface ErrorDiagnosticWidgetProps {
  locale?: string;
}

export const ErrorDiagnosticWidget: React.FC<ErrorDiagnosticWidgetProps> = () => {
  const [operation, setOperation] = useState<DiagnosticOperation>('hypotenuse');
  const [argA, setArgA] = useState<string>('3');
  const [argB, setArgB] = useState<string>('4');
  const [userResult, setUserResult] = useState<string>('25');
  const [calcA, setCalcA] = useState<string>('3');
  const [calcB, setCalcB] = useState<string>('4');
  const [calcResult, setCalcResult] = useState<string>('25');

  const diagnosis = useMemo(() => {
    const a = Number(calcA);
    const b = Number(calcB);
    const res = Number(calcResult);
    if (calcA.trim() === '' || calcB.trim() === '' || calcResult.trim() === '') {
      return null;
    }
    return diagnosePythagoreanCalculation(a, b, res, operation);
  }, [calcA, calcB, calcResult, operation]);

  const applyDiagnosticExample = (
    op: DiagnosticOperation,
    first: string,
    second: string,
    res: string
  ) => {
    setOperation(op);
    setArgA(first);
    setArgB(second);
    setUserResult(res);
    startTransition(() => {
      setCalcA(first);
      setCalcB(second);
      setCalcResult(res);
    });
  };

  const liveAnnouncement = diagnosis
    ? `Diagnosis updated: ${diagnosis.errorType}. ${diagnosis.explanation}`
    : 'Enter triangle side lengths and your calculated result to run diagnostics.';

  return (
    <section
      id="calculator"
      aria-labelledby="diagnostic-widget-title"
      className="calc-container p-6 md:p-8 rounded-3xl glass-panel shadow-xl space-y-6"
    >
      <div role="status" aria-live="polite" aria-atomic="true" className="sr-only">
        {liveAnnouncement}
      </div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2
            id="diagnostic-widget-title"
            className="text-lg font-extrabold text-zinc-900 dark:text-white flex items-center gap-2"
          >
            <Stethoscope className="w-5 h-5 text-indigo-500" />
            <span>Interactive Pythagorean Error Debugger</span>
          </h2>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
            Enter your triangle values and the result you calculated to identify exactly which step went wrong.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div
            role="group"
            aria-label="Calculation goal"
            className="inline-flex p-1 rounded-xl bg-zinc-200/70 dark:bg-zinc-800 border border-zinc-300/60 dark:border-zinc-700/60"
          >
            <button
              type="button"
              aria-pressed={operation === 'hypotenuse'}
              onClick={() => applyDiagnosticExample('hypotenuse', '3', '4', '25')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                operation === 'hypotenuse'
                  ? 'bg-white dark:bg-zinc-900 text-indigo-600 dark:text-indigo-400 shadow-sm'
                  : 'text-zinc-600 dark:text-zinc-300'
              }`}
            >
              Finding Hypotenuse (c)
            </button>
            <button
              type="button"
              aria-pressed={operation === 'leg'}
              onClick={() => applyDiagnosticExample('leg', '5', '3', '5.83')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                operation === 'leg'
                  ? 'bg-white dark:bg-zinc-900 text-emerald-600 dark:text-emerald-400 shadow-sm'
                  : 'text-zinc-600 dark:text-zinc-300'
              }`}
            >
              Finding Leg (a or b)
            </button>
          </div>

          <button
            type="button"
            onClick={() => applyDiagnosticExample('hypotenuse', '3', '4', '25')}
            aria-label="Reset error debugger"
            className="p-2 rounded-xl text-zinc-500 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Inputs */}
      <span id="diag-input-help" className="sr-only">
        Enter numeric values to diagnose Pythagorean calculation mistakes.
      </span>
      <div className="calc-cq-inputs-3">
        <div>
          <label
            htmlFor="diag-a-input"
            className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1.5"
          >
            {operation === 'hypotenuse' ? 'Leg a' : 'Hypotenuse (c)'}
          </label>
          <input
            id="diag-a-input"
            type="number"
            step="any"
            value={argA}
            aria-invalid={argA.trim() === '' || !Number.isFinite(Number(argA))}
            aria-describedby="diag-input-help"
            onChange={(e) => {
              const v = e.target.value;
              setArgA(v);
              startTransition(() => setCalcA(v));
            }}
            className="w-full px-4 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-800/90 border border-zinc-200 dark:border-zinc-700 font-mono text-base text-zinc-900 dark:text-zinc-100 focus:ring-2 focus:ring-indigo-500/50"
          />
        </div>

        <div>
          <label
            htmlFor="diag-b-input"
            className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1.5"
          >
            {operation === 'hypotenuse' ? 'Leg b' : 'Known Leg (b)'}
          </label>
          <input
            id="diag-b-input"
            type="number"
            step="any"
            value={argB}
            aria-invalid={argB.trim() === '' || !Number.isFinite(Number(argB))}
            aria-describedby="diag-input-help"
            onChange={(e) => {
              const v = e.target.value;
              setArgB(v);
              startTransition(() => setCalcB(v));
            }}
            className="w-full px-4 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-800/90 border border-zinc-200 dark:border-zinc-700 font-mono text-base text-zinc-900 dark:text-zinc-100 focus:ring-2 focus:ring-emerald-500/50"
          />
        </div>

        <div>
          <label
            htmlFor="diag-result-input"
            className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1.5"
          >
            Your Result ({operation === 'hypotenuse' ? 'c' : 'leg'})
          </label>
          <input
            id="diag-result-input"
            type="number"
            step="any"
            value={userResult}
            aria-invalid={userResult.trim() === '' || !Number.isFinite(Number(userResult))}
            aria-describedby="diag-input-help"
            onChange={(e) => {
              const v = e.target.value;
              setUserResult(v);
              startTransition(() => setCalcResult(v));
            }}
            className="w-full px-4 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-800/90 border border-zinc-200 dark:border-zinc-700 font-mono text-base text-zinc-900 dark:text-zinc-100 focus:ring-2 focus:ring-amber-500/50"
          />
        </div>
      </div>

      {/* Diagnostic Scenario Presets */}
      <div className="flex flex-wrap items-center gap-2 text-xs">
        <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-400 mr-1">
          Test Common Errors:
        </span>
        <button
          type="button"
          onClick={() => applyDiagnosticExample('hypotenuse', '3', '4', '25')}
          className="btn-gradient-hover px-2.5 py-1 rounded-lg bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 font-mono cursor-pointer"
        >
          Forgot √ (a=3, b=4, res=25)
        </button>
        <button
          type="button"
          onClick={() => applyDiagnosticExample('leg', '5', '3', '5.83')}
          className="btn-gradient-hover px-2.5 py-1 rounded-lg bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 font-mono cursor-pointer"
        >
          Added Instead (c=5, b=3, res=5.83)
        </button>
        <button
          type="button"
          onClick={() => applyDiagnosticExample('leg', '4', '7', '5')}
          className="btn-gradient-hover px-2.5 py-1 rounded-lg bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 font-mono cursor-pointer"
        >
          c ≤ b Error (c=4, b=7)
        </button>
        <button
          type="button"
          onClick={() => applyDiagnosticExample('leg', '5', '13', '12')}
          className="btn-gradient-hover px-2.5 py-1 rounded-lg bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 font-mono cursor-pointer"
        >
          Swapped Sides (5, 13, 12)
        </button>
      </div>

      {/* Live Output Diagnosis */}
      {diagnosis && (
        <div
          className={`derivation-contain p-5 rounded-2xl border space-y-4 ${
            diagnosis.isCorrect
              ? 'bg-emerald-50/80 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800/70'
              : 'bg-amber-50/80 dark:bg-amber-950/30 border-amber-200 dark:border-amber-900/60'
          }`}
        >
          <div className="flex items-start gap-3">
            {diagnosis.isCorrect ? (
              <CheckCircle2 className="w-6 h-6 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
            ) : (
              <AlertCircle className="w-6 h-6 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
            )}
            <div className="space-y-1">
              <span
                className={`inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider ${
                  diagnosis.isCorrect
                    ? 'bg-emerald-100 dark:bg-emerald-900/70 text-emerald-800 dark:text-emerald-200'
                    : 'bg-amber-100 dark:bg-amber-900/70 text-amber-900 dark:text-amber-200'
                }`}
              >
                Diagnosis: {diagnosis.errorType}
              </span>
              <p className="text-sm font-medium text-zinc-800 dark:text-zinc-200 leading-relaxed pt-1">
                {diagnosis.explanation}
              </p>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-white/90 dark:bg-zinc-900/90 border border-zinc-200/80 dark:border-zinc-800 space-y-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-500 block">
              Corrected Steps
            </span>
            <ol className="space-y-1.5 text-xs font-mono text-zinc-700 dark:text-zinc-300">
              {diagnosis.correctedSteps.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
          </div>
        </div>
      )}
    </section>
  );
};

