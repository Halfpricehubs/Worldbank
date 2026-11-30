import { useState, useEffect } from 'react';
import { Helmet } from '@dr.pogodin/react-helmet';
import { Plus, TrendingUp } from 'lucide-react';
import DashboardSidebar from '@/components/dashboard/DashboardSidebar';
import { type DashboardData, formatCurrency } from '@/lib/dashboard-types';
import { dashboard_savings } from 'virtual:content';

export default function DashboardSavingsPage() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [showAdd, setShowAdd] = useState(false);
  const [newName, setNewName] = useState('');
  const [newTarget, setNewTarget] = useState('');
  const [data, setData] = useState<DashboardData | null>(null);

  useEffect(() => {
    fetch('/api/dashboard')
      .then((r) => r.json() as Promise<DashboardData>)
      .then((d) => setData(d))
      .catch(() => {});
  }, []);

  const customer = data?.customer;
  const savingsAccounts = customer?.accounts.filter((a) => a.type === 'savings') ?? [];

  return (
    <div className="flex h-screen overflow-hidden bg-muted">
      <Helmet>
        <title>Savings Goals — Bank of World</title>
        <meta name="description" content="Track your savings goals and monitor progress toward your financial targets." />
        <meta name="robots" content="noindex" />
      </Helmet>

      <DashboardSidebar
        customerName={customer ? `${customer.firstName} ${customer.lastName}` : ''}
        mobileOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="flex items-center justify-between px-6 py-4 border-b shrink-0" style={{ background: 'hsl(var(--card))', borderColor: 'hsl(var(--border))' }}>
          <div className="flex items-center gap-4">
            <button onClick={() => setSidebarOpen(true)} className="lg:hidden p-1" aria-label="Open menu">
              <span className="block w-5 h-0.5 mb-1" style={{ background: 'hsl(var(--foreground))' }} />
              <span className="block w-5 h-0.5 mb-1" style={{ background: 'hsl(var(--foreground))' }} />
              <span className="block w-5 h-0.5" style={{ background: 'hsl(var(--foreground))' }} />
            </button>
            <div>
              <h1 className="text-lg font-bold" style={{ color: 'hsl(var(--foreground))', fontFamily: 'var(--font-heading)' }}>
                {dashboard_savings.heading}
              </h1>
              <p className="text-xs" style={{ color: 'hsl(var(--muted-foreground))', fontFamily: 'var(--font-sans)' }}>
                {dashboard_savings.subheading}
              </p>
            </div>
          </div>
          <button
            onClick={() => setShowAdd(!showAdd)}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-semibold"
            style={{ background: 'hsl(var(--primary))', color: 'hsl(var(--primary-foreground))', fontFamily: 'var(--font-sans)' }}
          >
            <Plus size={14} />
            {dashboard_savings.addGoalLabel}
          </button>
        </header>

        <main className="flex-1 overflow-y-auto p-6">
          <div className="max-w-2xl space-y-5">

            {/* Real savings accounts from DB */}
            {savingsAccounts.length > 0 && (
              <div className="space-y-3">
                {savingsAccounts.map((acct) => (
                  <div key={acct.id} className="rounded-xl border p-5 flex items-center justify-between" style={{ background: 'hsl(var(--primary))', borderColor: 'transparent' }}>
                    <div>
                      <p className="text-xs font-medium mb-1" style={{ color: 'hsl(var(--accent))', fontFamily: 'var(--font-sans)' }}>{acct.label}</p>
                      <p className="text-2xl font-bold" style={{ color: 'hsl(var(--primary-foreground))', fontFamily: 'var(--font-heading)' }}>
                        {formatCurrency(acct.balance, acct.currency)}
                      </p>
                      <p className="text-xs mt-1" style={{ color: 'hsl(var(--primary-foreground) / 0.6)', fontFamily: 'var(--font-sans)' }}>
                        {acct.accountNumber} · {acct.currency}
                        {acct.interestRate ? ` · ${acct.interestRate}% APY` : ''}
                      </p>
                    </div>
                    <div className="w-12 h-12 rounded-xl flex items-center justify-center" style={{ background: 'hsl(var(--accent) / 0.2)' }}>
                      <TrendingUp size={22} style={{ color: 'hsl(var(--accent))' }} />
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Add goal form */}
            {showAdd && (
              <div className="rounded-xl border p-5" style={{ background: 'hsl(var(--card))', borderColor: 'hsl(var(--border))' }}>
                <p className="text-sm font-semibold mb-4" style={{ color: 'hsl(var(--foreground))', fontFamily: 'var(--font-sans)' }}>New Savings Goal</p>
                <div className="flex flex-wrap gap-3">
                  <input
                    type="text"
                    placeholder="Goal name (e.g. New Laptop)"
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    className="flex-1 min-w-40 px-3 py-2 text-sm rounded-lg border outline-none"
                    style={{ background: 'hsl(var(--background))', borderColor: 'hsl(var(--border))', color: 'hsl(var(--foreground))', fontFamily: 'var(--font-sans)' }}
                  />
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm" style={{ color: 'hsl(var(--muted-foreground))', fontFamily: 'var(--font-sans)' }}>$</span>
                    <input
                      type="number"
                      placeholder="Target amount"
                      value={newTarget}
                      onChange={(e) => setNewTarget(e.target.value)}
                      className="pl-7 pr-3 py-2 text-sm rounded-lg border outline-none w-40"
                      style={{ background: 'hsl(var(--background))', borderColor: 'hsl(var(--border))', color: 'hsl(var(--foreground))', fontFamily: 'var(--font-sans)' }}
                    />
                  </div>
                  <button
                    onClick={() => { setShowAdd(false); setNewName(''); setNewTarget(''); }}
                    className="px-4 py-2 rounded-lg text-sm font-semibold"
                    style={{ background: 'hsl(var(--primary))', color: 'hsl(var(--primary-foreground))', fontFamily: 'var(--font-sans)' }}
                  >
                    Save Goal
                  </button>
                </div>
              </div>
            )}

            {/* Goals */}
            {dashboard_savings.goals.map((goal) => {
              const pct = Math.min(100, Math.round((goal.saved / goal.target) * 100));
              const remaining = goal.target - goal.saved;
              const done = pct >= 100;
              return (
                <div key={goal.id} className="rounded-xl border p-5" style={{ background: 'hsl(var(--card))', borderColor: 'hsl(var(--border))' }}>
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl flex items-center justify-center text-lg shrink-0" style={{ background: 'hsl(var(--primary) / 0.08)' }}>
                        {goal.emoji}
                      </div>
                      <div>
                        <p className="text-sm font-semibold" style={{ color: 'hsl(var(--foreground))', fontFamily: 'var(--font-sans)' }}>{goal.name}</p>
                        <p className="text-xs" style={{ color: 'hsl(var(--muted-foreground))', fontFamily: 'var(--font-sans)' }}>
                          Target: {new Date(goal.deadline).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}
                        </p>
                      </div>
                    </div>
                    {done && (
                      <span className="text-xs font-semibold px-2.5 py-1 rounded-full" style={{ background: 'hsl(var(--status-success-bg) / 0.12)', color: 'hsl(var(--status-success))', fontFamily: 'var(--font-sans)' }}>
                        {dashboard_savings.completedLabel}
                      </span>
                    )}
                  </div>

                  {/* Progress bar */}
                  <div className="h-2 rounded-full mb-3 overflow-hidden" style={{ background: 'hsl(var(--border))' }}>
                    <div
                      className="h-full rounded-full transition-all"
                      style={{ width: `${pct}%`, background: done ? 'hsl(var(--status-success))' : 'hsl(var(--accent))' }}
                    />
                  </div>

                  <div className="flex justify-between text-xs" style={{ fontFamily: 'var(--font-sans)' }}>
                    <span style={{ color: 'hsl(var(--muted-foreground))' }}>
                      <span>{dashboard_savings.savedLabel}: </span><span className="font-semibold" style={{ color: 'hsl(var(--foreground))' }}>{formatCurrency(goal.saved)}</span>
                    </span>
                    <span style={{ color: 'hsl(var(--muted-foreground))' }}>
                      <span>{dashboard_savings.targetLabel}: </span><span className="font-semibold" style={{ color: 'hsl(var(--foreground))' }}>{formatCurrency(goal.target)}</span>
                    </span>
                    <span className="font-semibold" style={{ color: 'hsl(var(--primary))' }}>{pct}%</span>
                  </div>

                  {!done && (
                    <p className="text-xs mt-1" style={{ color: 'hsl(var(--muted-foreground))', fontFamily: 'var(--font-sans)' }}>
                      <span>{dashboard_savings.remainingLabel}: </span><span className="font-semibold" style={{ color: 'hsl(var(--foreground))' }}>{formatCurrency(remaining)}</span>
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </main>
      </div>
    </div>
  );
}
