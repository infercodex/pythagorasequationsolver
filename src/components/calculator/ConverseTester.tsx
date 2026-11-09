import React, { useState, useMemo } from 'react';
import { testConversePythagoras, formatNumber } from '../../utils/pythagorasMath';
import { Compass, CheckCircle2, AlertTriangle, AlertCircle, HelpCircle } from 'lucide-react';

export const ConverseTester: React.FC = () => {
  const [side1, setSide1] = useState<string>('6');
  const [side2, setSide2] = useState<string>('8');
  const [side3, setSide3] = useState<string>('10');

  const result = useMemo(() => {
    const s1 = parseFloat(side1);
    const s2 = parseFloat(side2);
    const s3 = parseFloat(side3);
    if (!s1 || !s2 || !s3 || s1 <= 0 || s2 <= 0 || s3 <= 0) return null;
    return testConversePythagoras(s1, s2, s3);
  }, [side1, side2, side3]);

  return (
    <div className="space-y-6">
      <div className="p-6 rounded-2xl bg-white/70 dark:bg-zinc-900/70 border border-zinc-200/80 dark:border-zinc-800/80 shadow-sm backdrop-blur-md">
        <div className="flex items-center gap-2 mb-2">
          <Compass className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
          <h3 className="text-lg font-bold text-zinc-900 dark:text-zinc-100">
            Converse of Pythagorean Theorem Tester
          </h3>
        </div>
        <p className="text-sm text-zinc-600 dark:text-zinc-400 mb-6">
          Enter any three side lengths to determine whether the triangle is <strong className="text-indigo-600 dark:text-indigo-400">Right (90°)</strong>, <strong className="text-emerald-600 dark:text-emerald-400">Acute (&lt; 90°)</strong>, or <strong className="text-amber-600 dark:text-amber-400">Obtuse (&gt; 90°)</strong>, or if it violates the Triangle Inequality.
        </p>

        {/* Inputs */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
          <div>
            <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400 uppercase tracking-wider mb-1.5">
              Side 1
            </label>
            <input
              type="number"
              value={side1}
              onChange={(e) => setSide1(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-zinc-100 font-mono text-base focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
              placeholder="e.g. 6"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400 uppercase tracking-wider mb-1.5">
              Side 2
            </label>
            <input
              type="number"
              value={side2}
              onChange={(e) => setSide2(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-zinc-100 font-mono text-base focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
              placeholder="e.g. 8"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400 uppercase tracking-wider mb-1.5">
              Side 3
            </label>
            <input
              type="number"
              value={side3}
              onChange={(e) => setSide3(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-zinc-100 font-mono text-base focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
              placeholder="e.g. 10"
            />
          </div>
        </div>

        {/* Results Banner */}
        {result && (
          <div className={`p-6 rounded-2xl border transition-all ${
            result.type === 'right'
              ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-300 dark:border-emerald-800'
              : result.type === 'acute'
              ? 'bg-blue-50 dark:bg-blue-950/40 border-blue-300 dark:border-blue-800'
              : result.type === 'obtuse'
              ? 'bg-amber-50 dark:bg-amber-950/40 border-amber-300 dark:border-amber-800'
              : 'bg-red-50 dark:bg-red-950/40 border-red-300 dark:border-red-800'
          }`}>
            <div className="flex items-start gap-4">
              <div className="shrink-0 mt-1">
                {result.type === 'right' && <CheckCircle2 className="w-8 h-8 text-emerald-600 dark:text-emerald-400" />}
                {result.type === 'acute' && <Compass className="w-8 h-8 text-blue-600 dark:text-blue-400" />}
                {result.type === 'obtuse' && <AlertTriangle className="w-8 h-8 text-amber-600 dark:text-amber-400" />}
                {result.type === 'invalid' && <AlertCircle className="w-8 h-8 text-red-600 dark:text-red-400" />}
              </div>

              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <h4 className="text-xl font-extrabold text-zinc-900 dark:text-white">
                    {result.angleType}
                  </h4>
                </div>

                <p className="text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed">
                  {result.message}
                </p>

                {result.type !== 'invalid' && (
                  <div className="pt-3 border-t border-zinc-200/60 dark:border-zinc-800/60 font-mono text-xs space-y-1">
                    <p className="text-zinc-600 dark:text-zinc-400">
                      Sum of smaller squares (a² + b²): <span className="font-bold text-zinc-900 dark:text-zinc-100">{formatNumber(result.sumSquares, 2)}</span>
                    </p>
                    <p className="text-zinc-600 dark:text-zinc-400">
                      Square of longest side (c²): <span className="font-bold text-zinc-900 dark:text-zinc-100">{formatNumber(result.cSquared, 2)}</span>
                    </p>
                    <p className="font-semibold text-zinc-800 dark:text-zinc-200">
                      Comparison: {formatNumber(result.sumSquares, 2)} {result.type === 'right' ? '=' : result.type === 'acute' ? '>' : '<'} {formatNumber(result.cSquared, 2)}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Theorem Rule Quick Reference */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
        <div className="p-4 rounded-xl bg-zinc-50 dark:bg-zinc-850 border border-zinc-200/80 dark:border-zinc-800">
          <span className="font-bold text-emerald-600 dark:text-emerald-400 block mb-1">Right Triangle</span>
          <p className="font-mono text-zinc-700 dark:text-zinc-300 mb-1">a² + b² = c²</p>
          <p className="text-zinc-500">Angle opposite side c equals exactly 90 degrees.</p>
        </div>
        <div className="p-4 rounded-xl bg-zinc-50 dark:bg-zinc-850 border border-zinc-200/80 dark:border-zinc-800">
          <span className="font-bold text-blue-600 dark:text-blue-400 block mb-1">Acute Triangle</span>
          <p className="font-mono text-zinc-700 dark:text-zinc-300 mb-1">a² + b² &gt; c²</p>
          <p className="text-zinc-500">The hypotenuse is shorter than in a right triangle; all angles &lt; 90°.</p>
        </div>
        <div className="p-4 rounded-xl bg-zinc-50 dark:bg-zinc-850 border border-zinc-200/80 dark:border-zinc-800">
          <span className="font-bold text-amber-600 dark:text-amber-400 block mb-1">Obtuse Triangle</span>
          <p className="font-mono text-zinc-700 dark:text-zinc-300 mb-1">a² + b² &lt; c²</p>
          <p className="text-zinc-500">The hypotenuse spreads open; one angle is strictly &gt; 90°.</p>
        </div>
      </div>
    </div>
  );
};

