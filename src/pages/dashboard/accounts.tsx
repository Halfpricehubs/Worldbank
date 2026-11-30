import { useState, useEffect } from 'react';
import { Helmet } from '@dr.pogodin/react-helmet';
import { TrendingUp, TrendingDown, CreditCard } from 'lucide-react';
import DashboardSidebar from '@/components/dashboard/DashboardSidebar';
import { type DashboardData, formatCurrency } from '@/lib/dashboard-types';
import { dashboard_accounts } from 'virtual:content';

export default function DashboardAccountsPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeAccountId, setActiveAccountId] = useState<string | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    fetch('/api/dashboard')
      .then((r) => r.json() as Promise<DashboardData>)
      .then((d) => {
        setData(d);
        setActiveAccountId(d.customer.accounts[0]?.id ?? null);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const customer = data?.customer;
  const activeAccount = customer?.accounts.find((a) => a.id === activeAccountId);
  const accountTransactions = customer?.transactions.filter((t) => t.accountId === activeAccountId) ?? [];

  return (
    <div className="flex h-screen overflow-hidden bg-muted">
      <Helmet>
        <title>My Accounts — Bank of World</title>
        <meta name="description" content="View your Bank of World account balances, details, and full transaction history." />
        <meta name="robots" content="noindex" />
      </Helmet>

      <DashboardSidebar
        customerName={customer ? `${customer.firstName} ${customer.lastName}` : ''}
        mobileOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top bar */}
        <header className="flex items-center gap-4 px-6 py-4 border-b shrink-0" style={{ background: 'hsl(var(--card))', borderColor: 'hsl(var(--border))' }}>
          <button onClick={() => setSidebarOpen(true)} className="lg:hidden p-1" aria-label="Open menu">
            <span className="block w-5 h-0.5 mb-1" style={{ background: 'hsl(var(--foreground))' }} />
            <span className="block w-5 h-0.5 mb-1" style={{ background: 'hsl(var(--foreground))' }} />
            <span className="block w-5 h-0.5" style={{ background: 'hsl(var(--foreground))' }} />
          </button>
          <div>
            <h1 className="text-lg font-bold" style={{ color: 'hsl(var(--foreground))', fontFamily: 'var(--font-heading)' }}>
              {dashboard_accounts.heading}
            </h1>
            <p className="text-xs" style={{ color: 'hsl(var(--muted-foreground))', fontFamily: 'var(--font-sans)' }}>
              {dashboard_accounts.subheading}
            </p>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-6">
          {loading && (
            <div className="flex items-center justify-center h-40">
              <p className="text-sm" style={{ color: 'hsl(var(--muted-foreground))', fontFamily: 'var(--font-sans)' }}>Loading accounts…</p>
            </div>
          )}

          {!loading && customer && (
            <div className="max-w-4xl space-y-6">
              {/* Account selector tabs */}
              <div className="flex gap-3 flex-wrap">
                {customer.accounts.map((account) => (
                  <button
                    key={account.id}
                    onClick={() => setActiveAccountId(account.id)}
                    className="flex items-center gap-3 px-4 py-3 rounded-xl border text-left transition-all"
                    style={{
                      background: activeAccountId === account.id ? 'hsl(var(--primary))' : 'hsl(var(--card))',
                      borderColor: activeAccountId === account.id ? 'transparent' : 'hsl(var(--border))',
                    }}
                  >
                    <CreditCard size={16} style={{ color: activeAccountId === account.id ? 'hsl(var(--accent))' : 'hsl(var(--muted-foreground))' }} />
                    <div>
                      <p className="text-sm font-semibold" style={{ color: activeAccountId === account.id ? 'hsl(var(--primary-foreground))' : 'hsl(var(--foreground))', fontFamily: 'var(--font-sans)' }}>
                        {account.label}
                      </p>
                      <p className="text-xs" style={{ color: activeAccountId === account.id ? 'hsl(var(--primary-foreground) / 0.65)' : 'hsl(var(--muted-foreground))', fontFamily: 'var(--font-sans)' }}>
                        {account.accountNumber}
                      </p>
                    </div>
                  </button>
                ))}
              </div>

              {/* Account detail card */}
              {activeAccount && (
                <div className="rounded-xl border overflow-hidden" style={{ background: 'hsl(var(--card))', borderColor: 'hsl(var(--border))' }}>
                  <div className="px-6 py-5" style={{ background: 'hsl(var(--primary))' }}>
                    <p className="text-xs font-medium mb-1" style={{ color: 'hsl(var(--accent))', fontFamily: 'var(--font-sans)' }}>
                      {activeAccount.label}
                    </p>
                    <p className="text-3xl font-bold" style={{ color: 'hsl(var(--primary-foreground))', fontFamily: 'var(--font-heading)' }}>
                      {formatCurrency(activeAccount.balance)}
                    </p>
                    <div className="flex flex-wrap gap-6 mt-4">
                      <div>
                        <p className="text-xs" style={{ color: 'hsl(var(--primary-foreground) / 0.55)', fontFamily: 'var(--font-sans)' }}>{dashboard_accounts.accountNumberLabel}</p>
                        <p className="text-sm font-mono font-semibold" style={{ color: 'hsl(var(--primary-foreground))', fontFamily: 'var(--font-sans)' }}>{activeAccount.accountNumber}</p>
                      </div>
                      <div>
                        <p className="text-xs" style={{ color: 'hsl(var(--primary-foreground) / 0.55)', fontFamily: 'var(--font-sans)' }}>{dashboard_accounts.routingNumberLabel}</p>
                        <p className="text-sm font-mono font-semibold" style={{ color: 'hsl(var(--primary-foreground))', fontFamily: 'var(--font-sans)' }}>{dashboard_accounts.routingNumber}</p>
                      </div>
                      <div>
                        <p className="text-xs" style={{ color: 'hsl(var(--primary-foreground) / 0.55)', fontFamily: 'var(--font-sans)' }}>{dashboard_accounts.typeLabel}</p>
                        <p className="text-sm font-semibold" style={{ color: 'hsl(var(--primary-foreground))', fontFamily: 'var(--font-sans)' }}>{activeAccount.type}</p>
                      </div>
                      {activeAccount.interestRate && (
                        <div>
                          <p className="text-xs" style={{ color: 'hsl(var(--primary-foreground) / 0.55)', fontFamily: 'var(--font-sans)' }}>{dashboard_accounts.apyLabel}</p>
                          <p className="text-sm font-semibold" style={{ color: 'hsl(var(--accent))', fontFamily: 'var(--font-sans)' }}>{activeAccount.interestRate}%</p>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Transactions */}
                  <div className="px-6 py-4 border-b" style={{ borderColor: 'hsl(var(--border))' }}>
                    <p className="text-sm font-semibold" style={{ color: 'hsl(var(--foreground))', fontFamily: 'var(--font-sans)' }}>
                      {dashboard_accounts.allTransactionsLabel}
                    </p>
                  </div>
                  <div className="divide-y" style={{ borderColor: 'hsl(var(--border))' }}>
                    {accountTransactions.length === 0 && (
                      <p className="px-6 py-8 text-sm text-center" style={{ color: 'hsl(var(--muted-foreground))', fontFamily: 'var(--font-sans)' }}>
                        {dashboard_accounts.noTransactionsLabel}
                      </p>
                    )}
                    {accountTransactions.map((tx) => (
                      <div key={tx.id} className="flex items-center justify-between px-6 py-3">
                        <div className="flex items-center gap-3">
                          <div
                            className="w-8 h-8 rounded-full flex items-center justify-center shrink-0"
                            style={{ background: tx.amount > 0 ? 'hsl(var(--status-success-bg) / 0.12)' : 'hsl(var(--status-danger-bg) / 0.12)' }}
                          >
                            {tx.amount > 0
                              ? <TrendingUp size={14} style={{ color: 'hsl(var(--status-success))' }} />
                              : <TrendingDown size={14} style={{ color: 'hsl(var(--status-danger))' }} />
                            }
                          </div>
                          <div>
                            <p className="text-sm font-medium" style={{ color: 'hsl(var(--foreground))', fontFamily: 'var(--font-sans)' }}>{tx.description}</p>
                            <p className="text-xs" style={{ color: 'hsl(var(--muted-foreground))', fontFamily: 'var(--font-sans)' }}>{tx.date} · {tx.category}</p>
                          </div>
                        </div>
                        <p
                          className="text-sm font-semibold"
                          style={{ color: tx.amount > 0 ? 'hsl(var(--status-success))' : 'hsl(var(--status-danger))', fontFamily: 'var(--font-sans)' }}
                        >
                          {tx.amount > 0 ? '+' : ''}{formatCurrency(tx.amount)}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
