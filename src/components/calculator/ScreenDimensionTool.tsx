import React, { startTransition, useMemo, useState } from 'react';
import {
  calculateScreenDimensions,
  SCREEN_ASPECT_PRESETS,
  type ScreenDimensionsResult,
  type ScreenUnit,
} from '../../utils/screenSizeMath';
import { formatNumber } from '../../utils/pythagorasMath';
import {
  preventInvalidNumberKeys,
  validatePositiveInput,
} from '../../utils/inputValidation';
import { t } from '../../utils/i18n';
import { AlertCircle, Check, Copy, Monitor, RotateCcw } from 'lucide-react';

interface ScreenDimensionToolProps {
  locale?: string;
}

const COMMON_DIAGONALS = [43, 50, 55, 65, 75, 85];

export const ScreenDimensionTool: React.FC<ScreenDimensionToolProps> = ({
  locale = 'en',
}) => {
  const [unit, setUnit] = useState<ScreenUnit>('in');
  const [diagInput, setDiagInput] = useState<string>('65');
  const [calcDiag, setCalcDiag] = useState<string>('65');

  const [selectedPreset, setSelectedPreset] = useState<string>('16:9');
  const [customW, setCustomW] = useState<string>('16');
  const [customH, setCustomH] = useState<string>('9');
  const [calcW, setCalcW] = useState<string>('16');
  const [calcH, setCalcH] = useState<string>('9');
  const [copied, setCopied] = useState<boolean>(false);

  const diagCheck = useMemo(
    () => validatePositiveInput(diagInput, t(locale, 'wave.tv.diag_label')),
    [diagInput, locale]
  );
  const wCheck = useMemo(() => validatePositiveInput(customW, 'Aspect Width'), [customW]);
  const hCheck = useMemo(() => validatePositiveInput(customH, 'Aspect Height'), [customH]);

  const dDiag = useMemo(() => validatePositiveInput(calcDiag, 'Diagonal'), [calcDiag]);
  const dW = useMemo(() => validatePositiveInput(calcW, 'W'), [calcW]);
  const dH = useMemo(() => validatePositiveInput(calcH, 'H'), [calcH]);

  const solution = useMemo<ScreenDimensionsResult | null>(() => {
    if (dDiag.value === null || dW.value === null || dH.value === null) return null;
    return calculateScreenDimensions(dDiag.value, dW.value, dH.value, unit);
  }, [dDiag.value, dW.value, dH.value, unit]);

  const selectPresetRatio = (presetId: string) => {
    setSelectedPreset(presetId);
    const found = SCREEN_ASPECT_PRESETS.find((p) => p.id === presetId);
    if (found) {
      const ws = String(found.ratioW);
      const hs = String(found.ratioH);
      setCustomW(ws);
      setCustomH(hs);
      startTransition(() => {
        setCalcW(ws);
        setCalcH(hs);
      });
    }
  };

  const handleCopy = () => {
    if (!solution || typeof navigator === 'undefined') return;
    navigator.clipboard.writeText(solution.katexSteps.join('\n'));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // SVG proportional screen box
  const previewBox = useMemo(() => {
    const ratio = solution ? solution.aspectRatioValue : 16 / 9;
    const maxW = 300;
    const maxH = 190;
    let w = maxW;
    let h = w / ratio;
    if (h > maxH) {
      h = maxH;
      w = h * ratio;
    }
    const x = (420 - w) / 2;
    const y = (310 - h) / 2;
    return { x, y, w, h };
  }, [solution]);

  const firstError = diagCheck.error || wCheck.error || hCheck.error;
  const liveAnnouncement = solution
    ? `Result updated: ${formatNumber(solution.diagonal, 1)} ${unit} screen width is ${formatNumber(solution.width, 2)} ${unit}, height is ${formatNumber(solution.height, 2)} ${unit}, area is ${formatNumber(solution.area, 1)} square ${unit}.`
    : firstError || 'Enter positive screen diagonal and aspect ratio values.';

  return (
    <section
      id="calculator"
      aria-labelledby="tv-tool-heading"
      className="calc-container space-y-8"
    >
      <div role="status" aria-live="polite" aria-atomic="true" className="sr-only">
        {liveAnnouncement}
      </div>

      <div className="p-6 md:p-8 rounded-3xl glass-panel shadow-xl space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-zinc-200/80 dark:border-zinc-800/80">
          <div>
            <h2
              id="tv-tool-heading"
              className="text-lg font-extrabold text-zinc-900 dark:text-white flex items-center gap-2"
            >
              <Monitor className="w-5 h-5 text-indigo-500" />
              <span>{t(locale, 'wave.tv.h1')}</span>
            </h2>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5 font-mono">
              w = (rw · d) / √(rw² + rh²) · h = (rh · d) / √(rw² + rh²)
            </p>
          </div>

          <div className="flex items-center gap-2">
            <div
              role="group"
              aria-label="Screen dimension unit"
              className="inline-flex p-1 rounded-xl bg-zinc-200/70 dark:bg-zinc-800 border border-zinc-300/60 dark:border-zinc-700/60"
            >
              {(['in', 'cm'] as const).map((u) => (
                <button
                  key={u}
                  type="button"
                  aria-pressed={unit === u}
                  onClick={() => startTransition(() => setUnit(u))}
                  className={`px-3 py-1 rounded-lg text-xs font-bold cursor-pointer transition-all ${
                    unit === u
                      ? 'bg-white dark:bg-zinc-900 text-indigo-600 dark:text-indigo-400 shadow-sm'
                      : 'text-zinc-600 dark:text-zinc-300'
                  }`}
                >
                  {u === 'in' ? 'Inches (in)' : 'Centimeters (cm)'}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => {
                setDiagInput('65');
                setSelectedPreset('16:9');
                setCustomW('16');
                setCustomH('9');
                startTransition(() => {
                  setCalcDiag('65');
                  setCalcW('16');
                  setCalcH('9');
                });
              }}
              aria-label="Reset TV calculator"
              className="p-2 rounded-xl text-zinc-500 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="calc-cq-split-even">
          {/* Inputs, Presets & Results */}
          <div className="space-y-5">
            <span id="tv-input-help" className="sr-only">
              Select a common screen size preset or enter custom diagonal and aspect ratio numbers.
            </span>

            <div>
              <label htmlFor="tv-diag-input" className="block text-xs font-bold text-zinc-800 dark:text-zinc-200 mb-1.5">
                {t(locale, 'wave.tv.diag_label')} ({unit})
              </label>
              <input
                id="tv-diag-input"
                type="number"
                min="0.1"
                step="any"
                value={diagInput}
                onKeyDown={preventInvalidNumberKeys}
                aria-invalid={diagCheck.error !== null}
                aria-describedby={diagCheck.error ? 'tv-error' : 'tv-input-help'}
                onChange={(e) => {
                  if (e.target.value.includes('-')) return;
                  const v = e.target.value;
                  setDiagInput(v);
                  startTransition(() => setCalcDiag(v));
                }}
                className="w-full px-4 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 font-mono text-base text-zinc-900 dark:text-zinc-100 focus:ring-2 focus:ring-indigo-500/50"
              />
            </div>

            {/* Common Size Presets: 43", 50", 55", 65", 75", 85" */}
            <div className="flex flex-wrap gap-2">
              {COMMON_DIAGONALS.map((size) => (
                <button
                  key={size}
                  type="button"
                  onClick={() => {
                    const str = unit === 'cm' ? String(Math.round(size * 2.54)) : String(size);
                    setDiagInput(str);
                    startTransition(() => setCalcDiag(str));
                  }}
                  className="btn-gradient-hover px-3 py-1.5 rounded-xl bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-xs font-mono font-semibold cursor-pointer"
                >
                  {unit === 'cm' ? `${Math.round(size * 2.54)} cm` : `${size}"`}
                </button>
              ))}
            </div>

            {/* Aspect Ratio Selector */}
            <div className="space-y-2.5">
              <span className="block text-xs font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                Aspect Ratio
              </span>
              <div className="flex flex-wrap gap-2">
                {SCREEN_ASPECT_PRESETS.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    aria-pressed={selectedPreset === p.id}
                    onClick={() => selectPresetRatio(p.id)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-mono font-bold border cursor-pointer transition-all ${
                      selectedPreset === p.id
                        ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                        : 'bg-zinc-50 dark:bg-zinc-800 border-zinc-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300'
                    }`}
                  >
                    {p.label} <span className="font-sans text-[10px] opacity-75">({p.tag})</span>
                  </button>
                ))}
                <button
                  type="button"
                  aria-pressed={selectedPreset === 'custom'}
                  onClick={() => setSelectedPreset('custom')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer transition-all ${
                    selectedPreset === 'custom'
                      ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                      : 'bg-zinc-50 dark:bg-zinc-800 border-zinc-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300'
                  }`}
                >
                  Custom
                </button>
              </div>

              {selectedPreset === 'custom' && (
                <div className="calc-cq-inputs-2 pt-2">
                  <div>
                    <label htmlFor="tv-custom-w" className="block text-[11px] font-semibold text-zinc-600 dark:text-zinc-400 mb-1">
                      Ratio Width
                    </label>
                    <input
                      id="tv-custom-w"
                      type="number"
                      min="0.1"
                      step="any"
                      value={customW}
                      onKeyDown={preventInvalidNumberKeys}
                      aria-invalid={wCheck.error !== null}
                      aria-describedby="tv-input-help"
                      onChange={(e) => {
                        if (e.target.value.includes('-')) return;
                        const v = e.target.value;
                        setCustomW(v);
                        startTransition(() => setCalcW(v));
                      }}
                      className="w-full px-3 py-2 rounded-xl bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 font-mono text-sm"
                    />
                  </div>
                  <div>
                    <label htmlFor="tv-custom-h" className="block text-[11px] font-semibold text-zinc-600 dark:text-zinc-400 mb-1">
                      Ratio Height
                    </label>
                    <input
                      id="tv-custom-h"
                      type="number"
                      min="0.1"
                      step="any"
                      value={customH}
                      onKeyDown={preventInvalidNumberKeys}
                      aria-invalid={hCheck.error !== null}
                      aria-describedby="tv-input-help"
                      onChange={(e) => {
                        if (e.target.value.includes('-')) return;
                        const v = e.target.value;
                        setCustomH(v);
                        startTransition(() => setCalcH(v));
                      }}
                      className="w-full px-3 py-2 rounded-xl bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 font-mono text-sm"
                    />
                  </div>
                </div>
              )}
            </div>

            {firstError && (
              <p id="tv-error" role="alert" className="text-xs text-red-600 dark:text-red-400 flex items-center gap-1.5 font-medium">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{firstError}</span>
              </p>
            )}

            {/* Outputs */}
            {solution && (
              <div className="calc-cq-inputs-3 cls-card-contain">
                <div className="p-4 rounded-2xl bg-indigo-50/80 dark:bg-indigo-950/40 border border-indigo-200/80 dark:border-indigo-800/60">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                    {t(locale, 'wave.tv.width_label')}
                  </div>
                  <div className="text-xl font-black font-mono text-zinc-900 dark:text-white mt-0.5">
                    {formatNumber(solution.width, 2)} {solution.unit}
                  </div>
                </div>
                <div className="p-4 rounded-2xl bg-emerald-50/80 dark:bg-emerald-950/40 border border-emerald-200/80 dark:border-emerald-800/60">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                    {t(locale, 'wave.tv.height_label')}
                  </div>
                  <div className="text-xl font-black font-mono text-zinc-900 dark:text-white mt-0.5">
                    {formatNumber(solution.height, 2)} {solution.unit}
                  </div>
                </div>
                <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-900/70 border border-zinc-200/80 dark:border-zinc-800">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-zinc-500">
                    {t(locale, 'wave.tv.area_label')}
                  </div>
                  <div className="text-xl font-black font-mono text-zinc-900 dark:text-white mt-0.5">
                    {formatNumber(solution.area, 1)} {solution.unit}²
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Scaled SVG Screen Preview */}
          <div className="svg-stage-contain p-4 rounded-2xl bg-zinc-50/90 dark:bg-zinc-950/70 border border-zinc-200/80 dark:border-zinc-800/80 flex flex-col items-center justify-center">
            <svg
              viewBox="0 0 420 310"
              className="w-full h-auto max-w-[440px]"
              role="img"
              aria-label="Scaled screen preview illustrating width, height, and diagonal measurement"
            >
              {/* TV Frame */}
              <rect
                x={previewBox.x - 6}
                y={previewBox.y - 6}
                width={previewBox.w + 12}
                height={previewBox.h + 12}
                rx="8"
                className="fill-zinc-900 dark:fill-zinc-800 stroke-zinc-700"
                strokeWidth="2"
              />
              {/* Display Area */}
              <rect
                x={previewBox.x}
                y={previewBox.y}
                width={previewBox.w}
                height={previewBox.h}
                rx="4"
                className="fill-indigo-500/20 stroke-indigo-500"
                strokeWidth="1.5"
              />
              {/* TV Stand Neck */}
              <line x1="210" y1={previewBox.y + previewBox.h + 6} x2="210" y2={previewBox.y + previewBox.h + 22} className="stroke-zinc-600" strokeWidth="6" />
              <line x1="170" y1={previewBox.y + previewBox.h + 22} x2="250" y2={previewBox.y + previewBox.h + 22} className="stroke-zinc-600" strokeWidth="4" strokeLinecap="round" />

              {/* Diagonal Vector */}
              <line
                x1={previewBox.x}
                y1={previewBox.y + previewBox.h}
                x2={previewBox.x + previewBox.w}
                y2={previewBox.y}
                className="stroke-amber-400"
                strokeWidth="2.75"
                strokeDasharray="6 4"
              />

              {solution && (
                <>
                  <text x="210" y={previewBox.y - 16} textAnchor="middle" className="fill-indigo-600 dark:fill-indigo-400 text-xs font-mono font-bold">
                    W = {formatNumber(solution.width, 2)} {solution.unit}
                  </text>
                  <text
                    x={previewBox.x - 16}
                    y={previewBox.y + previewBox.h / 2}
                    textAnchor="middle"
                    transform={`rotate(-90 ${previewBox.x - 16} ${previewBox.y + previewBox.h / 2})`}
                    className="fill-emerald-600 dark:fill-emerald-400 text-xs font-mono font-bold"
                  >
                    H = {formatNumber(solution.height, 2)} {solution.unit}
                  </text>
                  <text x="210" y={previewBox.y + previewBox.h / 2 - 4} textAnchor="middle" className="fill-zinc-900 dark:fill-white text-sm font-mono font-black">
                    D = {formatNumber(solution.diagonal, 1)} {solution.unit}
                  </text>
                  <text x="210" y={previewBox.y + previewBox.h / 2 + 16} textAnchor="middle" className="fill-zinc-600 dark:fill-zinc-300 text-[11px] font-mono">
                    {solution.ratioW}:{solution.ratioH}
                  </text>
                </>
              )}
            </svg>
          </div>
        </div>

        {/* KaTeX Derivation & Common TV Comparison Table */}
        {solution && (
          <div className="derivation-contain pt-5 border-t border-zinc-200/80 dark:border-zinc-800/80 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="text-sm font-extrabold text-zinc-900 dark:text-white">
                {t(locale, 'wave.tv.table_h2')}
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

            <div className="calc-cq-inputs-3">
              {solution.steps.map((s) => (
                <div key={s.number} className="p-3.5 rounded-2xl bg-zinc-50 dark:bg-zinc-900/70 border border-zinc-200/70 dark:border-zinc-800 space-y-1">
                  <div className="text-[11px] font-bold text-indigo-600 dark:text-indigo-400">{s.title}</div>
                  <div className="text-xs font-mono font-bold text-zinc-900 dark:text-white">{s.result}</div>
                </div>
              ))}
            </div>

            <div className="overflow-x-auto rounded-2xl border border-zinc-200/80 dark:border-zinc-800">
              <table className="w-full text-left text-xs font-mono">
                <thead className="bg-zinc-50 dark:bg-zinc-800/80 text-zinc-600 dark:text-zinc-300 uppercase">
                  <tr>
                    <th className="px-4 py-2.5">TV Diagonal ({solution.ratioW}:{solution.ratioH})</th>
                    <th className="px-4 py-2.5">Width ({unit})</th>
                    <th className="px-4 py-2.5">Height ({unit})</th>
                    <th className="px-4 py-2.5">Area ({unit}²)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-200/60 dark:divide-zinc-800/60">
                  {COMMON_DIAGONALS.map((d) => {
                    const scaledD = unit === 'cm' ? Math.round(d * 2.54) : d;
                    const row = calculateScreenDimensions(scaledD, solution.ratioW, solution.ratioH, unit);
                    return (
                      <tr key={d}>
                        <td className="px-4 py-2 font-bold text-zinc-900 dark:text-white">{scaledD} {unit}</td>
                        <td className="px-4 py-2 text-indigo-600 dark:text-indigo-400">{formatNumber(row.width, 1)} {unit}</td>
                        <td className="px-4 py-2 text-emerald-600 dark:text-emerald-400">{formatNumber(row.height, 1)} {unit}</td>
                        <td className="px-4 py-2 text-zinc-500">{formatNumber(row.area, 0)} {unit}²</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};

