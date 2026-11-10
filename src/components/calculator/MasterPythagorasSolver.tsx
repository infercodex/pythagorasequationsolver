import React, { startTransition, useDeferredValue, useState, useMemo, useEffect } from 'react';
import {
  solveRightTriangle,
  formatNumber,
  type TriangleSolveResult
} from '../../utils/pythagorasMath';
import { t } from '../../utils/i18n';
import { DynamicTriangleCanvas } from './DynamicTriangleCanvas';
import { TriplesExplorer } from './TriplesExplorer';
import { Pythagoras3DSolver } from './Pythagoras3DSolver';
import { CoordinateDistanceSolver } from './CoordinateDistanceSolver';
import { ConverseTester } from './ConverseTester';
import {
  Calculator,
  Sparkles,
  Box,
  MapPin,
  Compass,
  Copy,
  Check,
  RotateCcw,
  BookOpen,
  Share2,
  Printer,
  ChevronDown
} from 'lucide-react';

interface MasterSolverProps {
  initialA?: string;
  initialB?: string;
  initialC?: string;
  locale?: string;
}

type TabType = 'triangle' | 'triples' | '3d' | 'distance' | 'converse';

export const MasterPythagorasSolver: React.FC<MasterSolverProps> = ({
  initialA = '3',
  initialB = '4',
  initialC = '',
  locale = 'en'
}) => {
  const [activeTab, setActiveTab] = useState<TabType>('triangle');

  // Input states for main triangle solver
  const [sideA, setSideA] = useState<string>(initialA);
  const [sideB, setSideB] = useState<string>(initialB);
  const [sideC, setSideC] = useState<string>(initialC);
  const [angleAlpha, setAngleAlpha] = useState<string>('');
  const [angleBeta, setAngleBeta] = useState<string>('');
  const [areaInput, setAreaInput] = useState<string>('');
  const [unit, setUnit] = useState<string>('cm');
  const [precision, setPrecision] = useState<number>(4);

  // Copy feedback state
  const [copiedSteps, setCopiedSteps] = useState(false);
  const [copiedLatex, setCopiedLatex] = useState(false);
  const [shareLinkCopied, setShareLinkCopied] = useState(false);

  // Sync initial query params from URL
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const qA = params.get('a');
      const qB = params.get('b');
      const qC = params.get('c');
      const qTab = params.get('tab') as TabType | null;
      if (qA !== null || qB !== null || qC !== null) {
        if (qA !== null) setSideA(qA);
        if (qB !== null) setSideB(qB);
        if (qC !== null) setSideC(qC);
      }
      if (qTab && ['triangle', 'triples', '3d', 'distance', 'converse'].includes(qTab)) {
        setActiveTab(qTab);
      }
    }
  }, []);

  // Deferred values keep keystrokes immediate while scheduling heavy solves non-blockingly
  const deferredSideA = useDeferredValue(sideA);
  const deferredSideB = useDeferredValue(sideB);
  const deferredSideC = useDeferredValue(sideC);
  const deferredAlpha = useDeferredValue(angleAlpha);
  const deferredBeta = useDeferredValue(angleBeta);
  const deferredArea = useDeferredValue(areaInput);

  // Solve calculation memo
  const { solution, error } = useMemo(() => {
    const a = deferredSideA.trim() !== '' ? parseFloat(deferredSideA) : undefined;
    const b = deferredSideB.trim() !== '' ? parseFloat(deferredSideB) : undefined;
    const c = deferredSideC.trim() !== '' ? parseFloat(deferredSideC) : undefined;
    const alphaDeg = deferredAlpha.trim() !== '' ? parseFloat(deferredAlpha) : undefined;
    const betaDeg = deferredBeta.trim() !== '' ? parseFloat(deferredBeta) : undefined;
    const area = deferredArea.trim() !== '' ? parseFloat(deferredArea) : undefined;

    // Count provided inputs
    const count = [a, b, c, alphaDeg, betaDeg, area].filter(v => v !== undefined && !isNaN(v) && v > 0).length;

    if (count < 2) {
      return {
        solution: null,
        error: t(locale, 'calc.error_min_inputs')
      };
    }

    try {
      const res = solveRightTriangle({
        a,
        b,
        c,
        alphaDeg,
        betaDeg,
        area,
        unit,
        precision
      });
      return { solution: res, error: null };
    } catch (err: any) {
      return { solution: null, error: err.message || 'Invalid triangle parameters.' };
    }
  }, [deferredSideA, deferredSideB, deferredSideC, deferredAlpha, deferredBeta, deferredArea, unit, precision, locale]);

  const liveAnnouncement = solution
    ? `Result updated: a is ${formatNumber(solution.a, precision)}, b is ${formatNumber(solution.b, precision)}, hypotenuse c is ${formatNumber(solution.c, precision)}.`
    : error || t(locale, 'calc.awaiting_inputs');

  // Handle Preset Load
  const loadPreset = (a: number | string, b: number | string, c: number | string) => {
    setSideA(a.toString());
    setSideB(b.toString());
    setSideC(c.toString());
    setAngleAlpha('');
    setAngleBeta('');
    setAreaInput('');
  };

  // Reset inputs
  const handleReset = () => {
    setSideA('');
    setSideB('');
    setSideC('');
    setAngleAlpha('');
    setAngleBeta('');
    setAreaInput('');
  };

  // Copy step-by-step
  const handleCopySteps = () => {
    if (!solution) return;
    const formatted = solution.steps
      .map(
        (st) =>
          `📌 ${st.title}\nFormula: ${st.formula}\nSubstitution: ${st.substitution}\nCalculation: ${st.calculation}\nResult: ${st.result}`
      )
      .join('\n\n');
    navigator.clipboard.writeText(formatted);
    setCopiedSteps(true);
    setTimeout(() => setCopiedSteps(false), 2000);
  };

  // Copy LaTeX
  const handleCopyLatex = () => {
    if (!solution) return;
    const latex = `c = \\sqrt{a^2 + b^2} = \\sqrt{${solution.a}^2 + ${solution.b}^2} = ${solution.exactRadicalC?.latex || solution.c}`;
    navigator.clipboard.writeText(latex);
    setCopiedLatex(true);
    setTimeout(() => setCopiedLatex(false), 2000);
  };

  // Share calculation link
  const handleShare = () => {
    const url = new URL(window.location.href);
    if (sideA) url.searchParams.set('a', sideA);
    if (sideB) url.searchParams.set('b', sideB);
    if (sideC) url.searchParams.set('c', sideC);
    navigator.clipboard.writeText(url.toString());
    setShareLinkCopied(true);
    setTimeout(() => setShareLinkCopied(false), 2000);
  };

  // Handle print
  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="calc-container w-full max-w-6xl mx-auto space-y-6">
      <h2 className="text-xl sm:text-2xl font-extrabold text-zinc-900 dark:text-white text-center tracking-tight">
        {t(locale, 'calc.section_heading') || 'Interactive Right Triangle Calculator'}
      </h2>
      <div role="status" aria-live="polite" aria-atomic="true" className="sr-only">
        {liveAnnouncement}
      </div>
      {/* Apple-style Tab Bar */}
      <div className="flex items-center justify-start sm:justify-center overflow-x-auto pb-2 scrollbar-none">
        <div className="flex items-center p-1.5 rounded-2xl bg-zinc-100/90 dark:bg-zinc-800/80 border border-zinc-200/80 dark:border-zinc-700/80 shadow-inner backdrop-blur-md">
          <button
            type="button"
            onClick={() => startTransition(() => setActiveTab('triangle'))}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all duration-200 whitespace-nowrap ${activeTab === 'triangle'
                ? 'bg-white dark:bg-zinc-900 text-zinc-900 dark:text-white shadow-sm ring-1 ring-zinc-900/5 dark:ring-white/10'
                : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200 hover:bg-gradient-to-r hover:from-indigo-50/50 hover:to-purple-50/50 dark:hover:from-indigo-950/30 dark:hover:to-purple-950/30'
              }`}
          >
            <Calculator className="w-4 h-4 text-indigo-500" />
            <span>{t(locale, 'tab.triangle')}</span>
          </button>

          <button
            type="button"
            onClick={() => startTransition(() => setActiveTab('triples'))}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all duration-200 whitespace-nowrap ${activeTab === 'triples'
                ? 'bg-white dark:bg-zinc-900 text-zinc-900 dark:text-white shadow-sm ring-1 ring-zinc-900/5 dark:ring-white/10'
                : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200 hover:bg-gradient-to-r hover:from-amber-50/50 hover:to-orange-50/50 dark:hover:from-amber-950/30 dark:hover:to-orange-950/30'
              }`}
          >
            <Sparkles className="w-4 h-4 text-amber-500" />
            <span>{t(locale, 'tab.triples')}</span>
          </button>

          <button
            type="button"
            onClick={() => startTransition(() => setActiveTab('3d'))}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all duration-200 whitespace-nowrap ${activeTab === '3d'
                ? 'bg-white dark:bg-zinc-900 text-zinc-900 dark:text-white shadow-sm ring-1 ring-zinc-900/5 dark:ring-white/10'
                : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200 hover:bg-gradient-to-r hover:from-emerald-50/50 hover:to-teal-50/50 dark:hover:from-emerald-950/30 dark:hover:to-teal-950/30'
              }`}
          >
            <Box className="w-4 h-4 text-emerald-500" />
            <span>{t(locale, 'tab.3d')}</span>
          </button>

          <button
            type="button"
            onClick={() => startTransition(() => setActiveTab('distance'))}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all duration-200 whitespace-nowrap ${activeTab === 'distance'
                ? 'bg-white dark:bg-zinc-900 text-zinc-900 dark:text-white shadow-sm ring-1 ring-zinc-900/5 dark:ring-white/10'
                : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200 hover:bg-gradient-to-r hover:from-blue-50/50 hover:to-indigo-50/50 dark:hover:from-blue-950/30 dark:hover:to-indigo-950/30'
              }`}
          >
            <MapPin className="w-4 h-4 text-blue-500" />
            <span>{t(locale, 'tab.distance')}</span>
          </button>

          <button
            type="button"
            onClick={() => startTransition(() => setActiveTab('converse'))}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all duration-200 whitespace-nowrap ${activeTab === 'converse'
                ? 'bg-white dark:bg-zinc-900 text-zinc-900 dark:text-white shadow-sm ring-1 ring-zinc-900/5 dark:ring-white/10'
                : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200 hover:bg-gradient-to-r hover:from-purple-50/50 hover:to-pink-50/50 dark:hover:from-purple-950/30 dark:hover:to-pink-950/30'
              }`}
          >
            <Compass className="w-4 h-4 text-purple-500" />
            <span>{t(locale, 'tab.converse')}</span>
          </button>
        </div>
      </div>

      {/* TAB CONTENT 1: Triangle Solver */}
      {activeTab === 'triangle' && (
        <div className="space-y-6">
          {/* Main Card with Split Layout */}
          <div className="p-6 md:p-8 rounded-3xl bg-white/80 dark:bg-zinc-900/80 border border-zinc-200/80 dark:border-zinc-800/80 shadow-xl backdrop-blur-xl">
            <div className="calc-cq-split">

              {/* Left Column: Inputs & Settings */}
              <div className="space-y-6">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="text-base font-bold text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
                      <span>{t(locale, 'calc.enter_two_values')}</span>
                    </h3>
                    <button
                      type="button"
                      onClick={handleReset}
                      className="text-xs text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200 flex items-center gap-1 transition-colors hover:bg-zinc-100 dark:hover:bg-zinc-800 px-2 py-1 rounded-lg"
                      title="Clear all fields"
                    >
                      <RotateCcw className="w-3 h-3" />
                      <span>{t(locale, 'calc.clear')}</span>
                    </button>
                  </div>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 mb-4">
                    {t(locale, 'calc.enter_two_desc')}
                  </p>

                  {/* Input Fields */}
                  <div className="space-y-3.5">
                    {/* Side a */}
                    <div>
                      <div className="flex items-center justify-between text-xs font-semibold mb-1">
                        <label htmlFor="master-side-a" className="text-zinc-700 dark:text-zinc-300 flex items-center gap-1.5">
                          <span className="w-2.5 h-2.5 rounded-full bg-indigo-500"></span>
                          <span>{t(locale, 'calc.side_a')}</span>
                        </label>
                        <span id="master-side-a-desc" className="text-[11px] text-zinc-400 font-mono">{t(locale, 'calc.side_a_desc')}</span>
                      </div>
                      <div className="relative">
                        <input
                          id="master-side-a"
                          type="number"
                          step="any"
                          value={sideA}
                          aria-describedby="master-side-a-desc"
                          aria-invalid={sideA.trim() !== '' && (isNaN(Number(sideA)) || Number(sideA) <= 0)}
                          onChange={(e) => setSideA(e.target.value)}
                          placeholder="e.g. 3"
                          className="w-full px-4 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-800/90 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-zinc-100 font-mono text-base focus:ring-2 focus:ring-indigo-500/50 hover:border-indigo-400/60 dark:hover:border-indigo-500/60 transition-all"
                        />
                        <span className="absolute right-3.5 top-2.5 text-xs font-medium text-zinc-400 pointer-events-none">
                          {unit}
                        </span>
                      </div>
                    </div>

                    {/* Side b */}
                    <div>
                      <div className="flex items-center justify-between text-xs font-semibold mb-1">
                        <label htmlFor="master-side-b" className="text-zinc-700 dark:text-zinc-300 flex items-center gap-1.5">
                          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
                          <span>{t(locale, 'calc.side_b')}</span>
                        </label>
                        <span id="master-side-b-desc" className="text-[11px] text-zinc-400 font-mono">{t(locale, 'calc.side_b_desc')}</span>
                      </div>
                      <div className="relative">
                        <input
                          id="master-side-b"
                          type="number"
                          step="any"
                          value={sideB}
                          aria-describedby="master-side-b-desc"
                          aria-invalid={sideB.trim() !== '' && (isNaN(Number(sideB)) || Number(sideB) <= 0)}
                          onChange={(e) => setSideB(e.target.value)}
                          placeholder="e.g. 4"
                          className="w-full px-4 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-800/90 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-zinc-100 font-mono text-base focus:ring-2 focus:ring-emerald-500/50 hover:border-emerald-400/60 dark:hover:border-emerald-500/60 transition-all"
                        />
                        <span className="absolute right-3.5 top-2.5 text-xs font-medium text-zinc-400 pointer-events-none">
                          {unit}
                        </span>
                      </div>
                    </div>

                    {/* Hypotenuse c */}
                    <div>
                      <div className="flex items-center justify-between text-xs font-semibold mb-1">
                        <label htmlFor="master-side-c" className="text-zinc-700 dark:text-zinc-300 flex items-center gap-1.5">
                          <span className="w-2.5 h-2.5 rounded-full bg-amber-500"></span>
                          <span>{t(locale, 'calc.side_c')}</span>
                        </label>
                        <span id="master-side-c-desc" className="text-[11px] text-zinc-400 font-mono">{t(locale, 'calc.side_c_desc')}</span>
                      </div>
                      <div className="relative">
                        <input
                          id="master-side-c"
                          type="number"
                          step="any"
                          value={sideC}
                          aria-describedby="master-side-c-desc"
                          aria-invalid={sideC.trim() !== '' && (isNaN(Number(sideC)) || Number(sideC) <= 0)}
                          onChange={(e) => setSideC(e.target.value)}
                          placeholder="e.g. 5"
                          className="w-full px-4 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-800/90 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-zinc-100 font-mono text-base focus:ring-2 focus:ring-amber-500/50 hover:border-amber-400/60 dark:hover:border-amber-500/60 transition-all"
                        />
                        <span className="absolute right-3.5 top-2.5 text-xs font-medium text-zinc-400 pointer-events-none">
                          {unit}
                        </span>
                      </div>
                    </div>

                    {/* Collapsible Advanced Inputs (Angle α / Area) */}
                    <details className="group pt-2">
                      <summary className="text-xs font-semibold text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200 cursor-pointer list-none flex items-center gap-1 select-none">
                        <ChevronDown className="w-3.5 h-3.5 group-open:rotate-180 transition-transform" />
                        <span>{t(locale, 'calc.optional_angle_area')}</span>
                      </summary>
                      <span id="master-adv-help" className="sr-only">Optional secondary angle or area constraints.</span>
                      <div className="pt-3 grid grid-cols-2 gap-3">
                        <div>
                          <label htmlFor="master-angle-alpha" className="block text-[11px] font-semibold text-zinc-600 dark:text-zinc-400 mb-1">
                            {t(locale, 'calc.angle_alpha')}
                          </label>
                          <input
                            id="master-angle-alpha"
                            type="number"
                            step="any"
                            value={angleAlpha}
                            aria-describedby="master-adv-help"
                            aria-invalid={angleAlpha.trim() !== '' && (isNaN(Number(angleAlpha)) || Number(angleAlpha) <= 0 || Number(angleAlpha) >= 90)}
                            onChange={(e) => setAngleAlpha(e.target.value)}
                            placeholder="e.g. 36.87"
                            className="w-full px-3 py-2 rounded-lg bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-xs font-mono"
                          />
                        </div>
                        <div>
                          <label htmlFor="master-area-input" className="block text-[11px] font-semibold text-zinc-600 dark:text-zinc-400 mb-1">
                            {t(locale, 'calc.area_input')}
                          </label>
                          <input
                            id="master-area-input"
                            type="number"
                            step="any"
                            value={areaInput}
                            aria-describedby="master-adv-help"
                            aria-invalid={areaInput.trim() !== '' && (isNaN(Number(areaInput)) || Number(areaInput) <= 0)}
                            onChange={(e) => setAreaInput(e.target.value)}
                            placeholder="e.g. 6"
                            className="w-full px-3 py-2 rounded-lg bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-xs font-mono"
                          />
                        </div>
                      </div>
                    </details>
                  </div>
                </div>

                {/* Settings: Unit & Precision */}
                <span id="master-settings-help" className="sr-only">Configure unit labels and rounding precision.</span>
                <div className="grid grid-cols-2 gap-3 pt-3 border-t border-zinc-200/80 dark:border-zinc-800/80">
                  <div>
                    <label htmlFor="master-unit-select" className="block text-[11px] font-semibold text-zinc-500 uppercase tracking-wider mb-1">
                      {t(locale, 'calc.unit')}
                    </label>
                    <select
                      id="master-unit-select"
                      value={unit}
                      onChange={(e) => setUnit(e.target.value)}
                      aria-label="Measurement unit"
                      aria-describedby="master-settings-help"
                      className="w-full px-3 py-2 rounded-xl bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-xs font-medium text-zinc-800 dark:text-zinc-200"
                    >
                      <option value="">Dimensionless</option>
                      <option value="cm">cm (centimeter)</option>
                      <option value="m">m (meter)</option>
                      <option value="mm">mm (millimeter)</option>
                      <option value="in">in (inch)</option>
                      <option value="ft">ft (feet)</option>
                      <option value="yd">yd (yard)</option>
                      <option value="km">km (kilometer)</option>
                      <option value="mi">mi (mile)</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor="master-precision-select" className="block text-[11px] font-semibold text-zinc-500 uppercase tracking-wider mb-1">
                      {t(locale, 'calc.precision')}
                    </label>
                    <select
                      id="master-precision-select"
                      value={precision}
                      onChange={(e) => setPrecision(parseInt(e.target.value))}
                      aria-label="Decimal precision"
                      aria-describedby="master-settings-help"
                      className="w-full px-3 py-2 rounded-xl bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-xs font-medium text-zinc-800 dark:text-zinc-200"
                    >
                      <option value="2">2 decimals</option>
                      <option value="4">4 decimals</option>
                      <option value="6">6 decimals</option>
                      <option value="8">8 decimals</option>
                      <option value="10">10 decimals</option>
                    </select>
                  </div>
                </div>

                {/* Quick Presets */}
                <div>
                  <span className="block text-[11px] font-semibold text-zinc-400 uppercase tracking-wider mb-2">
                    {t(locale, 'calc.presets')}
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    <button
                      type="button"
                      onClick={() => loadPreset(3, 4, 5)}
                      className="px-2.5 py-1 rounded-lg text-xs font-mono font-medium bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-300 transition-all hover:scale-105 active:scale-95"
                    >
                      3-4-5
                    </button>
                    <button
                      type="button"
                      onClick={() => loadPreset(5, 12, 13)}
                      className="px-2.5 py-1 rounded-lg text-xs font-mono font-medium bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-300 transition-all hover:scale-105 active:scale-95"
                    >
                      5-12-13
                    </button>
                    <button
                      type="button"
                      onClick={() => loadPreset(8, 15, 17)}
                      className="px-2.5 py-1 rounded-lg text-xs font-mono font-medium bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-300 transition-all hover:scale-105 active:scale-95"
                    >
                      8-15-17
                    </button>
                    <button
                      type="button"
                      onClick={() => loadPreset(7, 24, 25)}
                      className="px-2.5 py-1 rounded-lg text-xs font-mono font-medium bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-300 transition-all hover:scale-105 active:scale-95"
                    >
                      7-24-25
                    </button>
                    <button
                      type="button"
                      onClick={() => loadPreset(1, 1, '')}
                      className="px-2.5 py-1 rounded-lg text-xs font-mono font-medium bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-300 transition-all hover:scale-105 active:scale-95"
                    >
                      45°-45°-90°
                    </button>
                  </div>
                </div>
              </div>

              {/* Right Column: Dynamic Geometry Diagram */}
              <div className="h-full flex flex-col justify-between">
                {solution ? (
                  <DynamicTriangleCanvas
                    a={solution.a}
                    b={solution.b}
                    c={solution.c}
                    alphaDeg={solution.alphaDeg}
                    betaDeg={solution.betaDeg}
                    altitudeC={solution.altitudeC}
                    inradius={solution.inradius}
                    circumradius={solution.circumradius}
                    unit={solution.unit}
                    precision={precision}
                    locale={locale}
                  />
                ) : (
                  <div className="w-full h-72 flex flex-col items-center justify-center p-8 text-center rounded-2xl bg-zinc-50 dark:bg-zinc-800/40 border border-dashed border-zinc-300 dark:border-zinc-700">
                    <p className="text-sm font-semibold text-zinc-600 dark:text-zinc-300 mb-1">
                      {error || t(locale, 'calc.awaiting_inputs')}
                    </p>
                    <p className="text-xs text-zinc-400 max-w-sm">
                      {t(locale, 'calc.awaiting_desc')}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Solution Metrics Grid */}
          {solution && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                {/* Metric 1: Hypotenuse / Side c */}
                <div className="p-4 rounded-2xl bg-white/70 dark:bg-zinc-900/70 border border-amber-200/80 dark:border-amber-900/50 shadow-sm backdrop-blur-md hover-gradient-card">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400 block mb-1">
                    {t(locale, 'calc.side_c').split('(')[0].trim()}
                  </span>
                  <div className="text-lg font-black font-mono text-zinc-900 dark:text-white">
                    {formatNumber(solution.c, precision)} {solution.unit}
                  </div>
                  <div className="text-[11px] text-amber-700 dark:text-amber-300 font-mono mt-0.5 truncate">
                    {solution.exactRadicalC?.formatted}
                  </div>
                </div>

                {/* Metric 2: Leg a */}
                <div className="p-4 rounded-2xl bg-white/70 dark:bg-zinc-900/70 border border-indigo-200/80 dark:border-indigo-900/50 shadow-sm backdrop-blur-md hover-gradient-card">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 block mb-1">
                    {t(locale, 'calc.side_a').split('(')[0].trim()}
                  </span>
                  <div className="text-lg font-black font-mono text-zinc-900 dark:text-white">
                    {formatNumber(solution.a, precision)} {solution.unit}
                  </div>
                  <div className="text-[11px] text-zinc-400 font-mono mt-0.5">
                    α ≈ {formatNumber(solution.alphaDeg, 2)}°
                  </div>
                </div>

                {/* Metric 3: Leg b */}
                <div className="p-4 rounded-2xl bg-white/70 dark:bg-zinc-900/70 border border-emerald-200/80 dark:border-emerald-900/50 shadow-sm backdrop-blur-md hover-gradient-card">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 block mb-1">
                    {t(locale, 'calc.side_b').split('(')[0].trim()}
                  </span>
                  <div className="text-lg font-black font-mono text-zinc-900 dark:text-white">
                    {formatNumber(solution.b, precision)} {solution.unit}
                  </div>
                  <div className="text-[11px] text-zinc-400 font-mono mt-0.5">
                    β ≈ {formatNumber(solution.betaDeg, 2)}°
                  </div>
                </div>

                {/* Metric 4: Area */}
                <div className="p-4 rounded-2xl bg-white/70 dark:bg-zinc-900/70 border border-zinc-200/80 dark:border-zinc-800/80 shadow-sm backdrop-blur-md hover-gradient-card">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-500 block mb-1">
                    {t(locale, 'calc.area')}
                  </span>
                  <div className="text-lg font-black font-mono text-zinc-900 dark:text-white">
                    {formatNumber(solution.area, precision)}
                  </div>
                  <div className="text-[11px] text-zinc-400 font-mono mt-0.5">
                    ½ · a · b {solution.unit}²
                  </div>
                </div>

                {/* Metric 5: Perimeter */}
                <div className="p-4 rounded-2xl bg-white/70 dark:bg-zinc-900/70 border border-zinc-200/80 dark:border-zinc-800/80 shadow-sm backdrop-blur-md hover-gradient-card">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-500 block mb-1">
                    {t(locale, 'calc.perimeter')}
                  </span>
                  <div className="text-lg font-black font-mono text-zinc-900 dark:text-white">
                    {formatNumber(solution.perimeter, precision)}
                  </div>
                  <div className="text-[11px] text-zinc-400 font-mono mt-0.5">
                    a + b + c {solution.unit}
                  </div>
                </div>

                {/* Metric 6: Altitude to Hypotenuse */}
                <div className="p-4 rounded-2xl bg-white/70 dark:bg-zinc-900/70 border border-zinc-200/80 dark:border-zinc-800/80 shadow-sm backdrop-blur-md hover-gradient-card">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-500 block mb-1">
                    {t(locale, 'calc.altitude')}
                  </span>
                  <div className="text-lg font-black font-mono text-zinc-900 dark:text-white">
                    {formatNumber(solution.altitudeC, precision)}
                  </div>
                  <div className="text-[11px] text-zinc-400 font-mono mt-0.5">
                    (a·b)/c {solution.unit}
                  </div>
                </div>
              </div>

              {/* Step-by-Step Derivation & Solution Section */}
              <div className="p-6 md:p-8 rounded-3xl bg-white/80 dark:bg-zinc-900/80 border border-zinc-200/80 dark:border-zinc-800/80 shadow-xl backdrop-blur-xl hover-gradient-card">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
                  <div>
                    <h3 className="text-lg font-bold text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
                      <BookOpen className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                      <span>{t(locale, 'calc.steps_title')}</span>
                    </h3>
                    <p className="text-xs text-zinc-500 mt-0.5">
                      {t(locale, 'calc.steps_desc')}
                    </p>
                  </div>

                  {/* Actions: Copy Steps, Copy LaTeX, Share, Print */}
                  <div className="flex items-center gap-2 flex-wrap">
                    <button
                      type="button"
                      onClick={handleCopySteps}
                      className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-800 dark:text-zinc-200 flex items-center gap-1.5 transition-all shadow-sm active:scale-95 btn-gradient-hover"
                    >
                      {copiedSteps ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copiedSteps ? t(locale, 'calc.copied_steps') : t(locale, 'calc.copy_steps')}</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleCopyLatex}
                      className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-800 dark:text-zinc-200 flex items-center gap-1.5 transition-all shadow-sm active:scale-95 btn-gradient-hover"
                    >
                      {copiedLatex ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <span className="font-mono text-[11px]">LaTeX</span>}
                      <span>{copiedLatex ? t(locale, 'calc.copied_latex') : t(locale, 'calc.copy_latex')}</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleShare}
                      className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-800 dark:text-zinc-200 flex items-center gap-1.5 transition-all shadow-sm active:scale-95 btn-gradient-hover"
                    >
                      <Share2 className="w-3.5 h-3.5" />
                      <span>{shareLinkCopied ? t(locale, 'calc.shared') : t(locale, 'calc.share')}</span>
                    </button>

                    <button
                      type="button"
                      onClick={handlePrint}
                      className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-800 dark:text-zinc-200 flex items-center gap-1.5 transition-all shadow-sm active:scale-95 btn-gradient-hover"
                    >
                      <Printer className="w-3.5 h-3.5" />
                      <span>{t(locale, 'calc.print')}</span>
                    </button>
                  </div>
                </div>

                {/* Steps List */}
                <div className="space-y-4">
                  {solution.steps.map((step, idx) => (
                    <div
                      key={idx}
                      className="p-4 rounded-2xl bg-zinc-50/80 dark:bg-zinc-850/60 border border-zinc-200/80 dark:border-zinc-800/80 hover:border-indigo-300 dark:hover:border-indigo-800/80 transition-all"
                    >
                      <div className="flex items-center gap-2 mb-2">
                        <span className="w-6 h-6 rounded-full bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 text-xs font-bold flex items-center justify-center shrink-0">
                          {idx + 1}
                        </span>
                        <h4 className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
                          {step.title}
                        </h4>
                      </div>

                      <div className="ml-8 space-y-1.5 text-xs">
                        <p className="font-mono text-indigo-700 dark:text-indigo-400 font-semibold">
                          {t(locale, 'calc.formula')}: {step.formula}
                        </p>
                        <p className="font-mono text-zinc-600 dark:text-zinc-400">
                          {t(locale, 'calc.substitution')}: {step.substitution}
                        </p>
                        <p className="font-mono text-zinc-600 dark:text-zinc-400">
                          {t(locale, 'calc.computation')}: {step.calculation}
                        </p>
                        <div className="pt-1.5 font-bold text-zinc-900 dark:text-white font-mono text-sm flex items-center gap-2">
                          <span className="text-emerald-600 dark:text-emerald-400">➔</span>
                          <span>{step.result}</span>
                        </div>
                        {step.note && (
                          <p className="pt-1 text-[11px] text-zinc-500 italic">
                            {t(locale, 'calc.note')}: {step.note}
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB CONTENT 2: Pythagorean Triples Explorer */}
      {activeTab === 'triples' && (
        <TriplesExplorer
          locale={locale}
          onSelectTriple={(a, b, c) => {
            loadPreset(a, b, c);
            setActiveTab('triangle');
          }}
        />
      )}

      {/* TAB CONTENT 3: 3D Space Diagonal */}
      {activeTab === '3d' && <Pythagoras3DSolver locale={locale} />}

      {/* TAB CONTENT 4: Coordinate Distance */}
      {activeTab === 'distance' && <CoordinateDistanceSolver locale={locale} />}

      {/* TAB CONTENT 5: Converse Tester */}
      {activeTab === 'converse' && <ConverseTester locale={locale} />}
    </div>
  );
};
