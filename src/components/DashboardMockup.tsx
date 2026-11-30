import { ArrowUpRight, ArrowDownLeft, CreditCard, Phone } from 'lucide-react';

const transactions = [
  { date: 'Oct 28', description: 'Direct Deposit — Payroll', type: 'Credit', amount: '+$3,450.00', status: 'Completed', positive: true },
  { date: 'Oct 26', description: 'Online Transfer — Savings', type: 'Debit', amount: '-$500.00', status: 'Completed', positive: false },
  { date: 'Oct 24', description: 'Utility Payment — Electric', type: 'Debit', amount: '-$142.50', status: 'Completed', positive: false },
  { date: 'Oct 22', description: 'Wire Transfer Received', type: 'Credit', amount: '+$1,200.00', status: 'Pending', positive: true },
];

const quickActions = [
  { label: 'Deposit', icon: ArrowDownLeft },
  { label: 'Transfer', icon: ArrowUpRight },
  { label: 'Cards', icon: CreditCard },
  { label: 'Support', icon: Phone },
];

export default function DashboardMockup({ compact = false }: { compact?: boolean }) {
  return (
    <div
      className="rounded-xl overflow-hidden shadow-2xl"
      style={{
        background: 'hsl(var(--background))',
        border: '1px solid hsl(var(--border))',
        fontFamily: 'var(--font-sans)',
        maxWidth: compact ? '420px' : '520px',
        width: '100%',
      }}
    >
      {/* Dashboard header bar */}
      <div
        className="px-5 py-3 flex items-center justify-between"
        style={{ background: 'hsl(var(--primary))' }}
      >
        <span className="text-xs font-semibold text-primary-foreground tracking-widest uppercase">
          Online Banking
        </span>
        <div className="flex items-center gap-2">
          <span
            className="w-2 h-2 rounded-full"
            style={{ background: 'hsl(var(--accent))' }}
          />
          <span className="text-xs" style={{ color: 'hsl(var(--bow-white-75))' }}>
            Secure Session
          </span>
        </div>
      </div>

      {/* Account card */}
      <div
        className="mx-4 mt-4 rounded-lg p-4"
        style={{ background: 'hsl(var(--primary))' }}
      >
        <div className="flex items-start justify-between mb-3">
          <div>
            <span
              className="text-xs font-medium tracking-widest uppercase"
              style={{ color: 'hsl(var(--accent))' }}
            >
              Personal Checking
            </span>
            <p
              className="text-xs mt-1 font-mono"
              style={{ color: 'hsl(var(--bow-white-60))' }}
            >
              •••• •••• •••• 4821
            </p>
          </div>
          <div className="text-right">
            <p className="text-xs" style={{ color: 'hsl(var(--bow-white-60))' }}>
              Available Balance
            </p>
            <p
              className="text-2xl font-bold text-primary-foreground"
              style={{ fontFamily: 'var(--font-heading)', letterSpacing: '-0.02em' }}
            >
              $24,381.50
            </p>
          </div>
        </div>
        <div className="flex items-center gap-4 pt-2" style={{ borderTop: '1px solid hsl(var(--bow-white-10))' }}>
          <div>
            <p className="text-xs" style={{ color: 'hsl(var(--bow-white-40))' }}>Routing</p>
            <p className="text-xs font-mono text-primary-foreground">•••••4219</p>
          </div>
          <div>
            <p className="text-xs" style={{ color: 'hsl(var(--bow-white-40))' }}>Status</p>
            <p className="text-xs font-semibold" style={{ color: 'hsl(var(--accent))' }}>Active</p>
          </div>
        </div>
      </div>

      {/* Quick actions */}
      <div className="grid grid-cols-4 gap-2 px-4 mt-3">
        {quickActions.map(({ label, icon: Icon }) => (
          <button
            key={label}
            className="flex flex-col items-center gap-1 py-2 rounded-lg transition-colors"
            style={{ background: 'hsl(var(--muted))' }}
          >
            <Icon size={14} style={{ color: 'hsl(var(--primary))' }} />
            <span className="text-xs font-medium" style={{ color: 'hsl(var(--primary))' }}>
              {label}
            </span>
          </button>
        ))}
      </div>

      {/* Transactions */}
      <div className="px-4 mt-4 pb-4">
        <p
          className="text-xs font-semibold mb-2 tracking-wide uppercase"
          style={{ color: 'hsl(var(--muted-foreground))' }}
        >
          Recent Transactions
        </p>
        <div className="flex flex-col gap-0">
          {transactions.map((tx, i) => (
            <div
              key={i}
              className="flex items-center justify-between py-2"
              style={{
                borderBottom: i < transactions.length - 1 ? '1px solid hsl(var(--border))' : 'none',
              }}
            >
              <div className="flex items-center gap-3 min-w-0">
                <div
                  className="w-7 h-7 rounded-full flex items-center justify-center shrink-0"
                  style={{ background: tx.positive ? 'hsl(var(--muted))' : 'hsl(var(--muted))' }}
                >
                  {tx.positive
                    ? <ArrowDownLeft size={12} style={{ color: 'hsl(var(--primary))' }} />
                    : <ArrowUpRight size={12} style={{ color: 'hsl(var(--muted-foreground))' }} />
                  }
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-medium truncate" style={{ color: 'hsl(var(--foreground))' }}>
                    {tx.description}
                  </p>
                  <p className="text-xs" style={{ color: 'hsl(var(--muted-foreground))' }}>
                    {tx.date}
                  </p>
                </div>
              </div>
              <div className="text-right shrink-0 ml-2">
                <p
                  className="text-xs font-semibold"
                  style={{ color: tx.positive ? 'hsl(var(--primary))' : 'hsl(var(--foreground))' }}
                >
                  {tx.amount}
                </p>
                <p
                  className="text-xs"
                  style={{
                    color: tx.status === 'Pending' ? 'hsl(var(--warning))' : 'hsl(var(--muted-foreground))',
                  }}
                >
                  {tx.status}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
