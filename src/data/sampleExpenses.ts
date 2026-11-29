import type { Expense } from '../types/expense';
import { getDaysAgoDateString } from '../utils/format';

export function createSampleExpenses(): Expense[] {
  const now = Date.now();
  return [
    {
      id: 'sample-1',
      amount: 118.4,
      category: 'Groceries',
      note: 'Weekly market run',
      date: getDaysAgoDateString(0),
      createdAt: now - 1000 * 60 * 60 * 2,
    },
    {
      id: 'sample-2',
      amount: 46.8,
      category: 'Dining',
      note: 'Weekday lunches & coffee',
      date: getDaysAgoDateString(1),
      createdAt: now - 1000 * 60 * 60 * 26,
    },
    {
      id: 'sample-3',
      amount: 19.99,
      category: 'Subscriptions',
      note: 'Streaming & cloud storage bundle',
      date: getDaysAgoDateString(2),
      createdAt: now - 1000 * 60 * 60 * 48,
    },
    {
      id: 'sample-4',
      amount: 64.5,
      category: 'Dining',
      note: 'Friday dinner out',
      date: getDaysAgoDateString(3),
      createdAt: now - 1000 * 60 * 60 * 72,
    },
    {
      id: 'sample-5',
      amount: 38.0,
      category: 'Transport',
      note: 'Transit pass top-up',
      date: getDaysAgoDateString(4),
      createdAt: now - 1000 * 60 * 60 * 96,
    },
    {
      id: 'sample-6',
      amount: 89.0,
      category: 'Shopping',
      note: 'Running shoes replacement',
      date: getDaysAgoDateString(5),
      createdAt: now - 1000 * 60 * 60 * 120,
    },
  ];
}
