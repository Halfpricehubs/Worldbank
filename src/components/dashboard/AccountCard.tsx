import { motion } from 'motion/react';
import { CreditCard, PiggyBank, TrendingUp } from 'lucide-react';
import { type Account, formatCurrency } from '@/lib/dashboard-types';

interface Props {
  account: Account;
  index: number;
}

export default function AccountCard({ account, index }: Props) {
  const isChecking = account.type === 'checking';
  const Icon = isChecking ? CreditCard : PiggyBank;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay: index * 0.1, ease: 'easeOut' as const }}
      className="relative rounded-xl overflow-hidden p-6 flex flex-col gap-4"
      style={{ background: 'hsl(var(--primary))' }}
    >
      {/* Subtle radial glow */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          backgroundImage: isChecking
            ? 'radial-gradient(ellipse 80% 60% at 90% 10%, hsl(var(--accent) / 0.12) 0%, transparent 60%)'
            : 'radial-gradient(ellipse 80% 60% at 10% 90%, hsl(var(--accent) / 0.10) 0%, transparent 60%)',
        }}
      />

      {/* Header row */}
      <div className="flex items-start justify-between relative z-10">
        <div>
          <p className="text-xs font-semibold tracking-widest uppercase mb-1" style={{ color: 'hsl(var(--bow-white-60))', fontFamily: 'var(--font-sans)' }}>
            {account.label}
          </p>
          <p className="text-xs" style={{ color: 'hsl(var(--bow-white-40))', fontFamily: 'var(--font-sans)' }}>
            {account.accountNumber}
          </p>
        </div>
        <div
          className="w-9 h-9 rounded flex items-center justify-center"
          style={{ background: 'hsl(var(--bow-white-08))' }}
        >
          <Icon size={16} style={{ color: 'hsl(var(--accent))' }} />
        </div>
      </div>

      {/* Balance */}
      <div className="relative z-10">
        <p className="text-xs mb-1" style={{ color: 'hsl(var(--bow-white-60))', fontFamily: 'var(--font-sans)' }}>
          Current Balance
        </p>
        <p
          className="text-3xl font-bold"
          style={{ color: 'hsl(var(--primary-foreground))', fontFamily: 'var(--font-heading)', letterSpacing: '-0.02em' }}
        >
          {formatCurrency(account.balance)}
        </p>
        {account.availableBalance !== account.balance && (
          <p className="text-xs mt-1" style={{ color: 'hsl(var(--bow-white-60))', fontFamily: 'var(--font-sans)' }}>
            Available: {formatCurrency(account.availableBalance)}
          </p>
        )}
      </div>

      {/* Interest rate badge for savings */}
      {account.interestRate && (
        <div
          className="relative z-10 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full self-start"
          style={{ background: 'hsl(var(--bow-white-08))' }}
        >
          <TrendingUp size={12} style={{ color: 'hsl(var(--accent))' }} />
          <span className="text-xs font-semibold" style={{ color: 'hsl(var(--accent))', fontFamily: 'var(--font-sans)' }}>
            {account.interestRate}% APY
          </span>
        </div>
      )}
    </motion.div>
  );
}
