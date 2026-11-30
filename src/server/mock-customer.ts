// Mock customer banking data — replace with real DB queries when auth is wired
export interface Transaction {
  id: string;
  date: string;
  description: string;
  amount: number; // negative = debit, positive = credit
  category: string;
  accountId: string;
}

export interface Account {
  id: string;
  type: 'checking' | 'savings';
  label: string;
  accountNumber: string;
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
}

export const mockCustomer: Customer = {
  id: 'cust-001',
  firstName: 'Alexandra',
  lastName: 'Morgan',
  email: 'a.morgan@email.com',
  memberSince: '2021-03-15',
  accounts: [
    {
      id: 'acc-chk-001',
      type: 'checking',
      label: 'Primary Checking',
      accountNumber: '****4821',
      balance: 24381.50,
      availableBalance: 24381.50,
    },
    {
      id: 'acc-sav-001',
      type: 'savings',
      label: 'High-Yield Savings',
      accountNumber: '****7293',
      balance: 58920.00,
      availableBalance: 58920.00,
      interestRate: 4.75,
    },
  ],
  transactions: [
    { id: 'txn-001', date: '2026-11-02', description: 'Direct Deposit — Employer', amount: 3850.00, category: 'Income', accountId: 'acc-chk-001' },
    { id: 'txn-002', date: '2026-11-01', description: 'Whole Foods Market', amount: -127.43, category: 'Groceries', accountId: 'acc-chk-001' },
    { id: 'txn-003', date: '2026-11-01', description: 'Netflix Subscription', amount: -15.99, category: 'Entertainment', accountId: 'acc-chk-001' },
    { id: 'txn-004', date: '2026-10-31', description: 'Transfer to Savings', amount: -500.00, category: 'Transfer', accountId: 'acc-chk-001' },
    { id: 'txn-005', date: '2026-10-31', description: 'Transfer from Checking', amount: 500.00, category: 'Transfer', accountId: 'acc-sav-001' },
    { id: 'txn-006', date: '2026-10-30', description: 'Shell Gas Station', amount: -68.20, category: 'Transport', accountId: 'acc-chk-001' },
    { id: 'txn-007', date: '2026-10-29', description: 'Amazon.com', amount: -89.99, category: 'Shopping', accountId: 'acc-chk-001' },
    { id: 'txn-008', date: '2026-10-28', description: 'Interest Earned', amount: 23.41, category: 'Interest', accountId: 'acc-sav-001' },
    { id: 'txn-009', date: '2026-10-27', description: 'Utility Bill — ConEd', amount: -142.00, category: 'Utilities', accountId: 'acc-chk-001' },
    { id: 'txn-010', date: '2026-10-26', description: 'Starbucks', amount: -6.75, category: 'Dining', accountId: 'acc-chk-001' },
  ],
};
