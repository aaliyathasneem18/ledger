import { useEffect, useState } from 'react';
import { AdvicePanel } from './components/AdvicePanel';
import { CategoryBreakdown } from './components/CategoryBreakdown';
import { ExpenseForm } from './components/ExpenseForm';
import { ExpenseList } from './components/ExpenseList';
import { Header } from './components/Header';
import { SignInView } from './components/SignInView';
import { SummaryStrip } from './components/SummaryStrip';
import { useFirebase } from './context/FirebaseContext';
import { createSampleExpenses } from './data/sampleExpenses';
import {
  clearUserExpenses,
  createExpense,
  removeExpense,
  seedSampleExpenses,
  subscribeToExpenses,
} from './services/expenseService';
import type { AdviceResponse, Expense, ExpenseCategory } from './types/expense';

export default function App() {
  const {
    user,
    authReady,
    profileReady,
    authError,
    isSigningIn,
    signInWithGoogle,
    signOutUser,
  } = useFirebase();

  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [isLoadingExpenses, setIsLoadingExpenses] = useState(false);
  const [firestoreError, setFirestoreError] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [advice, setAdvice] = useState<AdviceResponse | null>(null);
  const [adviceSnapshotKey, setAdviceSnapshotKey] = useState<string>('');
  const [isLoadingAdvice, setIsLoadingAdvice] = useState(false);
  const [adviceError, setAdviceError] = useState<string | null>(null);

  useEffect(() => {
    if (!authReady || !user || !profileReady) {
      if (!user) {
        setExpenses([]);
        setSelectedCategory('All');
        setAdvice(null);
        setAdviceSnapshotKey('');
        setAdviceError(null);
        setFirestoreError(null);
      }
      return;
    }

    setIsLoadingExpenses(true);
    setFirestoreError(null);

    const unsubscribe = subscribeToExpenses(
      user.uid,
      (items) => {
        setExpenses(items);
        setIsLoadingExpenses(false);
      },
      (error) => {
        setIsLoadingExpenses(false);
        let msg = error.message;
        try {
          const parsed = JSON.parse(error.message) as { error?: string };
          if (parsed.error) msg = parsed.error;
        } catch {
          // Keep original error message
        }
        setFirestoreError(msg);
      }
    );

    return () => unsubscribe();
  }, [authReady, user, profileReady]);

  const currentSnapshotKey = JSON.stringify(
    expenses.map((e) => ({ amount: e.amount, category: e.category, note: e.note, date: e.date }))
  );
  const isAdviceStale = Boolean(advice && adviceSnapshotKey !== currentSnapshotKey);
  const totalSpent = expenses.reduce((sum, item) => sum + item.amount, 0);

  async function handleAddExpense(input: {
    amount: number;
    category: ExpenseCategory;
    note: string;
    date: string;
  }) {
    if (!user) return;
    setFirestoreError(null);
    await createExpense(user.uid, input);
  }

  async function handleDeleteExpense(id: string) {
    if (!user) return;
    setFirestoreError(null);
    try {
      await removeExpense(user.uid, id);
    } catch (err: unknown) {
      setFirestoreError(
        err instanceof Error ? err.message : 'Unable to delete expense.'
      );
    }
  }

  async function handleClearAll() {
    if (!user || expenses.length === 0) return;
    setFirestoreError(null);
    try {
      await clearUserExpenses(
        user.uid,
        expenses.map((e) => e.id)
      );
      setSelectedCategory('All');
      setAdvice(null);
      setAdviceError(null);
      setAdviceSnapshotKey('');
    } catch (err: unknown) {
      setFirestoreError(
        err instanceof Error ? err.message : 'Unable to clear expenses.'
      );
    }
  }

  async function handleLoadSampleData() {
    if (!user) return;
    setFirestoreError(null);
    try {
      const samples = createSampleExpenses().map((e) => ({
        amount: e.amount,
        category: e.category,
        note: e.note,
        date: e.date,
      }));
      await seedSampleExpenses(user.uid, samples);
      setSelectedCategory('All');
      setAdviceError(null);
    } catch (err: unknown) {
      setFirestoreError(
        err instanceof Error ? err.message : 'Unable to load sample expenses.'
      );
    }
  }

  async function handleGetAdvice(scrollToPanel = false) {
    if (expenses.length === 0 || isLoadingAdvice) return;

    if (scrollToPanel) {
      const el = document.getElementById('saving-advisor');
      el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    setIsLoadingAdvice(true);
    setAdviceError(null);

    try {
      const response = await fetch('/api/advice', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          expenses: expenses.map((e) => ({
            amount: e.amount,
            category: e.category,
            note: e.note,
            date: e.date,
          })),
        }),
      });

      const payload = (await response.json()) as AdviceResponse & { error?: string };

      if (!response.ok) {
        throw new Error(payload.error || `Request failed with status ${response.status}.`);
      }

      setAdvice(payload);
      setAdviceSnapshotKey(currentSnapshotKey);
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : 'Unable to reach the saving advisor service.';
      setAdviceError(message);
    } finally {
      setIsLoadingAdvice(false);
    }
  }

  return (
    <div id="top" className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      <Header
        user={user}
        totalSpent={totalSpent}
        onGetAdvice={() => handleGetAdvice(true)}
        onSignIn={signInWithGoogle}
        onSignOut={signOutUser}
        isLoadingAdvice={isLoadingAdvice}
        isSigningIn={isSigningIn}
        hasExpenses={expenses.length > 0}
      />

      {!authReady || (user && !profileReady && !authError) ? (
        <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
          <div className="h-8 w-64 bg-slate-200 rounded animate-pulse" />
          <div className="h-28 w-full bg-white border border-slate-200 rounded-xl animate-pulse" />
          <div className="h-32 w-full bg-white border border-slate-200 rounded-xl animate-pulse" />
        </main>
      ) : !user ? (
        <SignInView
          onSignIn={signInWithGoogle}
          isSigningIn={isSigningIn}
          authError={authError}
        />
      ) : (
        <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 text-balance">
                Personal Expense Ledger
              </h1>
              <p className="mt-1 text-sm text-slate-600">
                Signed in as{' '}
                <span className="font-medium text-slate-800">
                  {user.displayName || user.email}
                </span>
                . Your expenses sync automatically with Firestore.
              </p>
            </div>
          </div>

          {(authError || firestoreError) && (
            <div
              role="alert"
              className="p-4 rounded-xl bg-red-50 border border-red-200 text-sm text-red-800"
            >
              {authError || firestoreError}
            </div>
          )}

          <SummaryStrip expenses={expenses} />

          <ExpenseForm onAddExpense={handleAddExpense} />

          {isLoadingExpenses ? (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-7 h-72 bg-white border border-slate-200 rounded-xl animate-pulse" />
              <div className="lg:col-span-5 h-72 bg-white border border-slate-200 rounded-xl animate-pulse" />
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-7">
                <ExpenseList
                  expenses={expenses}
                  selectedCategory={selectedCategory}
                  onSelectCategory={setSelectedCategory}
                  onDeleteExpense={handleDeleteExpense}
                  onClearAll={handleClearAll}
                  onLoadSampleData={handleLoadSampleData}
                />
              </div>

              <div className="lg:col-span-5 space-y-6">
                <AdvicePanel
                  advice={advice}
                  isLoading={isLoadingAdvice}
                  error={adviceError}
                  expenseCount={expenses.length}
                  totalSpent={totalSpent}
                  isStale={isAdviceStale}
                  onGetAdvice={() => handleGetAdvice(false)}
                />

                <CategoryBreakdown
                  expenses={expenses}
                  selectedCategory={selectedCategory}
                  onSelectCategory={setSelectedCategory}
                />
              </div>
            </div>
          )}
        </main>
      )}

      <footer className="border-t border-slate-200 bg-white mt-12">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
          <span>ClearLedger — Saved in Cloud Firestore</span>
          <span>Powered by Gemini</span>
        </div>
      </footer>
    </div>
  );
}
