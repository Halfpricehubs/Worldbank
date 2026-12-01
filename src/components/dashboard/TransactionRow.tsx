import { type Transaction, formatCurrency, formatDate, categoryColors } from '@/lib/dashboard-types';

interface Props {
  transaction: Transaction;
}

const categoryInitials: Record<string, string> = {
  Income: 'IN',
  Groceries: 'GR',
  Entertainment: 'EN',
  Transfer: 'TR',
  Transport: 'TP',
  Shopping: 'SH',
  Interest: 'IN',
  Utilities: 'UT',
  Dining: 'DI',
};

export default function TransactionRow({ transaction }: Props) {
  const isCredit = transaction.amount > 0;
  const color = categoryColors[transaction.category] ?? '#94a3b8';
  const initials = categoryInitials[transaction.category] ?? transaction.category.slice(0, 2).toUpperCase();

  return (
    <div
      className="flex items-center gap-4 py-3.5"
      style={{ borderBottom: '1px solid hsl(var(--border))' }}
    >
      {/* Category badge */}
      <div
        className="w-9 h-9 rounded-full flex items-center justify-center shrink-0 text-xs font-bold"
        style={{ background: `${color}18`, color }}
      >
        {initials}
      </div>

      {/* Description + date */}
      <div className="flex-1 min-w-0">
        <p
          className="text-sm font-medium truncate"
          style={{ color: 'hsl(var(--foreground))', fontFamily: 'var(--font-sans)' }}
        >
          {transaction.description}
        </p>
        <p
          className="text-xs mt-0.5"
          style={{ color: 'hsl(var(--muted-foreground))', fontFamily: 'var(--font-sans)' }}
        >
          {formatDate(transaction.date)} · {transaction.category}
        </p>
      </div>

      {/* Amount */}
      <p
        className="text-sm font-semibold shrink-0"
        style={{
          color: isCredit ? '#22c55e' : 'hsl(var(--foreground))',
          fontFamily: 'var(--font-sans)',
        }}
      >
        {isCredit ? '+' : ''}{formatCurrency(transaction.amount, transaction.currency)}
      </p>
    </div>
  );
}
