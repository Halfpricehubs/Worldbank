export interface Transaction {
  id: string;
  date: string;
  description: string;
  amount: number;
  currency: string;
  category: string;
  accountId: string;
}

export interface Account {
  id: string;
  type: 'checking' | 'savings';
  label: string;
  accountNumber: string;
  currency: string;
  balance: number;
  availableBalance: number;
  interestRate?: number;
}

export interface Customer {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  memberSince: string;
  accounts: Account[];
  transactions: Transaction[];
  messages?: { id: number; subject: string; body: string; read: boolean; createdAt: string }[];
}

export interface DashboardData {
  ok: boolean;
  customer: Customer;
}

export function formatCurrency(amount: number, currency: string = 'USD'): string {
  const locale = currency === 'EUR' ? 'de-DE' : 'en-US';
  return new Intl.NumberFormat(locale, { style: 'currency', currency }).format(amount);
}

export function formatDate(dateStr: string): string {
  return new Date(dateStr + 'T00:00:00').toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export const categoryColors: Record<string, string> = {
  Income: '#22c55e',
  Groceries: '#f97316',
  Entertainment: '#a855f7',
  Transfer: '#3b82f6',
  Transport: '#06b6d4',
  Shopping: '#ec4899',
  Interest: '#22c55e',
  Utilities: '#eab308',
  Dining: '#f97316',
};
