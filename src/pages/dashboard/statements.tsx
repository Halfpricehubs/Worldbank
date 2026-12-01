import { useState, useEffect } from 'react';
import { Helmet } from '@dr.pogodin/react-helmet';
import { FileText, Download, ChevronDown, Search, X } from 'lucide-react';
import DashboardSidebar from '@/components/dashboard/DashboardSidebar';
import { type DashboardData, formatCurrency } from '@/lib/dashboard-types';
import { dashboard_statements } from 'virtual:content';

export default function DashboardStatementsPage() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [data, setData] = useState<DashboardData | null>(null);
  const [selectedAccountId, setSelectedAccountId] = useState<string>('all');
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  useEffect(() => {
    fetch('/api/dashboard', { cache: 'no-store' })
      .then((r) => r.json() as Promise<DashboardData>)
      .then((d) => setData(d))
      .catch(() => {});
  }, []);

  const customer = data?.customer;
  const accounts = customer?.accounts ?? [];

  const CATEGORIES = ['Deposit', 'Withdrawal', 'Transfer', 'Interest', 'Fee', 'Payment', 'Refund', 'Other'];

  const hasFilters = search !== '' || categoryFilter !== 'all' || dateFrom !== '' || dateTo !== '';
  const clearFilters = () => { setSearch(''); setCategoryFilter('all'); setDateFrom(''); setDateTo(''); };

  // Group transactions by month
  const transactions = (customer?.transactions ?? []).filter((t) => {
    if (selectedAccountId !== 'all' && t.accountId !== selectedAccountId) return false;
    if (search && !t.description.toLowerCase().includes(search.toLowerCase())) return false;
    if (categoryFilter !== 'all' && t.category !== categoryFilter) return false;
    if (dateFrom && t.date < dateFrom) return false;
    if (dateTo && t.date > dateTo) return false;
    return true;
  });

  const byMonth: Record<string, typeof transactions> = {};
  for (const t of transactions) {
    const key = t.date.slice(0, 7); // YYYY-MM
    if (!byMonth[key]) byMonth[key] = [];
    byMonth[key].push(t);
  }
  const months = Object.keys(byMonth).sort((a, b) => b.localeCompare(a));

  const fmtMonth = (ym: string) => {
    const [y, m] = ym.split('-');
    return new Date(parseInt(y), parseInt(m) - 1, 1).toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  };

  const fmtDate = (iso: string) =>
    new Date(iso + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

  const accountForTxn = (accountId: string) => accounts.find((a) => a.id === accountId);

  return (
    <div className="flex h-screen overflow-hidden" style={{ background: 'hsl(var(--muted))' }}>
      <Helmet>
        <title>Transaction History — Bank of World</title>
        <meta name="description" content="Search, filter, and review transaction history across your accounts." />
        <meta name="robots" content="noindex" />
      </Helmet>

      <DashboardSidebar
        customerName={customer ? `${customer.firstName} ${customer.lastName}` : ''}
        mobileOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="flex items-center gap-4 px-6 py-4 border-b shrink-0" style={{ background: 'hsl(var(--card))', borderColor: 'hsl(var(--border))' }}>
          <button onClick={() => setSidebarOpen(true)} className="lg:hidden p-1" aria-label="Open menu">
            <span className="block w-5 h-0.5 mb-1" style={{ background: 'hsl(var(--foreground))' }} />
            <span className="block w-5 h-0.5 mb-1" style={{ background: 'hsl(var(--foreground))' }} />
            <span className="block w-5 h-0.5" style={{ background: 'hsl(var(--foreground))' }} />
          </button>
          <div className="flex-1">
            <h1 className="text-lg font-bold" style={{ color: 'hsl(var(--foreground))', fontFamily: 'var(--font-heading)' }}>
              Transaction History
            </h1>
            <p className="text-xs" style={{ color: 'hsl(var(--muted-foreground))', fontFamily: 'var(--font-sans)' }}>
              Review all credits and debits across your accounts.
            </p>
          </div>
          {/* Account filter */}
          {accounts.length > 1 && (
            <div className="relative">
              <select
                value={selectedAccountId}
                onChange={(e) => setSelectedAccountId(e.target.value)}
                className="appearance-none pl-3 pr-8 py-2 text-sm rounded-lg border outline-none"
                style={{ background: 'hsl(var(--background))', borderColor: 'hsl(var(--border))', color: 'hsl(var(--foreground))', fontFamily: 'var(--font-sans)' }}
              >
                <option value="all">All Accounts</option>
                {accounts.map((a) => (
                  <option key={a.id} value={a.id}>{a.label}</option>
                ))}
              </select>
              <ChevronDown size={13} className="absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color: 'hsl(var(--muted-foreground))' }} />
            </div>
          )}
        </header>

        {/* Filter bar */}
        <div className="px-6 py-3 border-b flex flex-wrap gap-2 items-center" style={{ background: 'hsl(var(--card))', borderColor: 'hsl(var(--border))' }}>
          <div className="relative flex-1 min-w-40">
            <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color: 'hsl(var(--muted-foreground))' }} />
            <input
              type="text"
              placeholder="Search transactions…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 text-xs rounded-lg border outline-none"
              style={{ background: 'hsl(var(--background))', borderColor: 'hsl(var(--border))', color: 'hsl(var(--foreground))', fontFamily: 'var(--font-sans)' }}
            />
          </div>
          <div className="relative">
            <select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)}
              className="appearance-none pl-3 pr-7 py-1.5 text-xs rounded-lg border outline-none"
              style={{ background: 'hsl(var(--background))', borderColor: 'hsl(var(--border))', color: 'hsl(var(--foreground))', fontFamily: 'var(--font-sans)' }}>
              <option value="all">All Categories</option>
              {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
            <ChevronDown size={11} className="absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color: 'hsl(var(--muted-foreground))' }} />
          </div>
          <input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)}
            className="px-3 py-1.5 text-xs rounded-lg border outline-none"
            style={{ background: 'hsl(var(--background))', borderColor: 'hsl(var(--border))', color: 'hsl(var(--foreground))', fontFamily: 'var(--font-sans)' }} />
          <input type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)}
            className="px-3 py-1.5 text-xs rounded-lg border outline-none"
            style={{ background: 'hsl(var(--background))', borderColor: 'hsl(var(--border))', color: 'hsl(var(--foreground))', fontFamily: 'var(--font-sans)' }} />
          {hasFilters && (
            <button onClick={clearFilters} className="flex items-center gap-1 px-3 py-1.5 text-xs rounded-lg border font-semibold"
              style={{ borderColor: 'hsl(var(--border))', color: 'hsl(var(--muted-foreground))', fontFamily: 'var(--font-sans)' }}>
              <X size={11} />Clear
            </button>
          )}
          {hasFilters && (
            <span className="text-xs ml-auto" style={{ color: 'hsl(var(--muted-foreground))', fontFamily: 'var(--font-sans)' }}>
              {transactions.length} result{transactions.length !== 1 ? 's' : ''}
            </span>
          )}
        </div>

        <main className="flex-1 overflow-y-auto p-6">
          <div className="max-w-2xl space-y-5">

            {!data && (
              <p className="text-sm py-8 text-center" style={{ color: 'hsl(var(--muted-foreground))', fontFamily: 'var(--font-sans)' }}>Loading statements…</p>
            )}

            {data && months.length === 0 && (
              <div className="rounded-xl border p-8 text-center" style={{ background: 'hsl(var(--card))', borderColor: 'hsl(var(--border))' }}>
                <FileText size={32} className="mx-auto mb-3" style={{ color: 'hsl(var(--muted-foreground))' }} />
                <p className="text-sm font-semibold" style={{ color: 'hsl(var(--foreground))', fontFamily: 'var(--font-sans)' }}>No transactions yet</p>
                <p className="text-xs mt-1" style={{ color: 'hsl(var(--muted-foreground))', fontFamily: 'var(--font-sans)' }}>Statements will appear here once you have transaction history.</p>
              </div>
            )}

            {months.map((ym) => {
              const txns = byMonth[ym];
              const credits = txns.filter((t) => t.amount > 0).reduce((s, t) => s + t.amount, 0);
              const debits = txns.filter((t) => t.amount < 0).reduce((s, t) => s + Math.abs(t.amount), 0);
              const currency = txns[0] ? (accountForTxn(txns[0].accountId)?.currency ?? 'USD') : 'USD';

              return (
                <div key={ym} className="rounded-xl border overflow-hidden" style={{ background: 'hsl(var(--card))', borderColor: 'hsl(var(--border))' }}>
                  {/* Month header */}
                  <div className="flex items-center justify-between px-5 py-4 border-b" style={{ borderColor: 'hsl(var(--border))' }}>
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-lg flex items-center justify-center" style={{ background: 'hsl(var(--primary) / 0.08)' }}>
                        <FileText size={16} style={{ color: 'hsl(var(--primary))' }} />
                      </div>
                      <div>
                        <p className="text-sm font-semibold" style={{ color: 'hsl(var(--foreground))', fontFamily: 'var(--font-sans)' }}>{fmtMonth(ym)}</p>
                        <p className="text-xs" style={{ color: 'hsl(var(--muted-foreground))', fontFamily: 'var(--font-sans)' }}>{txns.length} transactions</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="text-right hidden sm:block">
                        <p className="text-xs" style={{ color: 'hsl(var(--muted-foreground))', fontFamily: 'var(--font-sans)' }}>
                          <span style={{ color: 'hsl(var(--status-success))' }}>+{formatCurrency(credits, currency)}</span>
                          {' / '}
                          <span style={{ color: 'hsl(var(--status-danger))' }}>-{formatCurrency(debits, currency)}</span>
                        </p>
                      </div>
                      <button
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border"
                        style={{ borderColor: 'hsl(var(--border))', color: 'hsl(var(--foreground))', fontFamily: 'var(--font-sans)' }}
                        title="Download CSV"
                        onClick={() => {
                          const rows = [
                            ['Date', 'Description', 'Category', 'Amount', 'Currency'],
                            ...txns.map((t) => [t.date, t.description, t.category, String(t.amount), accountForTxn(t.accountId)?.currency ?? 'USD']),
                          ];
                          const csv = rows.map((r) => r.map((v) => `"${v}"`).join(',')).join('\n');
                          const blob = new Blob([csv], { type: 'text/csv' });
                          const url = URL.createObjectURL(blob);
                          const a = document.createElement('a');
                          a.href = url;
                          a.download = `statement-${ym}.csv`;
                          a.click();
                          URL.revokeObjectURL(url);
                        }}
                      >
                        <Download size={12} />
                        CSV
                      </button>
                    </div>
                  </div>

                  {/* Transactions */}
                  <div className="divide-y" style={{ borderColor: 'hsl(var(--border))' }}>
                    {txns.map((t) => (
                      <div key={t.id} className="flex items-center justify-between px-5 py-3">
                        <div className="min-w-0">
                          <p className="text-sm truncate" style={{ color: 'hsl(var(--foreground))', fontFamily: 'var(--font-sans)' }}>{t.description}</p>
                          <p className="text-xs" style={{ color: 'hsl(var(--muted-foreground))', fontFamily: 'var(--font-sans)' }}>{fmtDate(t.date)} · {t.category}</p>
                        </div>
                        <p className="text-sm font-semibold ml-4 shrink-0" style={{ color: t.amount >= 0 ? 'hsl(var(--status-success))' : 'hsl(var(--status-danger))', fontFamily: 'var(--font-sans)' }}>
                          {t.amount >= 0 ? '+' : ''}{formatCurrency(t.amount, accountForTxn(t.accountId)?.currency ?? 'USD')}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </main>
      </div>
    </div>
  );
}
