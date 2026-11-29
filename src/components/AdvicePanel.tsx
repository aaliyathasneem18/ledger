import { RefreshCw } from 'lucide-react';
import type { AdviceResponse } from '../types/expense';
import { formatCurrency } from '../utils/format';

interface AdvicePanelProps {
  advice: AdviceResponse | null;
  isLoading: boolean;
  error: string | null;
  expenseCount: number;
  totalSpent: number;
  isStale: boolean;
  onGetAdvice: () => void;
}

export function AdvicePanel({
  advice,
  isLoading,
  error,
  expenseCount,
  totalSpent,
  isStale,
  onGetAdvice,
}: AdvicePanelProps) {
  return (
    <section
      id="saving-advisor"
      aria-labelledby="saving-advisor-heading"
      className="bg-white border border-slate-200 rounded-xl p-6"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-200">
        <div>
          <h2 id="saving-advisor-heading" className="text-base font-semibold text-slate-900">
            Gemini Saving Advisor
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Tailored saving recommendations based on your logged expenses.
          </p>
        </div>

        <button
          type="button"
          onClick={onGetAdvice}
          disabled={expenseCount === 0 || isLoading}
          className="inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium text-white bg-emerald-700 rounded-lg hover:bg-emerald-800 disabled:bg-slate-200 disabled:text-slate-500 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:ring-offset-2"
        >
          {advice && !isLoading && (
            <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
          )}
          <span>{isLoading ? 'Analyzing...' : 'Get advice'}</span>
        </button>
      </div>

      {isLoading && (
        <div className="pt-5 space-y-4" aria-live="polite" aria-busy="true">
          <div className="space-y-2">
            <div className="h-4 w-3/4 bg-slate-100 rounded animate-pulse" />
            <div className="h-4 w-1/2 bg-slate-100 rounded animate-pulse" />
          </div>
          <div className="divide-y divide-slate-100 border-t border-slate-100">
            {[1, 2, 3].map((item) => (
              <div key={item} className="py-4 space-y-2">
                <div className="h-4 w-2/3 bg-slate-100 rounded animate-pulse" />
                <div className="h-3.5 w-full bg-slate-100 rounded animate-pulse" />
              </div>
            ))}
          </div>
        </div>
      )}

      {!isLoading && error && (
        <div
          role="alert"
          className="mt-5 p-4 rounded-lg bg-red-50 border border-red-200 text-sm text-red-800"
        >
          <p className="font-medium">Could not generate saving advice</p>
          <p className="mt-1 text-xs text-red-700">{error}</p>
        </div>
      )}

      {!isLoading && !error && !advice && (
        <div className="pt-6 pb-2">
          {expenseCount === 0 ? (
            <p className="text-sm text-slate-500">
              Add at least one expense to unlock personalized Gemini saving tips.
            </p>
          ) : (
            <p className="text-sm text-slate-600 leading-relaxed">
              Ready to review{' '}
              <span className="font-mono tabular-nums font-medium text-slate-900">
                {expenseCount}
              </span>{' '}
              {expenseCount === 1 ? 'expense' : 'expenses'} totaling{' '}
              <span className="font-mono tabular-nums font-medium text-slate-900">
                {formatCurrency(totalSpent)}
              </span>
              . Click <span className="font-medium text-slate-900">Get advice</span> to identify where you can cut back.
            </p>
          )}
        </div>
      )}

      {!isLoading && !error && advice && (
        <div className="pt-5">
          {isStale && (
            <div className="mb-4 px-3.5 py-2.5 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-900 flex items-center justify-between gap-3">
              <span>Your expenses changed since this analysis ran.</span>
              <button
                type="button"
                onClick={onGetAdvice}
                className="font-medium text-amber-900 underline underline-offset-2 hover:text-amber-950 whitespace-nowrap shrink-0"
              >
                Refresh advice
              </button>
            </div>
          )}

          <div className="pb-4">
            <div className="flex items-center gap-2 text-xs text-slate-500 mb-1.5">
              <span>Overview</span>
              <span aria-hidden="true">·</span>
              <span>
                Primary focus:{' '}
                <strong className="font-medium text-slate-800">
                  {advice.focusCategory}
                </strong>
              </span>
            </div>
            <p className="text-sm text-slate-800 leading-relaxed">
              {advice.summary}
            </p>
          </div>

          <ol className="divide-y divide-slate-100 border-t border-slate-200">
            {advice.tips.map((tip, index) => (
              <li key={`${tip.title}-${index}`} className="py-4 first:pt-4 last:pb-1">
                <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1">
                  <h3 className="text-sm font-semibold text-slate-900">
                    {String(index + 1).padStart(2, '0')}. {tip.title}
                  </h3>
                  <span className="text-xs font-mono tabular-nums font-medium text-emerald-700 whitespace-nowrap shrink-0">
                    {tip.estimatedSavings}
                  </span>
                </div>
                <p className="mt-1 text-xs text-slate-500">{tip.category}</p>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                  {tip.recommendation}
                </p>
              </li>
            ))}
          </ol>
        </div>
      )}
    </section>
  );
}
