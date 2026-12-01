import { useState, useEffect } from 'react';
import { Helmet } from '@dr.pogodin/react-helmet';
import { motion } from 'motion/react';
import { Menu, Bell, TrendingUp, TrendingDown, DollarSign, RefreshCw, Mail, Check } from 'lucide-react';
import DashboardSidebar from '@/components/dashboard/DashboardSidebar';
import AccountCard from '@/components/dashboard/AccountCard';
import TransactionRow from '@/components/dashboard/TransactionRow';
import QuickActions from '@/components/dashboard/QuickActions';
import { type DashboardData, formatCurrency } from '@/lib/dashboard-types';
import { dashboard } from 'virtual:content';
import { Link } from 'react-router';

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activeAccountId, setActiveAccountId] = useState<string | null>(null);

  const loadDashboard = async () => {
    try {
      const response = await fetch('/api/dashboard', { cache: 'no-store' });
      if (!response.ok) throw new Error('Dashboard request failed');
      const d = await response.json() as DashboardData;
      if (!d.ok || !d.customer) throw new Error('Invalid dashboard response');
      setData(d);
      setError(false);
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadDashboard();
    const refresh = () => { void loadDashboard(); };
    const interval = window.setInterval(refresh, 20000);
    window.addEventListener('focus', refresh);
    return () => {
      window.clearInterval(interval);
      window.removeEventListener('focus', refresh);
    };
  }, []);

  const customer = data?.customer;
  // Determine the customer's primary currency from their accounts
  const accounts = customer?.accounts ?? [];
  const hasUSD = accounts.some((a) => !a.currency || a.currency === 'USD');
  const primaryCurrency = hasUSD ? 'USD' : (accounts[0]?.currency ?? 'USD');
  // Sum only accounts in the primary currency
  const displayBalance = accounts
    .filter((a) => (a.currency ?? 'USD') === primaryCurrency)
    .reduce((sum, a) => sum + a.balance, 0);

  // Transactions for the active account (or all if none selected)
  const visibleTransactions = customer?.transactions
    .filter((t) => !activeAccountId || t.accountId === activeAccountId)
    .slice(0, 8) ?? [];

  // Month-to-date income / spending — dynamic current month
  const currentMonth = new Date().toISOString().slice(0, 7); // YYYY-MM
  const mtdIncome = customer?.transactions
    .filter((t) => t.amount > 0 && t.date.startsWith(currentMonth))
    .reduce((s, t) => s + t.amount, 0) ?? 0;
  const mtdSpend = customer?.transactions
    .filter((t) => t.amount < 0 && t.date.startsWith(currentMonth))
    .reduce((s, t) => s + Math.abs(t.amount), 0) ?? 0;

  return (
    <>
      <Helmet>
        <title>My Dashboard — Bank of World</title>
        <meta name="description" content="Manage your Bank of World accounts, view transactions, transfer money, and access all your personal banking tools in one place." />
        <meta name="robots" content="noindex" />
      </Helmet>

      <div className="flex h-screen overflow-hidden bg-muted">
        {/* Sidebar */}
        <DashboardSidebar
          customerName={customer ? `${customer.firstName} ${customer.lastName}` : ''}
          mobileOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
        />

        {/* Main content */}
        <div className="flex-1 flex flex-col min-w-0 overflow-y-auto">

          {/* Top bar */}
          <header
            className="sticky top-0 z-20 flex items-center justify-between px-4 md:px-8 py-4 bg-background"
            style={{ borderBottom: '1px solid hsl(var(--border))' }}
          >
            <div className="flex items-center gap-3">
              <button
                onClick={() => setSidebarOpen(true)}
                className="lg:hidden p-2 rounded hover:bg-muted transition-colors"
                aria-label="Open navigation"
              >
                <Menu size={20} style={{ color: 'hsl(var(--primary))' }} />
              </button>
              <div>
                <p
                  className="text-xs"
                  style={{ color: 'hsl(var(--muted-foreground))', fontFamily: 'var(--font-sans)' }}
                >
                  {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
                </p>
                <h1
                  className="text-lg font-bold leading-tight"
                  style={{ fontFamily: 'var(--font-heading)', color: 'hsl(var(--primary))' }}
                >
                  {loading ? 'Loading…' : `Good evening, ${customer?.firstName}`}
                </h1>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => { void loadDashboard(); }}
                className="p-2 rounded-full hover:bg-muted transition-colors"
                aria-label="Refresh account balances and transactions"
                title="Refresh"
              >
                <RefreshCw size={17} style={{ color: 'hsl(var(--primary))' }} />
              </button>
              <button
                className="relative p-2 rounded-full hover:bg-muted transition-colors"
                aria-label="Notifications"
              >
                <Bell size={18} style={{ color: 'hsl(var(--primary))' }} />
                <span
                  className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full"
                  style={{ background: 'hsl(var(--accent))' }}
                />
              </button>
            </div>
          </header>

          {/* Page body */}
          <main className="flex-1 px-4 md:px-8 py-8 max-w-screen-xl w-full mx-auto">

            {/* Loading state */}
            {loading && (
              <div className="flex items-center justify-center py-24">
                <RefreshCw size={28} className="animate-spin" style={{ color: 'hsl(var(--accent))' }} />
              </div>
            )}

            {/* Error state */}
            {error && (
              <div
                className="p-6 rounded-xl text-center"
                style={{ background: 'hsl(var(--destructive) / 0.08)', border: '1px solid hsl(var(--destructive) / 0.2)' }}
              >
                <p className="text-sm" style={{ color: 'hsl(var(--destructive))', fontFamily: 'var(--font-sans)' }}>
                  Unable to load your account data. Please refresh or contact support.
                </p>
              </div>
            )}

            {!loading && !error && customer && (
              <div className="flex flex-col gap-8">

                {/* ── Summary stats ── */}
                <motion.div
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.45, ease: 'easeOut' as const }}
                  className="grid grid-cols-1 sm:grid-cols-3 gap-4"
                >
                  {[
                    {
                      label: 'Total Balance',
                      value: formatCurrency(displayBalance, primaryCurrency),
                      icon: DollarSign,
                      sub: 'Across all accounts',
                      positive: true,
                    },
                    {
                      label: 'Month-to-Date Income',
                      value: formatCurrency(mtdIncome),
                      icon: TrendingUp,
                      sub: new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' }),
                      positive: true,
                    },
                    {
                      label: 'Month-to-Date Spending',
                      value: formatCurrency(mtdSpend),
                      icon: TrendingDown,
                      sub: new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' }),
                      positive: false,
                    },
                  ].map(({ label, value, icon: Icon, sub, positive }) => (
                    <div
                      key={label}
                      className="flex items-start gap-4 p-5 rounded-xl bg-background"
                      style={{ border: '1px solid hsl(var(--border))' }}
                    >
                      <div
                        className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0"
                        style={{ background: 'hsl(var(--primary) / 0.07)' }}
                      >
                        <Icon size={18} style={{ color: positive ? 'hsl(var(--accent))' : 'hsl(var(--muted-foreground))' }} />
                      </div>
                      <div>
                        <p className="text-xs font-medium mb-0.5" style={{ color: 'hsl(var(--muted-foreground))', fontFamily: 'var(--font-sans)' }}>
                          {label}
                        </p>
                        <p className="text-xl font-bold" style={{ fontFamily: 'var(--font-heading)', color: 'hsl(var(--primary))' }}>
                          {value}
                        </p>
                        <p className="text-xs mt-0.5" style={{ color: 'hsl(var(--muted-foreground))', fontFamily: 'var(--font-sans)' }}>
                          {sub}
                        </p>
                      </div>
                    </div>
                  ))}
                </motion.div>

                {/* ── Account cards ── */}
                <section>
                  <h2
                    className="text-base font-semibold mb-4"
                    style={{ fontFamily: 'var(--font-heading)', color: 'hsl(var(--primary))' }}
                  >
                    My Accounts
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {customer.accounts.map((account, i) => (
                      <button
                        key={account.id}
                        onClick={() =>
                          setActiveAccountId((prev) => (prev === account.id ? null : account.id))
                        }
                        className="text-left focus:outline-none focus-visible:ring-2 rounded-xl"
                        style={{ outline: activeAccountId === account.id ? `2px solid hsl(var(--accent))` : 'none' }}
                        aria-pressed={activeAccountId === account.id}
                        aria-label={`Select ${account.label}`}
                      >
                        <AccountCard account={account} index={i} />
                      </button>
                    ))}
                  </div>
                </section>

                {/* ── Messages from the bank ── */}
                {customer.messages && customer.messages.length > 0 && (
                  <section>
                    <div className="flex items-center gap-2 mb-4">
                      <Mail size={17} style={{ color: 'hsl(var(--primary))' }} />
                      <h2 className="text-base font-semibold" style={{ fontFamily: 'var(--font-heading)', color: 'hsl(var(--primary))' }}>
                        Messages from the bank
                      </h2>
                      {customer.messages.some((message) => !message.read) && (
                        <span className="text-xs rounded-full px-2 py-0.5" style={{ background: 'hsl(var(--accent) / 0.12)', color: 'hsl(var(--accent))' }}>
                          New
                        </span>
                      )}
                    </div>
                    <div className="space-y-3">
                      {customer.messages.map((message) => (
                        <article key={message.id} className="rounded-xl bg-background p-4" style={{ border: '1px solid hsl(var(--border))' }}>
                          <div className="flex items-start justify-between gap-3">
                            <div className="min-w-0">
                              <p className="font-semibold text-sm" style={{ color: 'hsl(var(--foreground))' }}>{message.subject}</p>
                              <p className="text-xs mt-1" style={{ color: 'hsl(var(--muted-foreground))' }}>
                                {new Date(message.createdAt).toLocaleString('en-US')}
                              </p>
                            </div>
                            {!message.read && (
                              <button
                                type="button"
                                onClick={async () => {
                                  const response = await fetch('/api/dashboard/messages/read', {
                                    method: 'POST',
                                    headers: { 'Content-Type': 'application/json' },
                                    body: JSON.stringify({ id: message.id }),
                                  });
                                  if (response.ok) {
                                    setData((current) => current ? {
                                      ...current,
                                      customer: {
                                        ...current.customer,
                                        messages: current.customer.messages?.map((item) => item.id === message.id ? { ...item, read: true } : item),
                                      },
                                    } : current);
                                  }
                                }}
                                className="inline-flex items-center gap-1 text-xs font-semibold rounded-lg px-2.5 py-1.5"
                                style={{ background: 'hsl(var(--primary) / 0.08)', color: 'hsl(var(--primary))' }}
                              >
                                <Check size={13} /> Mark read
                              </button>
                            )}
                          </div>
                          <p className="text-sm mt-3 whitespace-pre-wrap" style={{ color: 'hsl(var(--foreground))' }}>{message.body}</p>
                        </article>
                      ))}
                    </div>
                  </section>
                )}

                {/* ── Quick actions ── */}
                <section>
                  <h2
                    className="text-base font-semibold mb-4"
                    style={{ fontFamily: 'var(--font-heading)', color: 'hsl(var(--primary))' }}
                  >
                    Quick Actions
                  </h2>
                  <QuickActions />
                </section>

                {/* ── Recent transactions ── */}
                <section>
                  <div className="flex items-center justify-between mb-4">
                    <h2
                      className="text-base font-semibold"
                      style={{ fontFamily: 'var(--font-heading)', color: 'hsl(var(--primary))' }}
                    >
                      Recent Transactions
                      {activeAccountId && (
                        <span
                          className="ml-2 text-xs font-normal"
                          style={{ color: 'hsl(var(--muted-foreground))', fontFamily: 'var(--font-sans)' }}
                        >
                          — {customer.accounts.find((a) => a.id === activeAccountId)?.label}
                        </span>
                      )}
                    </h2>
                    <div className="flex items-center gap-3">
                      {activeAccountId && (
                        <button
                          onClick={() => setActiveAccountId(null)}
                          className="text-xs font-medium hover:opacity-70 transition-opacity"
                          style={{ color: 'hsl(var(--accent))', fontFamily: 'var(--font-sans)' }}
                        >
                          <span>{dashboard.show_all}</span>
                        </button>
                      )}
                      <Link
                        to="/dashboard/statements"
                        className="text-xs font-semibold hover:opacity-70 transition-opacity"
                        style={{ color: 'hsl(var(--accent))', fontFamily: 'var(--font-sans)' }}
                      >
                        View all
                      </Link>
                    </div>
                  </div>
                  <div
                    className="rounded-xl bg-background px-5"
                    style={{ border: '1px solid hsl(var(--border))' }}
                  >
                    {visibleTransactions.length === 0 ? (
                      <p
                        className="py-8 text-center text-sm"
                        style={{ color: 'hsl(var(--muted-foreground))', fontFamily: 'var(--font-sans)' }}
                      >
                        No transactions to display.
                      </p>
                    ) : (
                      visibleTransactions.map((txn) => (
                        <TransactionRow key={txn.id} transaction={txn} />
                      ))
                    )}
                  </div>
                </section>

              </div>
            )}
          </main>
        </div>
      </div>
    </>
  );
}
