import type { Expense } from '../types/expense';
import { formatCurrency } from '../utils/format';

interface CategoryBreakdownProps {
  expenses: Expense[];
  selectedCategory: string;
  onSelectCategory: (category: string) => void;
}

export function CategoryBreakdown({
  expenses,
  selectedCategory,
  onSelectCategory,
}: CategoryBreakdownProps) {
  const totalSpent = expenses.reduce((sum, e) => sum + e.amount, 0);

  const grouped = new Map<string, { total: number; count: number }>();
  for (const item of expenses) {
    const current = grouped.get(item.category) ?? { total: 0, count: 0 };
    grouped.set(item.category, {
      total: current.total + item.amount,
      count: current.count + 1,
    });
  }

  const rows = Array.from(grouped.entries())
    .map(([category, stats]) => ({
      category,
      total: stats.total,
      count: stats.count,
      percent: totalSpent > 0 ? (stats.total / totalSpent) * 100 : 0,
    }))
    .sort((a, b) => b.total - a.total);

  return (
    <section
      id="breakdown"
      aria-labelledby="breakdown-heading"
      className="bg-white border border-slate-200 rounded-xl p-6"
    >
      <div className="flex items-baseline justify-between gap-4 mb-4">
        <div>
          <h2 id="breakdown-heading" className="text-base font-semibold text-slate-900">
            Spending by category
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Click a category row to filter your ledger.
          </p>
        </div>
        {selectedCategory !== 'All' && (
          <button
            type="button"
            onClick={() => onSelectCategory('All')}
            className="text-xs font-medium text-emerald-700 hover:text-emerald-800 hover:underline whitespace-nowrap shrink-0"
          >
            Clear filter
          </button>
        )}
      </div>

      {rows.length === 0 ? (
        <div className="py-8 text-center border-t border-slate-100">
          <p className="text-sm text-slate-500">
            Category shares will appear here once you add expenses.
          </p>
        </div>
      ) : (
        <div className="divide-y divide-slate-100 border-t border-slate-100">
          {rows.map((row, idx) => {
            const isActive = selectedCategory === row.category;
            return (
              <button
                key={row.category}
                type="button"
                onClick={() =>
                  onSelectCategory(isActive ? 'All' : row.category)
                }
                aria-pressed={isActive}
                className={`w-full text-left py-3 px-2 -mx-2 rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 ${
                  isActive ? 'bg-emerald-50/70' : 'hover:bg-slate-50'
                }`}
              >
                <div className="flex items-baseline justify-between gap-3 text-sm">
                  <div className="flex items-baseline gap-2 min-w-0">
                    <span className="font-medium text-slate-900 truncate">
                      {row.category}
                    </span>
                    <span className="text-xs text-slate-500 whitespace-nowrap shrink-0">
                      {row.count} {row.count === 1 ? 'entry' : 'entries'}
                    </span>
                  </div>
                  <div className="flex items-baseline gap-2.5 shrink-0 font-mono tabular-nums">
                    <span className="text-xs text-slate-500">
                      {row.percent.toFixed(0)}%
                    </span>
                    <span className="font-medium text-slate-900">
                      {formatCurrency(row.total)}
                    </span>
                  </div>
                </div>
                <div className="mt-2 h-1.5 w-full bg-slate-100 rounded-sm overflow-hidden">
                  <div
                    className={`h-full transition-all duration-200 ${
                      isActive || idx === 0 ? 'bg-emerald-700' : 'bg-slate-400'
                    }`}
                    style={{ width: `${Math.max(row.percent, 2)}%` }}
                  />
                </div>
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
}
