import type { Expense } from '../types/expense';
import { formatCurrency } from '../utils/format';

interface SummaryStripProps {
  expenses: Expense[];
}

export function SummaryStrip({ expenses }: SummaryStripProps) {
  const totalSpent = expenses.reduce((sum, item) => sum + item.amount, 0);
  const count = expenses.length;
  const average = count > 0 ? totalSpent / count : 0;

  const categoryTotals = new Map<string, number>();
  for (const item of expenses) {
    categoryTotals.set(item.category, (categoryTotals.get(item.category) ?? 0) + item.amount);
  }

  let topCategory = '—';
  let topCategoryShare = 0;
  if (totalSpent > 0 && categoryTotals.size > 0) {
    let maxVal = -1;
    for (const [cat, val] of categoryTotals.entries()) {
      if (val > maxVal) {
        maxVal = val;
        topCategory = cat;
      }
    }
    topCategoryShare = Math.round((maxVal / totalSpent) * 100);
  }

  return (
    <section
      aria-label="Spending summary"
      className="bg-white border border-slate-200 rounded-xl grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-slate-200"
    >
      <div className="p-5 sm:p-6">
        <p className="text-xs font-medium text-slate-500">Total spent</p>
        <p className="mt-1.5 text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 font-mono tabular-nums">
          {formatCurrency(totalSpent)}
        </p>
      </div>

      <div className="p-5 sm:p-6 border-l border-slate-200 lg:border-l-0">
        <p className="text-xs font-medium text-slate-500">Entries logged</p>
        <p className="mt-1.5 text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 font-mono tabular-nums">
          {count}
        </p>
      </div>

      <div className="p-5 sm:p-6">
        <p className="text-xs font-medium text-slate-500">Top category</p>
        <div className="mt-1.5 flex items-baseline gap-2 flex-wrap">
          <p className="text-xl sm:text-2xl font-semibold tracking-tight text-slate-900 truncate">
            {topCategory}
          </p>
          {topCategoryShare > 0 && (
            <span className="text-xs font-mono tabular-nums text-slate-500">
              {topCategoryShare}% of spend
            </span>
          )}
        </div>
      </div>

      <div className="p-5 sm:p-6 border-l border-slate-200 lg:border-l-0">
        <p className="text-xs font-medium text-slate-500">Average entry</p>
        <p className="mt-1.5 text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 font-mono tabular-nums">
          {formatCurrency(average)}
        </p>
      </div>
    </section>
  );
}
