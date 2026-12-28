import React, { startTransition, useEffect, useMemo, useState } from 'react';
import {
  solve306090,
  solve454590,
  solveHypotenuse,
  formatFeetInches,
  type ExactValue,
  type Triangle306090Mode,
  type Triangle454590Mode,
} from '../../utils/dedicatedCalculators';
import { formatNumber } from '../../utils/pythagorasMath';
import {
  preventInvalidNumberKeys,
  validatePositiveInput,
} from '../../utils/inputValidation';
import { AlertCircle, Check, Compass, Copy, RotateCcw } from 'lucide-react';

/**
 * Interactive tools for the dedicated calculator pages
 * (/30-60-90-triangle-calculator/, /45-45-90-triangle-calculator/,
 * /hypotenuse-calculator/). English only, matching the pages.
 * URL params are honoured so the SolveMathAction schema targets are real:
 *   special pages: ?value=5&mode=shortLeg (mode names per page)
 *   hypotenuse:    ?a=3&b=4
 */

// ------------------------------------------------------------- shared pieces

interface ModeOption<T extends string> {
  id: T;
  label: string;
  hint: string;
}

function ModePicker<T extends string>({
  label,
  options,
  value,
  onChange,
  accent,
}: {
  label: string;
  options: Array<ModeOption<T>>;
  value: T;
  onChange: (v: T) => void;
  accent: 'emerald' | 'indigo' | 'amber';
}) {
  const active =
    accent === 'emerald'
      ? 'bg-emerald-50/90 dark:bg-emerald-950/60 border-emerald-400 dark:border-emerald-500 text-emerald-800 dark:text-emerald-200 font-bold'
      : accent === 'amber'
        ? 'bg-amber-50/90 dark:bg-amber-950/60 border-amber-400 dark:border-amber-500 text-amber-800 dark:text-amber-200 font-bold'
        : 'bg-indigo-50/90 dark:bg-indigo-950/60 border-indigo-400 dark:border-indigo-500 text-indigo-800 dark:text-indigo-200 font-bold';
  return (
    <div>
      <span className="block text-xs font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-2">
        {label}
      </span>
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
        {options.map((opt) => (
          <button
            key={opt.id}
            type="button"
            aria-pressed={value === opt.id}
            onClick={() => onChange(opt.id)}
            className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
              value === opt.id
                ? active
                : 'bg-zinc-50 dark:bg-zinc-800/70 border-zinc-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300'
            }`}
          >
            <span className="text-xs block">{opt.label}</span>
            <span className="text-[10px] font-mono text-zinc-400">{opt.hint}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

function NumberField({
  id,
  label,
  value,
  onChange,
  error,
  onReset,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
  error: string | null;
  onReset?: () => void;
}) {
  return (
    <div>
      <div className="flex items-center justify-between text-xs font-semibold mb-1.5">
        <label htmlFor={id} className="text-zinc-800 dark:text-zinc-200">
          {label}
        </label>
        {onReset && (
          <button
            type="button"
            onClick={onReset}
            className="text-[11px] text-zinc-500 hover:text-zinc-900 dark:hover:text-white inline-flex items-center gap-1 cursor-pointer"
          >
            <RotateCcw className="w-3 h-3" />
            <span>Reset</span>
          </button>
        )}
      </div>
      <input
        id={id}
        type="number"
        min="0.0001"
        step="any"
        inputMode="decimal"
        value={value}
        onKeyDown={preventInvalidNumberKeys}
        onChange={(e) => {
          if (e.target.value.includes('-')) return;
          onChange(e.target.value);
        }}
        aria-invalid={error !== null}
        aria-describedby={error ? `${id}-error` : undefined}
        className={`w-full px-4 py-3 rounded-xl bg-zinc-50 dark:bg-zinc-800/90 border font-mono text-base text-zinc-900 dark:text-zinc-100 focus:ring-2 transition-all ${
          error
            ? 'border-red-500 focus:ring-red-500/40'
            : 'border-zinc-200 dark:border-zinc-700 focus:ring-indigo-500/50'
        }`}
      />
      {error && (
        <p
          id={`${id}-error`}
          role="alert"
          className="mt-2 text-xs text-red-600 dark:text-red-400 flex items-center gap-1.5 font-medium"
        >
          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
          <span>{error}</span>
        </p>
      )}
    </div>
  );
}

function ResultCard({
  label,
  value,
  unit,
  highlight = false,
}: {
  label: string;
  value: ExactValue;
  unit?: string;
  highlight?: boolean;
}) {
  const showDecimal =
    value.exactIsApprox || Math.abs(value.decimal - Number(value.exact)) > 1e-9;
  return (
    <div
      className={`p-4 rounded-2xl border ${
        highlight
          ? 'bg-indigo-50/80 dark:bg-indigo-950/50 border-indigo-300 dark:border-indigo-700'
          : 'bg-zinc-50 dark:bg-zinc-800/70 border-zinc-200 dark:border-zinc-700'
      }`}
    >
      <span className="block text-[11px] font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
        {label}
      </span>
      <span className="block mt-1 font-mono text-lg sm:text-xl font-black text-zinc-900 dark:text-white break-words">
        {value.exact}
        {unit ? <span className="text-sm font-bold text-zinc-500"> {unit}</span> : null}
      </span>
      {showDecimal && !value.exactIsApprox && (
        <span className="block text-xs font-mono text-zinc-500 dark:text-zinc-400 mt-0.5">
          ≈ {formatNumber(value.decimal)}
          {unit ? ` ${unit}` : ''}
        </span>
      )}
    </div>
  );
}

function StepsBlock({ steps, copyLabel }: { steps: string[]; copyLabel: string }) {
  const [copied, setCopied] = useState(false);
  const handleCopy = () => {
    if (typeof navigator === 'undefined') return;
    navigator.clipboard.writeText(steps.join('\n'));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  return (
    <div className="rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 bg-white/70 dark:bg-zinc-900/70 p-5 space-y-3">
      <div className="flex items-center justify-between gap-3">
        <h3 className="text-sm font-extrabold text-zinc-900 dark:text-white">
          <strong>Step-by-step working</strong>
        </h3>
        <button
          type="button"
          onClick={handleCopy}
          className="text-[11px] font-semibold text-zinc-500 hover:text-indigo-600 dark:hover:text-indigo-400 inline-flex items-center gap-1 cursor-pointer"
          aria-label={copyLabel}
        >
          {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
          <span>{copied ? 'Copied' : 'Copy steps'}</span>
        </button>
      </div>
      <ol className="space-y-2 text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed list-decimal pl-5">
        {steps.map((step, i) => (
          <li key={i}>{step}</li>
        ))}
      </ol>
    </div>
  );
}

/** Proportional right-triangle diagram: right angle bottom-left. */
function TriangleDiagram({
  legA,
  legB,
  labelA,
  labelB,
  labelC,
  angleTop,
  angleRight,
}: {
  /** Vertical leg length (relative). */
  legA: number;
  /** Horizontal leg length (relative). */
  legB: number;
  labelA: string;
  labelB: string;
  labelC: string;
  angleTop: string;
  angleRight: string;
}) {
  const width = 400;
  const height = 290;
  const padX = 70;
  const padY = 46;
  const scale = Math.min((width - padX * 2) / legB, (height - padY * 2) / legA);
  const Cx = padX;
  const Cy = height - padY;
  const Bx = Cx + legB * scale;
  const Ay = Cy - legA * scale;
  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className="w-full h-auto"
      role="img"
      aria-label={`Right triangle diagram: vertical side ${labelA}, horizontal side ${labelB}, hypotenuse ${labelC}`}
    >
      <polygon
        points={`${Cx},${Ay} ${Bx},${Cy} ${Cx},${Cy}`}
        className="fill-indigo-500/10 stroke-indigo-500"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <path
        d={`M ${Cx + 18} ${Cy} L ${Cx + 18} ${Cy - 18} L ${Cx} ${Cy - 18}`}
        fill="none"
        className="stroke-zinc-400"
        strokeWidth="1.5"
      />
      <text x={Cx - 10} y={(Ay + Cy) / 2} textAnchor="end" className="fill-zinc-700 dark:fill-zinc-200" fontSize="14" fontWeight="700">
        {labelA}
      </text>
      <text x={(Cx + Bx) / 2} y={Cy + 24} textAnchor="middle" className="fill-zinc-700 dark:fill-zinc-200" fontSize="14" fontWeight="700">
        {labelB}
      </text>
      <text
        x={(Cx + Bx) / 2 + 14}
        y={(Ay + Cy) / 2 - 10}
        textAnchor="middle"
        className="fill-indigo-600 dark:fill-indigo-300"
        fontSize="14"
        fontWeight="800"
      >
        {labelC}
      </text>
      <text x={Cx + 12} y={Ay + 22} className="fill-zinc-500 dark:fill-zinc-400" fontSize="12" fontWeight="600">
        {angleTop}
      </text>
      <text x={Bx - 34} y={Cy - 10} className="fill-zinc-500 dark:fill-zinc-400" fontSize="12" fontWeight="600">
        {angleRight}
      </text>
      <text x={Cx + 24} y={Cy - 8} className="fill-zinc-500 dark:fill-zinc-400" fontSize="12" fontWeight="600">
        90°
      </text>
    </svg>
  );
}

function ToolShell({
  id,
  title,
  subtitle,
  announcement,
  children,
}: {
  id: string;
  title: string;
  subtitle: string;
  announcement: string;
  children: React.ReactNode;
}) {
  return (
    <section id="calculator" aria-labelledby={id} className="calc-container space-y-8">
      <div role="status" aria-live="polite" aria-atomic="true" className="sr-only">
        {announcement}
      </div>
      <div className="p-6 md:p-8 rounded-3xl glass-panel shadow-xl space-y-6">
        <div className="pb-5 border-b border-zinc-200/80 dark:border-zinc-800/80">
          <h2
            id={id}
            className="text-lg font-extrabold text-zinc-900 dark:text-white flex items-center gap-2"
          >
            <Compass className="w-5 h-5 text-indigo-500" />
            <span>{title}</span>
          </h2>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">{subtitle}</p>
        </div>
        {children}
      </div>
    </section>
  );
}

/** Read ?value=&mode= once on mount (SolveMathAction targets). */
function useUrlParams<T extends string>(
  validModes: readonly T[],
  setMode: (m: T) => void,
  setValue: (v: string) => void
) {
  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const mode = params.get('mode');
      if (mode && (validModes as readonly string[]).includes(mode)) setMode(mode as T);
      const value = params.get('value');
      if (value && Number(value) > 0) setValue(value);
    } catch {
      /* no-op */
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}

// --------------------------------------------------------------- 30-60-90

const MODES_306090: Array<ModeOption<Triangle306090Mode>> = [
  { id: 'shortLeg', label: 'Short leg (a)', hint: 'Opp 30°' },
  { id: 'longLeg', label: 'Long leg (b)', hint: 'Opp 60°' },
  { id: 'hypotenuse', label: 'Hypotenuse (c)', hint: 'Opp 90°' },
  { id: 'area', label: 'Area', hint: '(a·b)/2' },
  { id: 'perimeter', label: 'Perimeter', hint: 'a+b+c' },
  { id: 'altitude', label: 'Altitude', hint: 'To hypotenuse' },
];

export const Triangle306090Tool: React.FC = () => {
  const [mode, setMode] = useState<Triangle306090Mode>('shortLeg');
  const [valueInput, setValueInput] = useState('5');
  const [calcValue, setCalcValue] = useState('5');
  useUrlParams(
    MODES_306090.map((m) => m.id),
    (m) => setMode(m),
    (v) => {
      setValueInput(v);
      setCalcValue(v);
    }
  );

  const inputCheck = useMemo(
    () => validatePositiveInput(valueInput, 'Known value'),
    [valueInput]
  );
  const solution = useMemo(() => {
    const parsed = Number(calcValue);
    if (!Number.isFinite(parsed) || parsed <= 0) return null;
    try {
      return solve306090(mode, parsed);
    } catch {
      return null;
    }
  }, [mode, calcValue]);

  const announcement = solution
    ? `Result updated: short leg ${solution.shortLeg.exact}, long leg ${solution.longLeg.exact}, hypotenuse ${solution.hypotenuse.exact}.`
    : inputCheck.error || 'Enter a positive value.';

  return (
    <ToolShell
      id="triangle-306090-tool-title"
      title="30-60-90 Triangle Calculator"
      subtitle="Enter any one known value — side, area, perimeter or altitude — and get every side in exact radical form."
      announcement={announcement}
    >
      <div className="calc-cq-split">
        <div className="space-y-5">
          <ModePicker
            label="Known value given"
            options={MODES_306090}
            value={mode}
            onChange={setMode}
            accent="emerald"
          />
          <NumberField
            id="t306090-value"
            label="Value"
            value={valueInput}
            error={inputCheck.error}
            onReset={() => {
              setValueInput('5');
              setCalcValue('5');
              setMode('shortLeg');
            }}
            onChange={(val) => {
              setValueInput(val);
              startTransition(() => setCalcValue(val));
            }}
          />
          {solution && (
            <div className="grid grid-cols-2 gap-3">
              <ResultCard label="Short leg a (opp 30°)" value={solution.shortLeg} />
              <ResultCard label="Long leg b (opp 60°)" value={solution.longLeg} />
              <ResultCard label="Hypotenuse c" value={solution.hypotenuse} highlight />
              <ResultCard label="Altitude to c" value={solution.altitude} />
              <ResultCard label="Area" value={solution.area} />
              <ResultCard label="Perimeter" value={solution.perimeter} />
            </div>
          )}
        </div>
        <div className="space-y-4">
          <TriangleDiagram
            legA={1}
            legB={Math.sqrt(3)}
            labelA={solution ? `a = ${solution.shortLeg.exact}` : 'a'}
            labelB={solution ? `b = ${solution.longLeg.exact}` : 'b'}
            labelC={solution ? `c = ${solution.hypotenuse.exact}` : 'c'}
            angleTop="60°"
            angleRight="30°"
          />
          <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
            The short leg always sits opposite the 30° angle and is exactly half the
            hypotenuse. Angles are fixed at 30°–60°–90°; only the size changes.
          </p>
        </div>
      </div>
      {solution && <StepsBlock steps={solution.steps} copyLabel="Copy 30-60-90 working" />}
    </ToolShell>
  );
};

// --------------------------------------------------------------- 45-45-90

const MODES_454590: Array<ModeOption<Triangle454590Mode>> = [
  { id: 'leg', label: 'Leg (a = b)', hint: 'Opp 45°' },
  { id: 'hypotenuse', label: 'Hypotenuse (c)', hint: 'Opp 90°' },
  { id: 'area', label: 'Area', hint: 'L²/2' },
  { id: 'perimeter', label: 'Perimeter', hint: '2L + c' },
  { id: 'altitude', label: 'Altitude', hint: 'To hypotenuse' },
];

export const Triangle454590Tool: React.FC = () => {
  const [mode, setMode] = useState<Triangle454590Mode>('leg');
  const [valueInput, setValueInput] = useState('5');
  const [calcValue, setCalcValue] = useState('5');
  useUrlParams(
    MODES_454590.map((m) => m.id),
    (m) => setMode(m),
    (v) => {
      setValueInput(v);
      setCalcValue(v);
    }
  );

  const inputCheck = useMemo(
    () => validatePositiveInput(valueInput, 'Known value'),
    [valueInput]
  );
  const solution = useMemo(() => {
    const parsed = Number(calcValue);
    if (!Number.isFinite(parsed) || parsed <= 0) return null;
    try {
      return solve454590(mode, parsed);
    } catch {
      return null;
    }
  }, [mode, calcValue]);

  const announcement = solution
    ? `Result updated: legs ${solution.leg.exact}, hypotenuse ${solution.hypotenuse.exact}.`
    : inputCheck.error || 'Enter a positive value.';

  return (
    <ToolShell
      id="triangle-454590-tool-title"
      title="45-45-90 Triangle Calculator"
      subtitle="Enter any one known value — leg, hypotenuse, area, perimeter or altitude — and get exact radical results."
      announcement={announcement}
    >
      <div className="calc-cq-split">
        <div className="space-y-5">
          <ModePicker
            label="Known value given"
            options={MODES_454590}
            value={mode}
            onChange={setMode}
            accent="indigo"
          />
          <NumberField
            id="t454590-value"
            label="Value"
            value={valueInput}
            error={inputCheck.error}
            onReset={() => {
              setValueInput('5');
              setCalcValue('5');
              setMode('leg');
            }}
            onChange={(val) => {
              setValueInput(val);
              startTransition(() => setCalcValue(val));
            }}
          />
          {solution && (
            <div className="grid grid-cols-2 gap-3">
              <ResultCard label="Legs a = b" value={solution.leg} />
              <ResultCard label="Hypotenuse c" value={solution.hypotenuse} highlight />
              <ResultCard label="Altitude to c" value={solution.altitude} />
              <ResultCard label="Area" value={solution.area} />
              <ResultCard label="Perimeter" value={solution.perimeter} />
            </div>
          )}
        </div>
        <div className="space-y-4">
          <TriangleDiagram
            legA={1}
            legB={1}
            labelA={solution ? `a = ${solution.leg.exact}` : 'a'}
            labelB={solution ? `b = ${solution.leg.exact}` : 'b'}
            labelC={solution ? `c = ${solution.hypotenuse.exact}` : 'c'}
            angleTop="45°"
            angleRight="45°"
          />
          <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
            Half a square cut along its diagonal: the legs are equal and the hypotenuse
            is always leg × √2. Angles are fixed at 45°–45°–90°.
          </p>
        </div>
      </div>
      {solution && <StepsBlock steps={solution.steps} copyLabel="Copy 45-45-90 working" />}
    </ToolShell>
  );
};

// -------------------------------------------------------------- hypotenuse

type HypMode = 'legs' | 'legAngle' | 'legArea';
const MODES_HYP: Array<ModeOption<HypMode>> = [
  { id: 'legs', label: 'Two legs', hint: 'c = √(a²+b²)' },
  { id: 'legAngle', label: 'Leg + angle', hint: 'Trig ratios' },
  { id: 'legArea', label: 'Leg + area', hint: 'b = 2A/a' },
];

const UNITS = ['units', 'cm', 'm', 'in', 'ft', 'yd'] as const;

export const HypotenuseTool: React.FC = () => {
  const [mode, setMode] = useState<HypMode>('legs');
  const [aInput, setAInput] = useState('3');
  const [bInput, setBInput] = useState('4');
  const [angleInput, setAngleInput] = useState('30');
  const [position, setPosition] = useState<'adjacent' | 'opposite'>('adjacent');
  const [areaInput, setAreaInput] = useState('6');
  const [unit, setUnit] = useState<(typeof UNITS)[number]>('units');

  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const a = params.get('a');
      const b = params.get('b');
      if (a && Number(a) > 0) setAInput(a);
      if (b && Number(b) > 0) setBInput(b);
    } catch {
      /* no-op */
    }
  }, []);

  const aCheck = useMemo(() => validatePositiveInput(aInput, 'Leg a'), [aInput]);
  const bCheck = useMemo(() => validatePositiveInput(bInput, 'Leg b'), [bInput]);
  const areaCheck = useMemo(() => validatePositiveInput(areaInput, 'Area'), [areaInput]);
  const angleParsed = Number(angleInput);
  const angleError =
    angleInput.trim() === '' || !Number.isFinite(angleParsed) || angleParsed <= 0 || angleParsed >= 90
      ? 'Acute angle must be between 0 and 90 degrees (exclusive).'
      : null;

  const solution = useMemo(() => {
    try {
      if (mode === 'legs') {
        if (aCheck.value === null || bCheck.value === null) return null;
        return solveHypotenuse({ kind: 'legs', a: aCheck.value, b: bCheck.value });
      }
      if (mode === 'legArea') {
        if (aCheck.value === null || areaCheck.value === null) return null;
        return solveHypotenuse({ kind: 'legArea', leg: aCheck.value, area: areaCheck.value });
      }
      if (aCheck.value === null || angleError) return null;
      return solveHypotenuse({
        kind: 'legAngle',
        leg: aCheck.value,
        angleDeg: angleParsed,
        position,
      });
    } catch {
      return null;
    }
  }, [mode, aCheck.value, bCheck.value, areaCheck.value, angleParsed, angleError, position]);

  const announcement = solution
    ? `Result updated: hypotenuse ${solution.hypotenuse.exact}, approximately ${formatNumber(solution.hypotenuse.decimal)} ${unit}.`
    : 'Enter positive values to calculate the hypotenuse.';

  const unitLabel = unit === 'units' ? '' : unit;

  return (
    <ToolShell
      id="hypotenuse-tool-title"
      title="Hypotenuse Calculator"
      subtitle="Find the hypotenuse from two legs, a leg and an acute angle, or a leg and the area — exact radical plus decimal."
      announcement={announcement}
    >
      <div className="calc-cq-split">
        <div className="space-y-5">
          <ModePicker
            label="What do you know?"
            options={MODES_HYP}
            value={mode}
            onChange={setMode}
            accent="amber"
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <NumberField
              id="hyp-leg-a"
              label={mode === 'legs' ? 'Leg a' : 'Known leg a'}
              value={aInput}
              error={aCheck.error}
              onChange={setAInput}
            />
            {mode === 'legs' && (
              <NumberField
                id="hyp-leg-b"
                label="Leg b"
                value={bInput}
                error={bCheck.error}
                onChange={setBInput}
              />
            )}
            {mode === 'legArea' && (
              <NumberField
                id="hyp-area"
                label="Area"
                value={areaInput}
                error={areaCheck.error}
                onChange={setAreaInput}
              />
            )}
            {mode === 'legAngle' && (
              <NumberField
                id="hyp-angle"
                label="Acute angle (degrees)"
                value={angleInput}
                error={angleError}
                onChange={setAngleInput}
              />
            )}
          </div>
          {mode === 'legAngle' && (
            <div>
              <span className="block text-xs font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-2">
                The angle is… leg a
              </span>
              <div className="grid grid-cols-2 gap-2">
                {(
                  [
                    { id: 'adjacent' as const, label: 'Adjacent to angle', hint: 'c = a / cos θ' },
                    { id: 'opposite' as const, label: 'Opposite angle', hint: 'c = a / sin θ' },
                  ]
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    aria-pressed={position === opt.id}
                    onClick={() => setPosition(opt.id)}
                    className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                      position === opt.id
                        ? 'bg-amber-50/90 dark:bg-amber-950/60 border-amber-400 dark:border-amber-500 text-amber-800 dark:text-amber-200 font-bold'
                        : 'bg-zinc-50 dark:bg-zinc-800/70 border-zinc-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300'
                    }`}
                  >
                    <span className="text-xs block">{opt.label}</span>
                    <span className="text-[10px] font-mono text-zinc-400">{opt.hint}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
          <div className="flex items-center gap-3">
            <label
              htmlFor="hyp-unit"
              className="text-xs font-semibold text-zinc-800 dark:text-zinc-200"
            >
              Unit
            </label>
            <select
              id="hyp-unit"
              value={unit}
              onChange={(e) => setUnit(e.target.value as (typeof UNITS)[number])}
              className="px-3 py-2 rounded-xl bg-zinc-50 dark:bg-zinc-800/90 border border-zinc-200 dark:border-zinc-700 text-sm font-semibold text-zinc-900 dark:text-zinc-100 cursor-pointer"
            >
              {UNITS.map((u) => (
                <option key={u} value={u}>
                  {u}
                </option>
              ))}
            </select>
            <span className="text-[11px] text-zinc-500 dark:text-zinc-400">
              Same unit in and out{unit === 'ft' ? '; feet-inches shown below' : ''}.
            </span>
          </div>
          {solution && (
            <div className="grid grid-cols-2 gap-3">
              <ResultCard label="Hypotenuse c" value={solution.hypotenuse} unit={unitLabel} highlight />
              <ResultCard label="Other leg b" value={solution.legB} unit={unitLabel} />
              <ResultCard label="Area" value={solution.area} unit={unitLabel ? `${unitLabel}²` : ''} />
              <ResultCard label="Perimeter" value={solution.perimeter} unit={unitLabel} />
              <ResultCard label="Altitude to c" value={solution.altitude} unit={unitLabel} />
              <div className="p-4 rounded-2xl border bg-zinc-50 dark:bg-zinc-800/70 border-zinc-200 dark:border-zinc-700">
                <span className="block text-[11px] font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                  Acute angles
                </span>
                <span className="block mt-1 font-mono text-lg sm:text-xl font-black text-zinc-900 dark:text-white">
                  {formatNumber(solution.angleA)}° / {formatNumber(solution.angleB)}°
                </span>
                <span className="block text-xs font-mono text-zinc-500 dark:text-zinc-400 mt-0.5">
                  opposite a / opposite b
                </span>
              </div>
            </div>
          )}
          {solution && unit === 'ft' && (
            <p className="text-sm font-semibold text-zinc-700 dark:text-zinc-200">
              Hypotenuse in feet and inches:{' '}
              <span className="font-mono font-black text-indigo-600 dark:text-indigo-400">
                {formatFeetInches(solution.hypotenuse.decimal)}
              </span>{' '}
              (nearest 1/16″)
            </p>
          )}
        </div>
        <div className="space-y-4">
          <TriangleDiagram
            legA={solution ? solution.legA.decimal : 3}
            legB={solution ? solution.legB.decimal : 4}
            labelA={solution ? `a = ${solution.legA.exact}` : 'a'}
            labelB={solution ? `b = ${solution.legB.exact}` : 'b'}
            labelC={solution ? `c = ${solution.hypotenuse.exact}` : 'c'}
            angleTop={solution ? `${formatNumber(solution.angleB)}°` : ''}
            angleRight={solution ? `${formatNumber(solution.angleA)}°` : ''}
          />
          <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
            The hypotenuse is always the longest side, opposite the right angle. The
            diagram redraws to scale as you type.
          </p>
        </div>
      </div>
      {solution && <StepsBlock steps={solution.steps} copyLabel="Copy hypotenuse working" />}
    </ToolShell>
  );
};
