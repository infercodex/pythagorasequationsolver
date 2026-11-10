import React from 'react';
import { HelpCircle } from 'lucide-react';
import { getLocalizedPath, t, type SupportedLocale } from '../../utils/i18n';

interface ErrorGuideCalloutProps {
  locale?: string;
}

export const ErrorGuideCallout: React.FC<ErrorGuideCalloutProps> = ({
  locale = 'en',
}) => {
  const guideHref = getLocalizedPath(
    '/guides/common-pythagorean-errors/',
    locale as SupportedLocale
  );

  return (
    <div
      role="note"
      className="p-3.5 rounded-xl bg-amber-50/80 dark:bg-amber-950/30 border border-amber-200/80 dark:border-amber-900/50 flex items-start gap-2.5 text-xs text-amber-900 dark:text-amber-200"
    >
      <HelpCircle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" aria-hidden="true" />
      <p className="leading-relaxed">
        {t(locale, 'alert.mistake_prefix')}{' '}
        <a
          href={guideHref}
          className="font-bold underline decoration-amber-500/60 underline-offset-2 text-indigo-700 dark:text-indigo-300 hover:text-indigo-500 transition-colors"
        >
          {t(locale, 'alert.mistake_link')}
        </a>{' '}
        {t(locale, 'alert.mistake_suffix')}
      </p>
    </div>
  );
};

