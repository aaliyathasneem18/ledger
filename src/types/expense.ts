export const EXPENSE_CATEGORIES = [
  'Groceries',
  'Dining',
  'Housing & Utilities',
  'Transport',
  'Subscriptions',
  'Shopping',
  'Health',
  'Entertainment',
  'Other',
] as const;

export type ExpenseCategory = (typeof EXPENSE_CATEGORIES)[number];

export interface Expense {
  id: string;
  amount: number;
  category: ExpenseCategory;
  note: string;
  date: string; // YYYY-MM-DD
  createdAt: number;
}

export interface SavingTip {
  title: string;
  category: string;
  estimatedSavings: string;
  recommendation: string;
}

export interface AdviceResponse {
  summary: string;
  focusCategory: string;
  tips: SavingTip[];
  generatedAt: string;
}
