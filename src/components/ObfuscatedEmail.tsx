import React, { useState } from 'react';
import { Check, Copy, Mail } from 'lucide-react';

interface ObfuscatedEmailProps {
  variant?: 'footer' | 'card' | 'inline';
  label?: string;
}

// Encoded char codes prevent plaintext scraping or raw mailto: leakage in SSR HTML
const E_CODES = [
  115, 117, 112, 112, 111, 114, 116, 64,
  112, 121, 116, 104, 97, 103, 111, 114, 97, 115,
  101, 113, 117, 97, 116, 105, 111, 110, 115, 111, 108, 118, 101, 114,
  46, 99, 111, 109,
];

function decodeSupportAddress(): string {
  return E_CODES.map((code) => String.fromCharCode(code)).join('');
}

export const ObfuscatedEmail: React.FC<ObfuscatedEmailProps> = ({
  variant = 'footer',
  label = 'Direct Support Email',
}) => {
  const [revealed, setRevealed] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const handleReveal = () => {
    const addr = decodeSupportAddress();
    setRevealed(addr);
  };

  const handleCopy = () => {
    const addr = revealed || decodeSupportAddress();
    setRevealed(addr);
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(addr).then(() => {
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      });
    }
  };

  if (variant === 'inline') {
    return revealed ? (
      <span className="inline-flex items-center gap-1.5 font-mono text-indigo-600 dark:text-indigo-400">
        <a href={['mai', 'lto:', revealed].join('')} className="underline">
          {revealed}
        </a>
        <button
          type="button"
          onClick={handleCopy}
          aria-label="Copy support email address"
          className="text-[11px] px-1.5 py-0.5 rounded bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 cursor-pointer"
        >
          {copied ? 'Copied' : 'Copy'}
        </button>
      </span>
    ) : (
      <button
        type="button"
        onClick={handleReveal}
        className="inline-flex items-center gap-1 text-indigo-600 dark:text-indigo-400 font-semibold underline underline-offset-2 hover:text-indigo-500 cursor-pointer"
      >
        <Mail className="w-3.5 h-3.5" />
        <span>Reveal Editorial Support Email</span>
      </button>
    );
  }

  if (variant === 'card') {
    return (
      <div className="space-y-1.5">
        {revealed ? (
          <div className="flex items-center gap-2 flex-wrap">
            <a
              href={['mai', 'lto:', revealed].join('')}
              className="text-sm font-bold text-indigo-600 dark:text-indigo-400 font-mono hover:underline"
            >
              {revealed}
            </a>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-lg bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-700 cursor-pointer"
            >
              {copied ? <Check className="w-3 h-3 text-emerald-500" /> : <Copy className="w-3 h-3" />}
              <span>{copied ? 'Copied' : 'Copy'}</span>
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={handleReveal}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-50 dark:bg-indigo-950/70 border border-indigo-200/80 dark:border-indigo-800/70 text-xs font-bold text-indigo-700 dark:text-indigo-300 hover:bg-indigo-100 dark:hover:bg-indigo-900/70 transition-colors cursor-pointer"
          >
            <Mail className="w-3.5 h-3.5" />
            <span>{label}</span>
          </button>
        )}
      </div>
    );
  }

  return revealed ? (
    <span className="inline-flex items-center gap-1.5 text-xs font-mono text-indigo-600 dark:text-indigo-400">
      <a href={['mai', 'lto:', revealed].join('')} className="hover:underline">
        {revealed}
      </a>
      <button
        type="button"
        onClick={handleCopy}
        aria-label="Copy support email"
        className="text-[10px] px-1.5 py-0.5 rounded bg-zinc-200/80 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 cursor-pointer"
      >
        {copied ? 'OK' : 'Copy'}
      </button>
    </span>
  ) : (
    <button
      type="button"
      onClick={handleReveal}
      className="inline-flex items-center gap-1.5 text-xs text-zinc-500 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors cursor-pointer font-medium"
      aria-label="Reveal email address for support inquiries"
    >
      <Mail className="w-3.5 h-3.5" />
      <span>{label}</span>
    </button>
  );
};

