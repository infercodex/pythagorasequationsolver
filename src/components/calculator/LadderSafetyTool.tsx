import React, { startTransition, useMemo, useState } from 'react';
import {
  calculateLadderSafety,
  type LadderSafetyResult,
  type LadderUnit,
} from '../../utils/ladderMath';
import { formatNumber } from '../../utils/pythagorasMath';
import {
  preventInvalidNumberKeys,
  validatePositiveInput,
} from '../../utils/inputValidation';
import { t } from '../../utils/i18n';
import { AlertCircle, CheckCircle2, RotateCcw, ShieldCheck } from 'lucide-react';

interface LadderSafetyToolProps {
  locale?: string;
}

export const LadderSafetyTool: React.FC<LadderSafetyToolProps> = ({
  locale = 'en',
}) => {
  const [unit, setUnit] = useState<LadderUnit>('ft');
  const [heightInput, setHeightInput] = useState<string>('16');
  const [calcHeight, setCalcHeight] = useState<string>('16');
  const [extendRoof, setExtendRoof] = useState<boolean>(true);
  const [pitchBias, setPitchBias] = useState<number>(0); // -35% to +35% standoff adjustment around OSHA 4:1
  const [calcPitchBias, setCalcPitchBias] = useState<number>(0);

  const heightCheck = useMemo(
    () => validatePositiveInput(heightInput, t(locale, 'wave.ladder.height_label')),
    [heightInput, locale]
  );
  const deferredHeightCheck = useMemo(
    () => validatePositiveInput(calcHeight, 'Vertical height'),
    [calcHeight]
  );

  const solution = useMemo<LadderSafetyResult | null>(() => {
    if (deferredHeightCheck.value === null) return null;
    const oshaBase = deferredHeightCheck.value / 4;
    const customBase =
      calcPitchBias === 0
        ? undefined
        : Math.max(0.2, oshaBase * (1 + calcPitchBias / 100));
    return calculateLadderSafety(
      deferredHeightCheck.value,
      extendRoof,
      unit,
      customBase
    );
  }, [deferredHeightCheck.value, extendRoof, unit, calcPitchBias]);

  // 2D Elevation Diagram Geometry
  const elevationGeom = useMemo(() => {
    const angleDeg = solution?.pitchAngleDeg ?? 75.96;
    const rad = (angleDeg * Math.PI) / 180;
    const wallX = 115;
    const groundY = 250;
    const wallTopY = 85;
    const wallPxH = groundY - wallTopY; // 165px
    const rawBasePx = wallPxH / Math.max(0.25, Math.tan(rad));
    const clampedBasePx = Math.min(220, Math.max(24, rawBasePx));
    const footX = wallX + clampedBasePx;
    // Extend past roof line proportionally if checked
    const extFactor = extendRoof ? 1.18 : 1;
    const topX = wallX - (clampedBasePx * (extFactor - 1));
    const topY = wallTopY - (wallPxH * (extFactor - 1));
    return { wallX, groundY, wallTopY, footX, topX, topY, angleDeg };
  }, [solution, extendRoof]);

  const liveAnnouncement = solution
    ? `Result updated: Base standoff is ${formatNumber(solution.baseStandoff, 2)} ${unit}, pitch angle is ${formatNumber(solution.pitchAngleDeg, 1)} degrees (${solution.isOshaCompliant ? 'Safe OSHA zone' : 'Dangerous pitch'}), minimum ladder length is ${formatNumber(solution.minimumLadderLength, 2)} ${unit}.`
    : heightCheck.error || 'Enter vertical wall or eave height.';

  return (
    <section
      id="calculator"
      aria-labelledby="ladder-tool-heading"
      className="calc-container space-y-8"
    >
      <div role="status" aria-live="polite" aria-atomic="true" className="sr-only">
        {liveAnnouncement}
      </div>

      <div className="p-6 md:p-8 rounded-3xl glass-panel shadow-xl space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-zinc-200/80 dark:border-zinc-800/80">
          <div>
            <h2
              id="ladder-tool-heading"
              className="text-lg font-extrabold text-zinc-900 dark:text-white flex items-center gap-2"
            >
              <ShieldCheck className="w-5 h-5 text-indigo-500" />
              <span>{t(locale, 'wave.ladder.h1')}</span>
            </h2>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5 font-mono">
              OSHA 4:1 Rule: base = h / 4 · L = √(h² + base²) · θ ≈ 75.5°–76°
            </p>
          </div>

          <div className="flex items-center gap-2">
            <div
              role="group"
              aria-label="Ladder measurement unit"
              className="inline-flex p-1 rounded-xl bg-zinc-200/70 dark:bg-zinc-800 border border-zinc-300/60 dark:border-zinc-700/60"
            >
              {(['ft', 'm'] as const).map((u) => (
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
                  {u === 'ft' ? 'Feet (ft)' : 'Meters (m)'}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => {
                setUnit('ft');
                setHeightInput('16');
                setExtendRoof(true);
                setPitchBias(0);
                startTransition(() => {
                  setCalcHeight('16');
                  setCalcPitchBias(0);
                });
              }}
              aria-label="Reset ladder calculator"
              className="p-2 rounded-xl text-zinc-500 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="calc-cq-split-even">
          {/* Controls & Safety Gauge */}
          <div className="space-y-5">
            <div>
              <label htmlFor="ladder-height-input" className="block text-xs font-bold text-zinc-800 dark:text-zinc-200 mb-1.5">
                {t(locale, 'wave.ladder.height_label')} ({unit})
              </label>
              <input
                id="ladder-height-input"
                type="number"
                min="1"
                step="any"
                value={heightInput}
                onKeyDown={preventInvalidNumberKeys}
                aria-invalid={heightCheck.error !== null}
                aria-describedby={heightCheck.error ? 'ladder-error' : 'ladder-help'}
                onChange={(e) => {
                  if (e.target.value.includes('-')) return;
                  const v = e.target.value;
                  setHeightInput(v);
                  startTransition(() => setCalcHeight(v));
                }}
                className="w-full px-4 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 font-mono text-base text-zinc-900 dark:text-zinc-100 focus:ring-2 focus:ring-indigo-500/50"
              />
              <span id="ladder-help" className="sr-only">
                Enter the vertical wall height from ground to the top contact point.
              </span>
              {heightCheck.error && (
                <p id="ladder-error" role="alert" className="mt-1.5 text-xs text-red-600 dark:text-red-400 flex items-center gap-1.5 font-medium">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{heightCheck.error}</span>
                </p>
              )}
            </div>

            {/* +3ft Roof Extension Checkbox */}
            <label
              htmlFor="ladder-roof-checkbox"
              className="flex items-center gap-3 p-3.5 rounded-2xl bg-zinc-50/90 dark:bg-zinc-900/70 border border-zinc-200/80 dark:border-zinc-800 cursor-pointer"
            >
              <input
                id="ladder-roof-checkbox"
                type="checkbox"
                checked={extendRoof}
                aria-describedby="ladder-help"
                onChange={(e) => startTransition(() => setExtendRoof(e.target.checked))}
                className="w-4 h-4 accent-indigo-600 rounded"
              />
              <span className="text-xs font-semibold text-zinc-800 dark:text-zinc-200">
                {t(locale, 'wave.ladder.roof_extend')}
              </span>
            </label>

            {/* Standoff / Pitch Angle Test Slider */}
            <div className="p-4 rounded-2xl bg-zinc-50/90 dark:bg-zinc-900/70 border border-zinc-200/80 dark:border-zinc-800 space-y-2">
              <div className="flex justify-between items-center text-xs font-semibold">
                <label htmlFor="ladder-pitch-slider" className="text-zinc-700 dark:text-zinc-300">
                  Test Base Standoff Pitch
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setPitchBias(0);
                    startTransition(() => setCalcPitchBias(0));
                  }}
                  className="text-[11px] font-mono text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
                >
                  Snap to 4:1
                </button>
              </div>
              <input
                id="ladder-pitch-slider"
                type="range"
                min="-60"
                max="120"
                step="5"
                value={pitchBias}
                aria-label="Adjust ladder pitch angle bias"
                aria-describedby="ladder-pitch-help"
                aria-valuemin={-60}
                aria-valuemax={120}
                aria-valuenow={pitchBias}
                onChange={(e) => {
                  const v = Number(e.target.value);
                  setPitchBias(v);
                  startTransition(() => setCalcPitchBias(v));
                }}
                className="w-full accent-indigo-600 cursor-pointer"
              />
              <div id="ladder-pitch-help" className="flex justify-between text-[10px] font-mono text-zinc-400">
                <span>Steeper (&gt;79° Tip Risk)</span>
                <span>0%: Exact OSHA 4:1</span>
                <span>Shallower (&lt;71° Slip Risk)</span>
              </div>
            </div>

            {/* Safety Gauge & Results */}
            {solution && (
              <div className="space-y-3 cls-card-contain">
                <div
                  className={`p-4 rounded-2xl border flex items-center justify-between gap-3 ${
                    solution.isOshaCompliant
                      ? 'bg-emerald-50/80 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800'
                      : 'bg-red-50/80 dark:bg-red-950/40 border-red-200 dark:border-red-800'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    {solution.isOshaCompliant ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                    ) : (
                      <AlertCircle className="w-5 h-5 text-red-600 dark:text-red-400 shrink-0" />
                    )}
                    <div>
                      <div className="text-xs font-extrabold uppercase tracking-wider text-zinc-900 dark:text-white">
                        {solution.isOshaCompliant
                          ? t(locale, 'wave.ladder.safe_zone')
                          : t(locale, 'wave.ladder.danger_pitch')}
                      </div>
                      <div className="text-[11px] font-mono text-zinc-600 dark:text-zinc-300">
                        {t(locale, 'wave.ladder.pitch_label')}: {formatNumber(solution.pitchAngleDeg, 2)}°
                      </div>
                    </div>
                  </div>
                  <span className="text-lg font-black font-mono text-zinc-900 dark:text-white">
                    {formatNumber(solution.pitchAngleDeg, 1)}°
                  </span>
                </div>

                <div className="calc-cq-inputs-2">
                  <div className="p-4 rounded-2xl bg-indigo-50/80 dark:bg-indigo-950/40 border border-indigo-200/80 dark:border-indigo-800/60">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                      {t(locale, 'wave.ladder.base_label')}
                    </div>
                    <div className="text-xl font-black font-mono text-zinc-900 dark:text-white mt-0.5">
                      {formatNumber(solution.baseStandoff, 2)} {solution.unit}
                    </div>
                  </div>
                  <div className="p-4 rounded-2xl bg-amber-50/80 dark:bg-amber-950/40 border border-amber-200/80 dark:border-amber-800/60">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">
                      {t(locale, 'wave.ladder.length_label')}
                    </div>
                    <div className="text-xl font-black font-mono text-zinc-900 dark:text-white mt-0.5">
                      {formatNumber(solution.minimumLadderLength, 2)} {solution.unit}
                    </div>
                    <div className="text-[10px] font-mono text-zinc-500">
                      Reach: {formatNumber(solution.workingLength, 2)} {solution.unit}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Interactive 2D Elevation Diagram */}
          <div className="svg-stage-contain p-4 rounded-2xl bg-zinc-50/90 dark:bg-zinc-950/70 border border-zinc-200/80 dark:border-zinc-800/80 flex flex-col items-center justify-center">
            <svg
              viewBox="0 0 420 310"
              className="w-full h-auto max-w-[440px]"
              role="img"
              aria-label="2D wall elevation showing vertical wall height, OSHA 4:1 base standoff, ladder pitch angle, and optional roof extension"
            >
              {/* Building Wall & Roof Eave */}
              <rect x="40" y={elevationGeom.wallTopY} width={elevationGeom.wallX - 40} height={elevationGeom.groundY - elevationGeom.wallTopY} className="fill-zinc-300/60 dark:fill-zinc-800 stroke-zinc-400 dark:stroke-zinc-600" strokeWidth="1.5" />
              <line x1="25" y1={elevationGeom.groundY} x2="395" y2={elevationGeom.groundY} className="stroke-zinc-500" strokeWidth="2.5" />

              {/* Standoff Floor Line b */}
              <line x1={elevationGeom.wallX} y1={elevationGeom.groundY} x2={elevationGeom.footX} y2={elevationGeom.groundY} className="stroke-indigo-500" strokeWidth="3.5" />
              {/* Vertical Height Line h */}
              <line x1={elevationGeom.wallX} y1={elevationGeom.wallTopY} x2={elevationGeom.wallX} y2={elevationGeom.groundY} className="stroke-emerald-500" strokeWidth="3.5" />

              {/* Ladder Working Reach */}
              <line x1={elevationGeom.footX} y1={elevationGeom.groundY} x2={elevationGeom.wallX} y2={elevationGeom.wallTopY} className={solution?.isOshaCompliant ? 'stroke-amber-500' : 'stroke-red-500'} strokeWidth="4.5" strokeLinecap="round" />

              {/* Optional +3ft Roof Extension */}
              {extendRoof && (
                <line x1={elevationGeom.wallX} y1={elevationGeom.wallTopY} x2={elevationGeom.topX} y2={elevationGeom.topY} className="stroke-amber-400" strokeWidth="4" strokeDasharray="5 3" strokeLinecap="round" />
              )}

              {/* Angle Arc near Ladder Foot */}
              <circle cx={elevationGeom.footX} cy={elevationGeom.groundY} r="4.5" className="fill-amber-500" />
              <text x={elevationGeom.footX - 38} y={elevationGeom.groundY - 12} textAnchor="end" className="fill-amber-600 dark:fill-amber-400 text-xs font-mono font-bold">
                θ = {formatNumber(elevationGeom.angleDeg, 1)}°
              </text>

              {solution && (
                <>
                  <text x={(elevationGeom.wallX + elevationGeom.footX) / 2} y={elevationGeom.groundY + 20} textAnchor="middle" className="fill-indigo-600 dark:fill-indigo-400 text-xs font-mono font-bold">
                    base = {formatNumber(solution.baseStandoff, 2)} {unit}
                  </text>
                  <text x="76" y={(elevationGeom.wallTopY + elevationGeom.groundY) / 2} textAnchor="middle" className="fill-emerald-700 dark:fill-emerald-300 text-xs font-mono font-bold">
                    h={formatNumber(solution.verticalHeight, 1)}{unit}
                  </text>
                  <text x={(elevationGeom.wallX + elevationGeom.footX) / 2 + 16} y={(elevationGeom.wallTopY + elevationGeom.groundY) / 2 - 6} textAnchor="start" className="fill-zinc-900 dark:fill-white text-xs font-mono font-black">
                    L = {formatNumber(solution.minimumLadderLength, 2)} {unit}
                  </text>
                </>
              )}
            </svg>
          </div>
        </div>

        {/* OSHA Safety Checklist */}
        {solution && (
          <div className="derivation-contain pt-5 border-t border-zinc-200/80 dark:border-zinc-800/80 space-y-3">
            <h3 className="text-sm font-extrabold text-zinc-900 dark:text-white">
              {t(locale, 'wave.ladder.checklist_h2')}
            </h3>
            <ul className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs text-zinc-700 dark:text-zinc-300">
              {solution.checklist.map((item) => (
                <li key={item} className="p-3.5 rounded-2xl bg-zinc-50 dark:bg-zinc-900/70 border border-zinc-200/80 dark:border-zinc-800 flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </section>
  );
};

