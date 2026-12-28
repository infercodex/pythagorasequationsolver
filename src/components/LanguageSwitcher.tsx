import React, { useState, useRef, useEffect } from 'react';
import {
  SUPPORTED_LOCALES,
  LOCALES_META,
  type SupportedLocale,
  getLocalizedPath
} from '../utils/i18n';
import { Globe, ChevronDown, Check } from 'lucide-react';

interface LanguageSwitcherProps {
  currentLocale: SupportedLocale;
  currentPath: string;
}

export const LanguageSwitcher: React.FC<LanguageSwitcherProps> = ({
  currentLocale = 'en',
  currentPath = '/'
}) => {
  const [open, setOpen] = useState(false);
  const [activePath, setActivePath] = useState(currentPath);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const activeMeta = LOCALES_META[currentLocale] || LOCALES_META.en;

  useEffect(() => {
    if (typeof window !== 'undefined') {
      setActivePath(window.location.pathname);
    }
  }, []);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="relative inline-block text-left" ref={dropdownRef}>
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-semibold text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors border border-transparent hover:border-zinc-200 dark:hover:border-zinc-700"
        aria-expanded={open}
        aria-haspopup="true"
      >
        <Globe className="w-3.5 h-3.5 text-zinc-500" />
        <span className="hidden sm:inline">{activeMeta.nativeName}</span>
        <span className="sm:hidden">{activeMeta.flag}</span>
        <ChevronDown className={`w-3 h-3 text-zinc-400 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-56 rounded-2xl bg-white/95 dark:bg-zinc-900/95 border border-zinc-200 dark:border-zinc-800 shadow-xl backdrop-blur-xl z-50 py-2 max-h-80 overflow-y-auto">
          <div className="px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-zinc-400 border-b border-zinc-100 dark:border-zinc-800 mb-1">
            Select Language
          </div>
          {SUPPORTED_LOCALES.map((loc) => {
            const meta = LOCALES_META[loc];
            const isSelected = loc === currentLocale;
            // Blog posts, hubs and legal pages exist only in English; switching
            // language from them goes to that locale's home instead of a
            // redirected / 404 / noindex locale copy.
            const englishPath = getLocalizedPath(activePath || currentPath, 'en');
            const englishOnly =
              englishPath.startsWith('/blog/') ||
              ['/tools/', '/guides/', '/calculators/', '/about-us/', '/contact-us/', '/privacy/', '/terms/', '/sitemap/'].includes(englishPath);
            const targetUrl = englishOnly && loc !== 'en'
              ? getLocalizedPath('/', loc)
              : getLocalizedPath(activePath || currentPath, loc);

            return (
              <a
                key={loc}
                href={targetUrl}
                onClick={() => setOpen(false)}
                className={`flex items-center justify-between px-3.5 py-2 text-xs transition-colors ${
                  isSelected
                    ? 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 font-bold'
                    : 'text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800'
                }`}
              >
                <div className="flex items-center gap-2">
                  <span>{meta.flag}</span>
                  <span>{meta.nativeName}</span>
                  <span className="text-[10px] text-zinc-400">({meta.name})</span>
                </div>
                {isSelected && <Check className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />}
              </a>
            );
          })}
        </div>
      )}
    </div>
  );
};
