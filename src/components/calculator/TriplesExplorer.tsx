import React, { startTransition, useState, useMemo } from 'react';
import {
  generatePrimitiveTriples,
  formatNumber,
  gcd
} from '../../utils/pythagorasMath';
import { validateTriple } from '../../utils/pythagoras';
import { preventInvalidNumberKeys } from '../../utils/inputValidation';
import { t } from '../../utils/i18n';
import { CheckCircle2, XCircle, Sparkles, Copy, Search, ArrowRight, ShieldCheck, AlertCircle } from 'lucide-react';

interface TriplesExplorerProps {
  onSelectTriple?: (a: number, b: number, c: number) => void;
  locale?: string;
}

export const TriplesExplorer: React.FC<TriplesExplorerProps> = ({ onSelectTriple, locale = 'en' }) => {
  // Triple Checker State
  const [checkA, setCheckA] = useState<string>('3');
  const [checkB, setCheckB] = useState<string>('4');
  const [checkC, setCheckC] = useState<string>('5');
  const [calcA, setCalcA] = useState<string>('3');
  const [calcB, setCalcB] = useState<string>('4');
  const [calcC, setCalcC] = useState<string>('5');
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  // Search filter for table
  const [searchQuery, setSearchQuery] = useState('');
  const [calcQuery, setCalcQuery] = useState('');
  const [maxHypotenuse, setMaxHypotenuse] = useState<number>(200);

  // Euclid's formula interactive generator
  const [mVal, setMVal] = useState<number>(3);
  const [nVal, setNVal] = useState<number>(2);
  const [calcM, setCalcM] = useState<number>(3);
  const [calcN, setCalcN] = useState<number>(2);

  // Strict integer check result using validateTriple (scheduled on deferred calc inputs)
  const checkAnalysis = useMemo(() => {
    const aTrim = calcA.trim();
    const bTrim = calcB.trim();
    const cTrim = calcC.trim();
    if (!aTrim || !bTrim || !cTrim) {
      return { status: 'empty' as const };
    }
    const a = Number(aTrim);
    const b = Number(bTrim);
    const c = Number(cTrim);

    if (
      !Number.isInteger(a) ||
      !Number.isInteger(b) ||
      !Number.isInteger(c) ||
      a <= 0 ||
      b <= 0 ||
      c <= 0
    ) {
      return {
        status: 'non-integer' as const,
        message: 'Pythagorean triples must strictly consist of positive whole integers (a, b, c ∈ ℕ).',
      };
    }

    const res = validateTriple(a, b, c);
    const [s1, s2, hyp] = res.sides;
    return {
      status: res.isValid ? ('valid' as const) : ('invalid' as const),
      result: res,
      a: s1,
      b: s2,
      c: hyp,
      area: 0.5 * s1 * s2,
      perimeter: s1 + s2 + hyp,
    };
  }, [calcA, calcB, calcC]);

  // Generated Euclid triple
  const euclidTriple = useMemo(() => {
    if (calcM <= calcN || calcN <= 0) return null;
    const isCoprime = gcd(calcM, calcN) === 1;
    const isOddDiff = (calcM - calcN) % 2 === 1;
    const a = calcM * calcM - calcN * calcN;
    const b = 2 * calcM * calcN;
    const c = calcM * calcM + calcN * calcN;
    const [side1, side2] = a < b ? [a, b] : [b, a];
    return {
      a: side1,
      b: side2,
      c,
      isPrimitive: isCoprime && isOddDiff,
      area: 0.5 * side1 * side2,
      perimeter: side1 + side2 + c
    };
  }, [calcM, calcN]);

  // Pre-generated list of primitive triples
  const primitiveList = useMemo(() => {
    return generatePrimitiveTriples(50);
  }, []);

  // Filtered list
  const filteredList = useMemo(() => {
    return primitiveList.filter(item => {
      const matchesMax = item.c <= maxHypotenuse;
      if (!calcQuery) return matchesMax;
      const q = calcQuery.toLowerCase();
      const stringRep = `${item.a}, ${item.b}, ${item.c} ${item.a}-${item.b}-${item.c} area:${item.area}`;
      return matchesMax && stringRep.includes(q);
    });
  }, [primitiveList, calcQuery, maxHypotenuse]);

  const liveAnnouncement =
    checkAnalysis.status === 'valid'
      ? `Result updated: (${checkAnalysis.a}, ${checkAnalysis.b}, ${checkAnalysis.c}) is a valid ${checkAnalysis.result.isPrimitive ? 'primitive' : 'scaled'} Pythagorean triple.`
      : checkAnalysis.status === 'invalid'
        ? `Result updated: (${checkAnalysis.a}, ${checkAnalysis.b}, ${checkAnalysis.c}) is not a valid Pythagorean triple.`
        : checkAnalysis.status === 'non-integer'
          ? 'Positive whole integers required for Pythagorean triples.'
          : 'Enter three integers to check Pythagorean triple validity.';

  const nonIntError = checkAnalysis.status === 'non-integer';

  const handleCopy = (text: string, index: number) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  return (
    <div className="calc-container space-y-8">
      <div role="status" aria-live="polite" aria-atomic="true" className="sr-only">
        {liveAnnouncement}
      </div>

      {/* 1. Live Interactive Checker */}
      <div className="p-6 rounded-2xl bg-white/70 dark:bg-zinc-900/70 border border-zinc-200/80 dark:border-zinc-800/80 shadow-sm backdrop-blur-md hover-gradient-card cls-card-contain">
        <div className="flex items-center gap-2 mb-4">
          <ShieldCheck className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
          <h3 className="text-lg font-bold text-zinc-900 dark:text-zinc-100">
            {t(locale, 'triples.check_title')}
          </h3>
        </div>
        <p id="triples-checker-help" className="text-sm text-zinc-600 dark:text-zinc-400 mb-6">
          {t(locale, 'triples.check_desc')}
        </p>

        <div className="calc-cq-inputs-3 mb-6">
          <div>
            <label htmlFor="triple-a-input" className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400 uppercase tracking-wider mb-1.5">
              {t(locale, 'calc.side_a').split('(')[0].trim()}
            </label>
            <input
              id="triple-a-input"
              type="number"
              min="1"
              step="1"
              value={checkA}
              aria-invalid={nonIntError}
              aria-describedby="triples-checker-help"
              onKeyDown={preventInvalidNumberKeys}
              onChange={(e) => {
                const v = e.target.value;
                setCheckA(v);
                startTransition(() => setCalcA(v));
              }}
              className="w-full px-4 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-800/90 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-zinc-100 font-mono text-base focus:ring-2 focus:ring-indigo-500/50"
              placeholder="e.g. 3"
            />
          </div>
          <div>
            <label htmlFor="triple-b-input" className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400 uppercase tracking-wider mb-1.5">
              {t(locale, 'calc.side_b').split('(')[0].trim()}
            </label>
            <input
              id="triple-b-input"
              type="number"
              min="1"
              step="1"
              value={checkB}
              aria-invalid={nonIntError}
              aria-describedby="triples-checker-help"
              onKeyDown={preventInvalidNumberKeys}
              onChange={(e) => {
                const v = e.target.value;
                setCheckB(v);
                startTransition(() => setCalcB(v));
              }}
              className="w-full px-4 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-800/90 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-zinc-100 font-mono text-base focus:ring-2 focus:ring-indigo-500/50"
              placeholder="e.g. 4"
            />
          </div>
          <div>
            <label htmlFor="triple-c-input" className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400 uppercase tracking-wider mb-1.5">
              {t(locale, 'calc.side_c').split('(')[0].trim()}
            </label>
            <input
              id="triple-c-input"
              type="number"
              min="1"
              step="1"
              value={checkC}
              aria-invalid={nonIntError}
              aria-describedby="triples-checker-help"
              onKeyDown={preventInvalidNumberKeys}
              onChange={(e) => {
                const v = e.target.value;
                setCheckC(v);
                startTransition(() => setCalcC(v));
              }}
              className="w-full px-4 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-800/90 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-zinc-100 font-mono text-base focus:ring-2 focus:ring-indigo-500/50"
              placeholder="e.g. 5"
            />
          </div>
        </div>

        {/* Verification Result Banner */}
        {checkAnalysis.status === 'valid' ? (
          <div aria-live="polite" className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/60 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="w-6 h-6 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold text-emerald-900 dark:text-emerald-200">
                  {t(locale, 'triples.is_valid')} ({checkAnalysis.a}, {checkAnalysis.b}, {checkAnalysis.c})
                </p>
                <p className="text-xs text-emerald-700 dark:text-emerald-300 mt-0.5">
                  {checkAnalysis.result.isPrimitive ? (
                    <span className="font-semibold text-indigo-600 dark:text-indigo-400">
                      ★ {t(locale, 'triples.primitive')} (gcd = 1)
                    </span>
                  ) : (
                    <span>
                      {t(locale, 'triples.non_primitive')} (k = {checkAnalysis.result.multiplier}
                      {checkAnalysis.result.baseTriple ? ` × (${checkAnalysis.result.baseTriple.join(', ')})` : ''})
                    </span>
                  )}
                  {' • '} {t(locale, 'calc.area')}: {formatNumber(checkAnalysis.area, 0)}, {t(locale, 'calc.perimeter')}: {checkAnalysis.perimeter}
                </p>
              </div>
            </div>
            {onSelectTriple && (
              <button
                type="button"
                onClick={() => onSelectTriple(checkAnalysis.a, checkAnalysis.b, checkAnalysis.c)}
                className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white flex items-center gap-1.5 transition-all shadow-sm shrink-0 cursor-pointer"
              >
                <span>{t(locale, 'triples.use_in_calc')}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        ) : checkAnalysis.status === 'non-integer' ? (
          <div role="alert" aria-live="polite" className="p-4 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 flex items-start gap-3">
            <AlertCircle className="w-6 h-6 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold text-amber-900 dark:text-amber-200">
                Positive Whole Integers Required
              </p>
              <p className="text-xs text-amber-700 dark:text-amber-300 mt-0.5">
                {checkAnalysis.message}
              </p>
            </div>
          </div>
        ) : checkAnalysis.status === 'invalid' ? (
          <div role="alert" aria-live="polite" className="p-4 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800/60 flex items-start gap-3">
            <XCircle className="w-6 h-6 text-red-600 dark:text-red-400 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold text-red-900 dark:text-red-200">
                {t(locale, 'triples.is_not_valid')}
              </p>
              <p className="text-xs text-red-700 dark:text-red-300 mt-0.5 font-mono">
                {checkAnalysis.a}² + {checkAnalysis.b}² = {checkAnalysis.a ** 2 + checkAnalysis.b ** 2} ≠ {checkAnalysis.c}² = {checkAnalysis.c ** 2}
              </p>
            </div>
          </div>
        ) : null}
      </div>

      {/* 2. Euclid's Formula Interactive Generator */}
      <div className="p-6 rounded-2xl bg-white/70 dark:bg-zinc-900/70 border border-zinc-200/80 dark:border-zinc-800/80 shadow-sm backdrop-blur-md">
        <div className="flex items-center gap-2 mb-2">
          <Sparkles className="w-5 h-5 text-amber-500" />
          <h3 className="text-lg font-bold text-zinc-900 dark:text-zinc-100">
            {t(locale, 'triples.euclid_title')}: a = m² - n², b = 2mn, c = m² + n²
          </h3>
        </div>
        <p className="text-sm text-zinc-600 dark:text-zinc-400 mb-6">
          {t(locale, 'triples.euclid_desc')}
        </p>

        <div className="calc-cq-split-even mb-6">
          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-xs font-semibold mb-1">
                <label htmlFor="euclid-m-slider" className="text-zinc-700 dark:text-zinc-300 font-mono">Parameter m = {mVal}</label>
                <span id="euclid-m-help" className="text-zinc-400">Must be &gt; n</span>
              </div>
              <input
                id="euclid-m-slider"
                type="range"
                min="2"
                max="25"
                value={mVal}
                aria-label="Euclidean formula parameter m"
                aria-describedby="euclid-m-help"
                aria-valuemin={2}
                aria-valuemax={25}
                aria-valuenow={mVal}
                onChange={(e) => {
                  const val = parseInt(e.target.value);
                  setMVal(val);
                  startTransition(() => setCalcM(val));
                }}
                className="w-full accent-indigo-600 cursor-pointer"
              />
            </div>
            <div>
              <div className="flex justify-between text-xs font-semibold mb-1">
                <label htmlFor="euclid-n-slider" className="text-zinc-700 dark:text-zinc-300 font-mono">Parameter n = {nVal}</label>
                <span id="euclid-n-help" className="text-zinc-400">Must be &gt; 0</span>
              </div>
              <input
                id="euclid-n-slider"
                type="range"
                min="1"
                max={Math.max(1, mVal - 1)}
                value={Math.min(nVal, mVal - 1)}
                aria-label="Euclidean formula parameter n"
                aria-describedby="euclid-n-help"
                aria-valuemin={1}
                aria-valuemax={Math.max(1, mVal - 1)}
                aria-valuenow={Math.min(nVal, mVal - 1)}
                onChange={(e) => {
                  const val = parseInt(e.target.value);
                  setNVal(val);
                  startTransition(() => setCalcN(val));
                }}
                className="w-full accent-emerald-600 cursor-pointer"
              />
            </div>
          </div>

          {euclidTriple && (
            <div className="p-4 rounded-xl bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200/80 dark:border-zinc-700/80 flex flex-col justify-between">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs uppercase tracking-wider font-bold text-zinc-500">
                  Resulting Triple
                </span>
                <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                  euclidTriple.isPrimitive
                    ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                    : 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                }`}>
                  {euclidTriple.isPrimitive ? t(locale, 'triples.primitive') : t(locale, 'triples.non_primitive')}
                </span>
              </div>
              <div className="text-2xl font-black font-mono text-zinc-900 dark:text-white my-2">
                ({euclidTriple.a}, {euclidTriple.b}, {euclidTriple.c})
              </div>
              <div className="text-xs text-zinc-600 dark:text-zinc-400 font-mono">
                a = {mVal}² - {nVal}² = {euclidTriple.a} | b = 2·{mVal}·{nVal} = {euclidTriple.b} | c = {mVal}² + {nVal}² = {euclidTriple.c}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* 3. Searchable Library Table of Primitive Triples */}
      <div className="p-6 rounded-2xl bg-white/70 dark:bg-zinc-900/70 border border-zinc-200/80 dark:border-zinc-800/80 shadow-sm backdrop-blur-md">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
          <div>
            <h3 className="text-lg font-bold text-zinc-900 dark:text-zinc-100">
              {t(locale, 'triples.catalog_title')}
            </h3>
            <p className="text-xs text-zinc-500 mt-0.5">
              {t(locale, 'triples.subtitle')}
            </p>
          </div>

          <div className="flex items-center gap-3 w-full sm:w-auto">
            <div className="relative w-full sm:w-48">
              <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-2.5" />
              <label htmlFor="triples-search-input" className="sr-only">
                {t(locale, 'triples.search_placeholder')}
              </label>
              <input
                id="triples-search-input"
                type="text"
                placeholder={t(locale, 'triples.search_placeholder')}
                value={searchQuery}
                aria-describedby="triples-filter-help"
                onChange={(e) => {
                  const val = e.target.value;
                  setSearchQuery(val);
                  startTransition(() => setCalcQuery(val));
                }}
                className="w-full pl-9 pr-3 py-1.5 rounded-lg text-xs bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-zinc-100 focus:ring-1 focus:ring-indigo-500"
              />
              <span id="triples-filter-help" className="sr-only">
                Filter primitive Pythagorean triples by side length or area.
              </span>
            </div>
            <select
              id="triples-max-hyp-select"
              value={maxHypotenuse}
              onChange={(e) => {
                const val = parseInt(e.target.value);
                startTransition(() => setMaxHypotenuse(val));
              }}
              aria-label="Filter triples by maximum hypotenuse"
              aria-describedby="triples-filter-help"
              className="px-3 py-1.5 rounded-lg text-xs bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-zinc-100"
            >
              <option value="50">c ≤ 50</option>
              <option value="100">c ≤ 100</option>
              <option value="200">c ≤ 200</option>
              <option value="500">c ≤ 500</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto rounded-xl border border-zinc-200/80 dark:border-zinc-800/80">
          <table className="w-full text-left text-xs">
            <thead className="bg-zinc-50/80 dark:bg-zinc-800/80 text-zinc-600 dark:text-zinc-400 uppercase font-semibold border-b border-zinc-200/80 dark:border-zinc-800/80">
              <tr>
                <th className="px-4 py-3">#</th>
                <th className="px-4 py-3">{t(locale, 'calc.side_a').split('(')[0].trim()}</th>
                <th className="px-4 py-3">{t(locale, 'calc.side_b').split('(')[0].trim()}</th>
                <th className="px-4 py-3">{t(locale, 'calc.side_c').split('(')[0].trim()}</th>
                <th className="px-4 py-3">{t(locale, 'calc.perimeter')}</th>
                <th className="px-4 py-3">{t(locale, 'calc.area')}</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-200/60 dark:divide-zinc-800/60 font-mono">
              {filteredList.map((t, idx) => (
                <tr
                  key={`${t.a}-${t.b}-${t.c}`}
                  className="hover:bg-zinc-50 dark:hover:bg-zinc-800/40 transition-colors"
                >
                  <td className="px-4 py-2.5 text-zinc-400 font-sans">{idx + 1}</td>
                  <td className="px-4 py-2.5 font-bold text-indigo-600 dark:text-indigo-400">{t.a}</td>
                  <td className="px-4 py-2.5 font-bold text-emerald-600 dark:text-emerald-400">{t.b}</td>
                  <td className="px-4 py-2.5 font-bold text-amber-600 dark:text-amber-400">{t.c}</td>
                  <td className="px-4 py-2.5 text-zinc-600 dark:text-zinc-300">{t.perimeter}</td>
                  <td className="px-4 py-2.5 text-zinc-600 dark:text-zinc-300">{formatNumber(t.area, 0)}</td>
                  <td className="px-4 py-2.5 text-right font-sans">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => handleCopy(`${t.a}, ${t.b}, ${t.c}`, idx)}
                        className="px-2 py-1 rounded bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-[11px] font-medium text-zinc-700 dark:text-zinc-300 transition-all"
                        title="Copy triple"
                      >
                        {copiedIndex === idx ? 'Copied!' : <Copy className="w-3 h-3" />}
                      </button>
                      {onSelectTriple && (
                        <button
                          type="button"
                          onClick={() => onSelectTriple(t.a, t.b, t.c)}
                          className="px-2.5 py-1 rounded bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-950/60 dark:hover:bg-indigo-900/60 text-indigo-700 dark:text-indigo-300 text-[11px] font-semibold transition-all"
                        >
                          Solve
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

