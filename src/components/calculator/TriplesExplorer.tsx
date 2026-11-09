import React, { useState, useMemo } from 'react';
import {
  checkPythagoreanTriple,
  generatePrimitiveTriples,
  formatNumber,
  gcd
} from '../../utils/pythagorasMath';
import { t } from '../../utils/i18n';
import { CheckCircle2, XCircle, Sparkles, Copy, Search, ArrowRight, ShieldCheck } from 'lucide-react';

interface TriplesExplorerProps {
  onSelectTriple?: (a: number, b: number, c: number) => void;
  locale?: string;
}

export const TriplesExplorer: React.FC<TriplesExplorerProps> = ({ onSelectTriple, locale = 'en' }) => {
  // Triple Checker State
  const [checkA, setCheckA] = useState<string>('3');
  const [checkB, setCheckB] = useState<string>('4');
  const [checkC, setCheckC] = useState<string>('5');
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  // Search filter for table
  const [searchQuery, setSearchQuery] = useState('');
  const [maxHypotenuse, setMaxHypotenuse] = useState<number>(200);

  // Euclid's formula interactive generator
  const [mVal, setMVal] = useState<number>(3);
  const [nVal, setNVal] = useState<number>(2);

  // Check result
  const checkResult = useMemo(() => {
    const a = parseFloat(checkA);
    const b = parseFloat(checkB);
    const c = parseFloat(checkC);
    if (!a || !b || !c || a <= 0 || b <= 0 || c <= 0) return null;
    return checkPythagoreanTriple(a, b, c);
  }, [checkA, checkB, checkC]);

  // Generated Euclid triple
  const euclidTriple = useMemo(() => {
    if (mVal <= nVal || nVal <= 0) return null;
    const isCoprime = gcd(mVal, nVal) === 1;
    const isOddDiff = (mVal - nVal) % 2 === 1;
    const a = mVal * mVal - nVal * nVal;
    const b = 2 * mVal * nVal;
    const c = mVal * mVal + nVal * nVal;
    const [side1, side2] = a < b ? [a, b] : [b, a];
    return {
      a: side1,
      b: side2,
      c,
      isPrimitive: isCoprime && isOddDiff,
      area: 0.5 * side1 * side2,
      perimeter: side1 + side2 + c
    };
  }, [mVal, nVal]);

  // Pre-generated list of primitive triples
  const primitiveList = useMemo(() => {
    return generatePrimitiveTriples(50);
  }, []);

  // Filtered list
  const filteredList = useMemo(() => {
    return primitiveList.filter(t => {
      const matchesMax = t.c <= maxHypotenuse;
      if (!searchQuery) return matchesMax;
      const q = searchQuery.toLowerCase();
      const stringRep = `${t.a}, ${t.b}, ${t.c} ${t.a}-${t.b}-${t.c} area:${t.area}`;
      return matchesMax && stringRep.includes(q);
    });
  }, [primitiveList, searchQuery, maxHypotenuse]);

  const handleCopy = (text: string, index: number) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  return (
    <div className="space-y-8">
      {/* 1. Live Interactive Checker */}
      <div className="p-6 rounded-2xl bg-white/70 dark:bg-zinc-900/70 border border-zinc-200/80 dark:border-zinc-800/80 shadow-sm backdrop-blur-md">
        <div className="flex items-center gap-2 mb-4">
          <ShieldCheck className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
          <h3 className="text-lg font-bold text-zinc-900 dark:text-zinc-100">
            {t(locale, 'triples.check_title')}
          </h3>
        </div>
        <p className="text-sm text-zinc-600 dark:text-zinc-400 mb-6">
          {t(locale, 'triples.check_desc')}
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
          <div>
            <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400 uppercase tracking-wider mb-1.5">
              {t(locale, 'calc.side_a').split('(')[0].trim()}
            </label>
            <input
              type="number"
              value={checkA}
              onChange={(e) => setCheckA(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-800/90 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-zinc-100 font-mono text-base focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
              placeholder="e.g. 3"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400 uppercase tracking-wider mb-1.5">
              {t(locale, 'calc.side_b').split('(')[0].trim()}
            </label>
            <input
              type="number"
              value={checkB}
              onChange={(e) => setCheckB(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-800/90 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-zinc-100 font-mono text-base focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
              placeholder="e.g. 4"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400 uppercase tracking-wider mb-1.5">
              {t(locale, 'calc.side_c').split('(')[0].trim()}
            </label>
            <input
              type="number"
              value={checkC}
              onChange={(e) => setCheckC(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-800/90 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-zinc-100 font-mono text-base focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
              placeholder="e.g. 5"
            />
          </div>
        </div>

        {/* Verification Result Banner */}
        {checkResult ? (
          <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/60 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="w-6 h-6 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold text-emerald-900 dark:text-emerald-200">
                  {t(locale, 'triples.is_valid')} ({checkResult.a}, {checkResult.b}, {checkResult.c})
                </p>
                <p className="text-xs text-emerald-700 dark:text-emerald-300 mt-0.5">
                  {checkResult.isPrimitive ? (
                    <span className="font-semibold text-indigo-600 dark:text-indigo-400">
                      ★ {t(locale, 'triples.primitive')} (gcd = 1)
                    </span>
                  ) : (
                    <span>
                      {t(locale, 'triples.non_primitive')} (k = {checkResult.multiplier})
                    </span>
                  )}
                  {' • '} {t(locale, 'calc.area')}: {formatNumber(checkResult.area, 0)}, {t(locale, 'calc.perimeter')}: {checkResult.perimeter}
                </p>
              </div>
            </div>
            {onSelectTriple && (
              <button
                type="button"
                onClick={() => onSelectTriple(checkResult.a, checkResult.b, checkResult.c)}
                className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white flex items-center gap-1.5 transition-all shadow-sm shrink-0"
              >
                <span>{t(locale, 'triples.use_in_calc')}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        ) : checkA && checkB && checkC ? (
          <div className="p-4 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800/60 flex items-start gap-3">
            <XCircle className="w-6 h-6 text-red-600 dark:text-red-400 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold text-red-900 dark:text-red-200">
                {t(locale, 'triples.is_not_valid')}
              </p>
              <p className="text-xs text-red-700 dark:text-red-300 mt-0.5 font-mono">
                {checkA}² + {checkB}² = {Number(checkA)**2 + Number(checkB)**2} ≠ {checkC}² = {Number(checkC)**2}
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

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-xs font-semibold mb-1">
                <span className="text-zinc-700 dark:text-zinc-300 font-mono">Parameter m = {mVal}</span>
                <span className="text-zinc-400">Must be &gt; n</span>
              </div>
              <input
                type="range"
                min="2"
                max="25"
                value={mVal}
                onChange={(e) => setMVal(parseInt(e.target.value))}
                className="w-full accent-indigo-600 cursor-pointer"
              />
            </div>
            <div>
              <div className="flex justify-between text-xs font-semibold mb-1">
                <span className="text-zinc-700 dark:text-zinc-300 font-mono">Parameter n = {nVal}</span>
                <span className="text-zinc-400">Must be &gt; 0</span>
              </div>
              <input
                type="range"
                min="1"
                max={Math.max(1, mVal - 1)}
                value={Math.min(nVal, mVal - 1)}
                onChange={(e) => setNVal(parseInt(e.target.value))}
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
              <input
                type="text"
                placeholder={t(locale, 'triples.search_placeholder')}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-1.5 rounded-lg text-xs bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-1 focus:ring-indigo-500"
              />
            </div>
            <select
              value={maxHypotenuse}
              onChange={(e) => setMaxHypotenuse(parseInt(e.target.value))}
              aria-label="Filter triples by maximum hypotenuse"
              className="px-3 py-1.5 rounded-lg text-xs bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-zinc-100 focus:outline-none"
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

