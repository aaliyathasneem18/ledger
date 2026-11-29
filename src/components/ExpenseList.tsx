import { useMemo, useState } from 'react';
import { Download, Search, Trash2 } from 'lucide-react';
import { EXPENSE_CATEGORIES, type Expense } from '../types/expense';
import { exportExpensesToCsv, formatCurrency, formatDisplayDate } from '../utils/format';

type SortOption = 'newest' | 'highest' | 'lowest';

interface ExpenseListProps {
  expenses: Expense[];
  selectedCategory: string;
  onSelectCategory: (category: string) => void;
  onDeleteExpense: (id: string) => void;
  onClearAll: () => void;
  onLoadSampleData: () => void;
}

export function ExpenseList({
  expenses,
  selectedCategory,
  onSelectCategory,
  onDeleteExpense,
  onClearAll,
  onLoadSampleData,
}: ExpenseListProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('newest');
  const [confirmClear, setConfirmClear] = useState(false);

  const filteredExpenses = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = expenses.filter((item) => {
      if (selectedCategory !== 'All' && item.category !== selectedCategory) {
        return false;
      }
      if (!q) return true;
      return (
        item.category.toLowerCase().includes(q) ||
        item.note.toLowerCase().includes(q) ||
        item.date.includes(q)
      );
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'highest') return b.amount - a.amount;
      if (sortBy === 'lowest') return a.amount - b.amount;
      if (a.date !== b.date) return b.date.localeCompare(a.date);
      return b.createdAt - a.createdAt;
    });
  }, [expenses, selectedCategory, searchQuery, sortBy]);

  const filteredTotal = filteredExpenses.reduce((sum, item) => sum + item.amount, 0);

  return (
    <section
      id="expense-list"
      aria-labelledby="expense-list-heading"
      className="bg-white border border-slate-200 rounded-xl overflow-hidden"
    >
      <div className="p-6 border-b border-slate-200">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 id="expense-list-heading" className="text-base font-semibold text-slate-900">
              Expense ledger
            </h2>
            <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
              Showing {filteredExpenses.length} of {expenses.length}{' '}
              {expenses.length === 1 ? 'entry' : 'entries'}
              {filteredExpenses.length > 0 && (
                <>
                  {' '}
                  <span aria-hidden="true">·</span>{' '}
                  <span className="font-mono text-slate-700">
                    {formatCurrency(filteredTotal)}
                  </span>
                </>
              )}
            </p>
          </div>

          {expenses.length > 0 && (
            <div className="flex items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => exportExpensesToCsv(filteredExpenses)}
                disabled={filteredExpenses.length === 0}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 disabled:opacity-50 transition-colors whitespace-nowrap shrink-0"
              >
                <Download className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Export CSV</span>
              </button>

              {confirmClear ? (
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      onClearAll();
                      setConfirmClear(false);
                    }}
                    className="px-3 py-1.5 text-xs font-medium text-white bg-red-600 rounded-lg hover:bg-red-700 transition-colors whitespace-nowrap shrink-0"
                  >
                    Confirm clear
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmClear(false)}
                    className="px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 whitespace-nowrap shrink-0"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmClear(true)}
                  className="px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-red-700 transition-colors whitespace-nowrap shrink-0"
                >
                  Clear all
                </button>
              )}
            </div>
          )}
        </div>

        {expenses.length > 0 && (
          <div className="mt-4 flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400"
                aria-hidden="true"
              />
              <input
                type="search"
                aria-label="Search expenses"
                placeholder="Filter by note or category..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full h-10 pl-9 pr-3 rounded-lg border border-slate-200 bg-slate-50/70 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-700 focus:border-emerald-700 transition-colors"
              />
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <select
                aria-label="Filter by category"
                value={selectedCategory}
                onChange={(e) => onSelectCategory(e.target.value)}
                className="h-10 px-3 rounded-lg border border-slate-200 bg-white text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-700"
              >
                <option value="All">All categories</option>
                {EXPENSE_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>

              <select
                aria-label="Sort expenses"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="h-10 px-3 rounded-lg border border-slate-200 bg-white text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-700"
              >
                <option value="newest">Newest first</option>
                <option value="highest">Highest amount</option>
                <option value="lowest">Lowest amount</option>
              </select>
            </div>
          </div>
        )}
      </div>

      {expenses.length === 0 ? (
        <div className="px-6 py-14 text-center">
          <p className="text-sm font-medium text-slate-900">No expenses logged yet</p>
          <p className="mt-1 text-sm text-slate-500 max-w-sm mx-auto">
            Add an expense with an amount and category above to start tracking your spending and get Gemini saving advice.
          </p>
          <button
            type="button"
            onClick={onLoadSampleData}
            className="mt-5 px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap"
          >
            Load sample expenses
          </button>
        </div>
      ) : filteredExpenses.length === 0 ? (
        <div className="px-6 py-12 text-center">
          <p className="text-sm font-medium text-slate-900">No matching expenses</p>
          <p className="mt-1 text-xs text-slate-500">
            Try clearing your search or category filter.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              onSelectCategory('All');
            }}
            className="mt-4 px-3.5 py-1.5 text-xs font-medium text-emerald-700 hover:text-emerald-800 hover:underline"
          >
            Reset filters
          </button>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-medium text-slate-500">
                <th scope="col" className="py-3 pl-6 pr-3 whitespace-nowrap">
                  Date
                </th>
                <th scope="col" className="py-3 px-3">
                  Description
                </th>
                <th scope="col" className="py-3 px-3 whitespace-nowrap">
                  Category
                </th>
                <th scope="col" className="py-3 px-3 text-right whitespace-nowrap">
                  Amount
                </th>
                <th scope="col" className="py-3 pl-3 pr-6 w-12">
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {filteredExpenses.map((expense) => (
                <tr
                  key={expense.id}
                  className="group hover:bg-slate-50/80 transition-colors"
                >
                  <td className="py-3.5 pl-6 pr-3 text-xs font-mono tabular-nums text-slate-500 whitespace-nowrap">
                    {formatDisplayDate(expense.date)}
                  </td>
                  <td className="py-3.5 px-3 text-slate-900 font-medium max-w-[220px] truncate">
                    {expense.note || (
                      <span className="text-slate-400 font-normal">
                        {expense.category} expense
                      </span>
                    )}
                  </td>
                  <td className="py-3.5 px-3 text-xs text-slate-600 whitespace-nowrap">
                    {expense.category}
                  </td>
                  <td className="py-3.5 px-3 text-right font-mono tabular-nums font-medium text-slate-900 whitespace-nowrap">
                    {formatCurrency(expense.amount)}
                  </td>
                  <td className="py-3.5 pl-3 pr-6 text-right">
                    <button
                      type="button"
                      onClick={() => onDeleteExpense(expense.id)}
                      aria-label={`Delete ${expense.note || expense.category} expense of ${formatCurrency(expense.amount)}`}
                      className="p-2 text-slate-400 hover:text-red-700 rounded-md transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700"
                    >
                      <Trash2 className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
