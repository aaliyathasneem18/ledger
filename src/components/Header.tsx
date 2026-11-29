import type { User } from 'firebase/auth';
import { LogOut } from 'lucide-react';
import { formatCurrency } from '../utils/format';

interface HeaderProps {
  user: User | null;
  totalSpent: number;
  onGetAdvice: () => void;
  onSignIn: () => void;
  onSignOut: () => void;
  isLoadingAdvice: boolean;
  isSigningIn: boolean;
  hasExpenses: boolean;
}

export function Header({
  user,
  totalSpent,
  onGetAdvice,
  onSignIn,
  onSignOut,
  isLoadingAdvice,
  isSigningIn,
  hasExpenses,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-slate-200">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        <a
          href="#top"
          className="text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 rounded-sm"
        >
          ClearLedger
        </a>

        {user && (
          <nav
            aria-label="Primary navigation"
            className="hidden lg:flex items-center gap-6 text-sm font-medium text-slate-600"
          >
            <a
              href="#add-expense"
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Log Expense
            </a>
            <a
              href="#expense-list"
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Ledger
            </a>
            <a
              href="#breakdown"
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Breakdown
            </a>
            <a
              href="#saving-advisor"
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Saving Advisor
            </a>
          </nav>
        )}

        {user ? (
          <div className="flex items-center gap-3 sm:gap-4 shrink-0">
            <div className="flex items-baseline gap-1.5 whitespace-nowrap shrink-0">
              <span className="text-xs font-medium text-slate-500">Total</span>
              <span
                data-testid="header-total"
                className="text-sm font-semibold font-mono tabular-nums text-slate-900"
              >
                {formatCurrency(totalSpent)}
              </span>
            </div>

            <span className="h-4 w-px bg-slate-200 shrink-0" aria-hidden="true" />

            <button
              type="button"
              onClick={onGetAdvice}
              disabled={!hasExpenses || isLoadingAdvice}
              className="px-3.5 sm:px-4 py-2 text-sm font-medium text-white bg-emerald-700 rounded-lg hover:bg-emerald-800 disabled:bg-slate-300 disabled:text-slate-500 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:ring-offset-2"
            >
              {isLoadingAdvice ? 'Analyzing...' : 'Get advice'}
            </button>

            <button
              type="button"
              onClick={onSignOut}
              title={user.email ? `Signed in as ${user.email}` : 'Sign out'}
              aria-label="Sign out"
              className="inline-flex items-center gap-1.5 px-2.5 py-2 text-xs font-medium text-slate-600 hover:text-slate-900 rounded-lg hover:bg-slate-100 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700"
            >
              <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Sign out</span>
            </button>
          </div>
        ) : (
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={onSignIn}
              disabled={isSigningIn}
              className="px-4 py-2 text-sm font-medium text-white bg-emerald-700 rounded-lg hover:bg-emerald-800 disabled:bg-slate-300 disabled:text-slate-500 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:ring-offset-2"
            >
              {isSigningIn ? 'Signing in...' : 'Sign in with Google'}
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
