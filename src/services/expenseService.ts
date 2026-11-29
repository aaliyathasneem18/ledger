import type { User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  where,
  writeBatch,
  type Unsubscribe,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import {
  EXPENSE_CATEGORIES,
  type Expense,
  type ExpenseCategory,
} from '../types/expense';

const DATE_PATTERN = /^[0-9]{4}-[0-9]{2}-[0-9]{2}$/;
const MAX_NOTE_LENGTH = 80;
const MAX_AMOUNT = 1_000_000;

function sanitizeExpenseInput(input: {
  amount: number;
  category: ExpenseCategory;
  note: string;
  date: string;
}) {
  const amount = Math.round(input.amount * 100) / 100;
  if (!Number.isFinite(amount) || amount <= 0 || amount > MAX_AMOUNT) {
    throw new Error(`Amount must be between $0.01 and $${MAX_AMOUNT.toLocaleString()}.`);
  }

  const category = EXPENSE_CATEGORIES.includes(input.category)
    ? input.category
    : 'Other';

  const note = input.note.trim().slice(0, MAX_NOTE_LENGTH);
  const date = DATE_PATTERN.test(input.date)
    ? input.date
    : new Date().toISOString().slice(0, 10);

  return { amount, category, note, date };
}

function generateDocId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export async function ensureUserProfile(user: User): Promise<void> {
  const userPath = `users/${user.uid}`;
  const userRef = doc(db, 'users', user.uid);
  try {
    const snap = await getDoc(userRef);
    if (!snap.exists()) {
      const displayName = (user.displayName || user.email?.split('@')[0] || 'ClearLedger User')
        .trim()
        .slice(0, 100);
      await setDoc(userRef, {
        uid: user.uid,
        displayName,
        createdAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, userPath);
  }
}

export function subscribeToExpenses(
  userId: string,
  onData: (expenses: Expense[]) => void,
  onError: (error: Error) => void
): Unsubscribe {
  const path = `users/${userId}/expenses`;
  const q = query(collection(db, 'users', userId, 'expenses'), where('userId', '==', userId));

  return onSnapshot(
    q,
    (snapshot) => {
      const items: Expense[] = snapshot.docs.map((docSnap) => {
        const data = docSnap.data();
        const createdAtTs = data.createdAt as Timestamp | undefined;
        const createdAt =
          createdAtTs && typeof createdAtTs.toMillis === 'function'
            ? createdAtTs.toMillis()
            : Date.now();
        return {
          id: docSnap.id,
          amount: typeof data.amount === 'number' ? data.amount : 0,
          category: EXPENSE_CATEGORIES.includes(data.category as ExpenseCategory)
            ? (data.category as ExpenseCategory)
            : 'Other',
          note: typeof data.note === 'string' ? data.note : '',
          date: typeof data.date === 'string' ? data.date : '',
          createdAt,
        };
      });

      items.sort((a, b) => {
        if (a.date !== b.date) return b.date.localeCompare(a.date);
        return b.createdAt - a.createdAt;
      });

      onData(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    }
  );
}

export async function createExpense(
  userId: string,
  input: {
    amount: number;
    category: ExpenseCategory;
    note: string;
    date: string;
  }
): Promise<void> {
  const sanitized = sanitizeExpenseInput(input);
  const expenseId = generateDocId('exp');
  const path = `users/${userId}/expenses/${expenseId}`;

  try {
    await setDoc(doc(db, 'users', userId, 'expenses', expenseId), {
      userId,
      amount: sanitized.amount,
      category: sanitized.category,
      note: sanitized.note,
      date: sanitized.date,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function removeExpense(userId: string, expenseId: string): Promise<void> {
  const path = `users/${userId}/expenses/${expenseId}`;
  try {
    await deleteDoc(doc(db, 'users', userId, 'expenses', expenseId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function clearUserExpenses(userId: string, expenseIds: string[]): Promise<void> {
  const path = `users/${userId}/expenses`;
  const chunkSize = 400;
  try {
    for (let i = 0; i < expenseIds.length; i += chunkSize) {
      const chunk = expenseIds.slice(i, i + chunkSize);
      const batch = writeBatch(db);
      for (const id of chunk) {
        batch.delete(doc(db, 'users', userId, 'expenses', id));
      }
      await batch.commit();
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function seedSampleExpenses(
  userId: string,
  samples: Array<{
    amount: number;
    category: ExpenseCategory;
    note: string;
    date: string;
  }>
): Promise<void> {
  const path = `users/${userId}/expenses`;
  try {
    const batch = writeBatch(db);
    for (const item of samples) {
      const sanitized = sanitizeExpenseInput(item);
      const expenseId = generateDocId('sample');
      batch.set(doc(db, 'users', userId, 'expenses', expenseId), {
        userId,
        amount: sanitized.amount,
        category: sanitized.category,
        note: sanitized.note,
        date: sanitized.date,
        createdAt: serverTimestamp(),
      });
    }
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}
