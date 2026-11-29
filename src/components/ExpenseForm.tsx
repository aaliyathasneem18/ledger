import { useState, type FormEvent } from 'react';
import { Plus } from 'lucide-react';
import { EXPENSE_CATEGORIES, type ExpenseCategory } from '../types/expense';
import { getTodayDateString } from '../utils/format';

interface ExpenseFormProps {
  onAddExpense: (input: {
    amount: number;
    category: ExpenseCategory;
    note: string;
    date: string;
  }) => Promise<void>;
}

export function ExpenseForm({ onAddExpense }: ExpenseFormProps) {
  const [amountRaw, setAmountRaw] = useState('');
  const [category, setCategory] = useState<ExpenseCategory>('Groceries');
  const [note, setNote] = useState('');
  const [date, setDate] = useState(getTodayDateString);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const parsed = Number.parseFloat(amountRaw);
    if (!Number.isFinite(parsed) || parsed <= 0 || parsed > 1000000) {
      setError('Enter an amount between $0.01 and $1,000,000.00.');
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      await onAddExpense({
        amount: Math.round(parsed * 100) / 100,
        category,
        note: note.trim().slice(0, 80),
        date: date || getTodayDateString(),
      });

      setAmountRaw('');
      setNote('');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Unable to save expense.');
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <section
      id="add-expense"
      aria-labelledby="add-expense-heading"
      className="bg-white border border-slate-200 rounded-xl p-6"
    >
      <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1 mb-5">
        <h2 id="add-expense-heading" className="text-base font-semibold text-slate-900">
          Add an expense
        </h2>
        <p className="text-xs text-slate-500">
          Enter an amount and category to record it in your ledger.
        </p>
      </div>

      <form onSubmit={handleSubmit} noValidate>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-4 items-end">
          <div className="lg:col-span-3">
            <label
              htmlFor="expense-amount"
              className="block text-xs font-medium text-slate-700 mb-1.5"
            >
              Amount (USD)
            </label>
            <div className="relative">
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-sm font-mono text-slate-500"
              >
                $
              </span>
              <input
                id="expense-amount"
                type="number"
                inputMode="decimal"
                step="0.01"
                min="0.01"
                max="1000000"
                placeholder="0.00"
                value={amountRaw}
                onChange={(e) => {
                  setAmountRaw(e.target.value);
                  if (error) setError(null);
                }}
                className="w-full h-11 pl-7 pr-3 rounded-lg border border-slate-300 bg-white text-sm font-mono tabular-nums text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-700 focus:border-emerald-700 transition-colors"
                required
              />
            </div>
          </div>

          <div className="lg:col-span-3">
            <label
              htmlFor="expense-category"
              className="block text-xs font-medium text-slate-700 mb-1.5"
            >
              Category
            </label>
            <select
              id="expense-category"
              value={category}
              onChange={(e) => setCategory(e.target.value as ExpenseCategory)}
              className="w-full h-11 px-3 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-700 focus:border-emerald-700 transition-colors"
            >
              {EXPENSE_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div className="lg:col-span-3">
            <label
              htmlFor="expense-note"
              className="block text-xs font-medium text-slate-700 mb-1.5"
            >
              Note <span className="text-slate-400 font-normal">(optional)</span>
            </label>
            <input
              id="expense-note"
              type="text"
              maxLength={80}
              placeholder="e.g. Trader Joe's, coffee"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="w-full h-11 px-3 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-700 focus:border-emerald-700 transition-colors"
            />
          </div>

          <div className="lg:col-span-2">
            <label
              htmlFor="expense-date"
              className="block text-xs font-medium text-slate-700 mb-1.5"
            >
              Date
            </label>
            <input
              id="expense-date"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full h-11 px-3 rounded-lg border border-slate-300 bg-white text-sm font-mono tabular-nums text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-700 focus:border-emerald-700 transition-colors"
            />
          </div>

          <div className="sm:col-span-2 lg:col-span-1 flex lg:justify-end">
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full lg:w-auto h-11 px-4 inline-flex items-center justify-center gap-1.5 rounded-lg bg-slate-900 text-white text-sm font-medium hover:bg-slate-800 disabled:bg-slate-400 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:ring-offset-2"
            >
              <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{isSubmitting ? 'Saving' : 'Add'}</span>
            </button>
          </div>
        </div>

        {error && (
          <p role="alert" className="mt-2.5 text-xs font-medium text-red-700">
            {error}
          </p>
        )}
      </form>
    </section>
  );
}
