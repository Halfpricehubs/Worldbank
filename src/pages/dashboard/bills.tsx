import { useState, useEffect } from 'react';
import { Helmet } from '@dr.pogodin/react-helmet';
import {
  Receipt, Plus, CheckCircle, Clock, AlertCircle, Trash2,
  Building2, Zap, Wifi, Phone, Car, ShieldCheck, Tv, X,
  ChevronDown, ChevronUp, Menu, AlertTriangle,
} from 'lucide-react';
import DashboardSidebar from '@/components/dashboard/DashboardSidebar';
import { type DashboardData, formatCurrency } from '@/lib/dashboard-types';

interface Payee {
  id: string;
  name: string;
  category: string;
  accountNumber: string;
  icon: React.ComponentType<{ size?: number; style?: React.CSSProperties }>;
}

interface ScheduledPayment {
  id: string;
  payeeId: string;
  payeeName: string;
  amount: number;
  currency: string;
  dueDate: string;
  fromAccountId: string;
  fromAccountLabel: string;
  status: 'scheduled' | 'processing' | 'paid' | 'failed';
  memo: string;
}

type Step = 'list' | 'schedule' | 'confirm' | 'success';

const PAYEE_CATALOG: Payee[] = [
  { id: 'p1', name: 'City Electric Co.', category: 'Utilities', accountNumber: '****4821', icon: Zap },
  { id: 'p2', name: 'Metro Water & Sewer', category: 'Utilities', accountNumber: '****3309', icon: Building2 },
  { id: 'p3', name: 'Broadband Plus', category: 'Internet', accountNumber: '****7714', icon: Wifi },
  { id: 'p4', name: 'National Mobile', category: 'Phone', accountNumber: '****2256', icon: Phone },
  { id: 'p5', name: 'AutoLoan Services', category: 'Loan', accountNumber: '****9901', icon: Car },
  { id: 'p6', name: 'HomeGuard Insurance', category: 'Insurance', accountNumber: '****5543', icon: ShieldCheck },
  { id: 'p7', name: 'StreamVision TV', category: 'Entertainment', accountNumber: '****8812', icon: Tv },
];

function fmt(n: number, currency = 'USD') {
  return formatCurrency(n, currency);
}

function fmtDate(iso: string) {
  return new Date(iso + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

function todayStr() {
  return new Date().toISOString().slice(0, 10);
}

const STATUS_CONFIG: Record<ScheduledPayment['status'], { label: string; color: string; bg: string; icon: React.ReactNode }> = {
  scheduled: { label: 'Scheduled', color: 'hsl(var(--primary))', bg: 'hsl(var(--primary) / 0.08)', icon: <Clock size={12} /> },
  processing: { label: 'Processing', color: 'hsl(var(--accent))', bg: 'hsl(var(--accent) / 0.12)', icon: <Clock size={12} /> },
  paid: { label: 'Paid', color: 'hsl(var(--status-success))', bg: 'hsl(var(--status-success-bg) / 0.15)', icon: <CheckCircle size={12} /> },
  failed: { label: 'Failed', color: 'hsl(var(--status-danger))', bg: 'hsl(var(--status-danger-bg) / 0.15)', icon: <AlertCircle size={12} /> },
};

export default function DashboardBillsPage() {
  const [dashData, setDashData] = useState<DashboardData | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [payments, setPayments] = useState<ScheduledPayment[]>([]);
  const [step, setStep] = useState<Step>('list');
  const [historyExpanded, setHistoryExpanded] = useState(false);

  const [selectedPayee, setSelectedPayee] = useState<Payee | null>(null);
  const [amount, setAmount] = useState('');
  const [dueDate, setDueDate] = useState(todayStr());
  const [fromAccountId, setFromAccountId] = useState('');
  const [memo, setMemo] = useState('');
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [restrictionError, setRestrictionError] = useState('');

  useEffect(() => {
    fetch('/api/dashboard')
      .then((r) => r.json() as Promise<DashboardData>)
      .then((d) => {
        setDashData(d);
        if (d.customer.accounts[0]) setFromAccountId(d.customer.accounts[0].id);
      })
      .catch(() => {});
  }, []);

  const accounts = dashData?.customer.accounts ?? [];
  const customerName = dashData ? `${dashData.customer.firstName} ${dashData.customer.lastName}` : '';
  const fromAccount = accounts.find((a) => a.id === fromAccountId);

  const upcoming = payments.filter((p) => p.status === 'scheduled' || p.status === 'processing');
  const history = payments.filter((p) => p.status === 'paid' || p.status === 'failed');

  const openSchedule = (payee: Payee) => {
    setSelectedPayee(payee);
    setAmount('');
    setDueDate(todayStr());
    setMemo('');
    setFormError('');
    setRestrictionError('');
    setStep('schedule');
  };

  const handleReview = () => {
    if (!amount || isNaN(parseFloat(amount)) || parseFloat(amount) <= 0) {
      setFormError('Please enter a valid payment amount.'); return;
    }
    if (!dueDate) { setFormError('Please select a payment date.'); return; }
    if (!fromAccountId) { setFormError('Please select a payment account.'); return; }
    setFormError('');
    setRestrictionError('');
    setStep('confirm');
  };

  const handleConfirm = async () => {
    if (!selectedPayee) return;
    setSubmitting(true);
    setRestrictionError('');

    const res = await fetch('/api/dashboard/bills', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        accountId: fromAccountId,
        payeeName: selectedPayee.name,
        amount: parseFloat(amount),
        date: dueDate,
        memo,
      }),
    });

    const json = await res.json() as { ok?: boolean; error?: string };
    setSubmitting(false);

    if (!res.ok) {
      setRestrictionError(json.error ?? 'Payment failed. Please try again.');
      return;
    }

    // Add to local paid history
    const acct = accounts.find((a) => a.id === fromAccountId);
    const newPayment: ScheduledPayment = {
      id: `sp${Date.now()}`,
      payeeId: selectedPayee.id,
      payeeName: selectedPayee.name,
      amount: parseFloat(amount),
      currency: acct?.currency ?? 'USD',
      dueDate,
      fromAccountId,
      fromAccountLabel: acct ? `${acct.type.charAt(0).toUpperCase() + acct.type.slice(1)} ···${acct.accountNumber.slice(-4)}` : 'Checking',
      status: 'paid',
      memo,
    };
    setPayments((prev) => [newPayment, ...prev]);
    setStep('success');
  };

  const cancelPayment = (id: string) => {
    setPayments((prev) => prev.filter((p) => p.id !== id));
  };

  const reset = () => {
    setStep('list');
    setSelectedPayee(null);
    setAmount('');
    setMemo('');
    setFormError('');
    setRestrictionError('');
  };

  return (
    <>
      <Helmet>
        <title>Pay Bills — Bank of World</title>
        <meta name="description" content="Schedule and manage bill payments from your Bank of World accounts." />
        <meta name="robots" content="noindex" />
      </Helmet>

      <div className="flex h-screen overflow-hidden" style={{ background: 'hsl(var(--background))' }}>
        <DashboardSidebar customerName={customerName} mobileOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

        <main className="flex-1 overflow-y-auto">
          <div className="sticky top-0 z-10 flex items-center gap-3 px-4 lg:px-6 py-4 border-b"
            style={{ background: 'hsl(var(--card))', borderColor: 'hsl(var(--border))' }}>
            <button onClick={() => setSidebarOpen(true)} className="lg:hidden p-2 rounded-lg"
              style={{ color: 'hsl(var(--muted-foreground))' }} aria-label="Open menu">
              <Menu size={20} />
            </button>
            <Receipt size={20} style={{ color: 'hsl(var(--primary))' }} />
            <div>
              <h1 className="text-lg font-bold leading-tight" style={{ color: 'hsl(var(--foreground))', fontFamily: 'var(--font-heading)' }}>
                Pay Bills
              </h1>
              <p className="text-xs" style={{ color: 'hsl(var(--muted-foreground))', fontFamily: 'var(--font-sans)' }}>
                Schedule and manage your bill payments
              </p>
            </div>
          </div>

          <div className="p-4 lg:p-6 max-w-4xl mx-auto space-y-6">

            {step === 'success' && (
              <div className="rounded-2xl border p-8 flex flex-col items-center text-center gap-4"
                style={{ background: 'hsl(var(--card))', borderColor: 'hsl(var(--border))' }}>
                <div className="w-16 h-16 rounded-full flex items-center justify-center"
                  style={{ background: 'hsl(var(--status-success-bg) / 0.15)' }}>
                  <CheckCircle size={32} style={{ color: 'hsl(var(--status-success))' }} />
                </div>
                <div>
                  <h2 className="text-xl font-bold" style={{ color: 'hsl(var(--foreground))', fontFamily: 'var(--font-heading)' }}>
                    Payment Processed
                  </h2>
                  <p className="text-sm mt-1" style={{ color: 'hsl(var(--muted-foreground))', fontFamily: 'var(--font-sans)' }}>
                    Your payment of <strong>{fmt(parseFloat(amount), fromAccount?.currency)}</strong> to <strong>{selectedPayee?.name}</strong> has been processed and recorded to your account.
                  </p>
                </div>
                <button onClick={reset}
                  className="px-6 py-2.5 rounded-xl text-sm font-semibold"
                  style={{ background: 'hsl(var(--primary))', color: 'hsl(var(--primary-foreground))', fontFamily: 'var(--font-sans)' }}>
                  Make Another Payment
                </button>
              </div>
            )}

            {step === 'confirm' && selectedPayee && (
              <div className="rounded-2xl border overflow-hidden"
                style={{ background: 'hsl(var(--card))', borderColor: 'hsl(var(--border))' }}>
                <div className="px-6 py-4 border-b flex items-center justify-between"
                  style={{ borderColor: 'hsl(var(--border))' }}>
                  <h2 className="text-base font-bold" style={{ color: 'hsl(var(--foreground))', fontFamily: 'var(--font-heading)' }}>
                    Confirm Payment
                  </h2>
                  <button onClick={reset} style={{ color: 'hsl(var(--muted-foreground))' }}><X size={18} /></button>
                </div>
                <div className="p-6 space-y-4">
                  {([
                    ['Payee', selectedPayee.name],
                    ['Account Number', selectedPayee.accountNumber],
                    ['Amount', fmt(parseFloat(amount), fromAccount?.currency)],
                    ['Payment Date', fmtDate(dueDate)],
                    ['From Account', fromAccount ? `${fromAccount.type.charAt(0).toUpperCase() + fromAccount.type.slice(1)} ···${fromAccount.accountNumber.slice(-4)}` : '—'],
                    ...(memo ? [['Memo', memo]] : []),
                  ] as [string, string][]).map(([label, value]) => (
                    <div key={label} className="flex justify-between items-center py-2 border-b last:border-0"
                      style={{ borderColor: 'hsl(var(--border))' }}>
                      <span className="text-sm" style={{ color: 'hsl(var(--muted-foreground))', fontFamily: 'var(--font-sans)' }}>{label}</span>
                      <span className="text-sm font-semibold" style={{ color: 'hsl(var(--foreground))', fontFamily: 'var(--font-sans)' }}>{value}</span>
                    </div>
                  ))}

                  {restrictionError && (
                    <div className="flex items-start gap-2 p-3 rounded-lg"
                      style={{ background: 'hsl(var(--status-danger-bg) / 0.12)', border: '1px solid hsl(var(--status-danger) / 0.3)' }}>
                      <AlertTriangle size={15} className="shrink-0 mt-0.5" style={{ color: 'hsl(var(--status-danger))' }} />
                      <p className="text-xs font-medium" style={{ color: 'hsl(var(--status-danger))', fontFamily: 'var(--font-sans)' }}>
                        {restrictionError}
                      </p>
                    </div>
                  )}

                  <p className="text-xs pt-1" style={{ color: 'hsl(var(--muted-foreground))', fontFamily: 'var(--font-sans)' }}>
                    By confirming, you authorize Bank of World to process this payment immediately. This will be deducted from your available balance.
                  </p>
                  <div className="flex gap-3 pt-2">
                    <button onClick={() => setStep('schedule')} disabled={submitting}
                      className="flex-1 py-2.5 rounded-xl text-sm font-semibold border"
                      style={{ borderColor: 'hsl(var(--border))', color: 'hsl(var(--foreground))', fontFamily: 'var(--font-sans)' }}>
                      Back
                    </button>
                    <button onClick={() => void handleConfirm()} disabled={submitting}
                      className="flex-1 py-2.5 rounded-xl text-sm font-semibold disabled:opacity-60"
                      style={{ background: 'hsl(var(--primary))', color: 'hsl(var(--primary-foreground))', fontFamily: 'var(--font-sans)' }}>
                      {submitting ? 'Processing…' : 'Confirm Payment'}
                    </button>
                  </div>
                </div>
              </div>
            )}

            {step === 'schedule' && selectedPayee && (
              <div className="rounded-2xl border overflow-hidden"
                style={{ background: 'hsl(var(--card))', borderColor: 'hsl(var(--border))' }}>
                <div className="px-6 py-4 border-b flex items-center justify-between"
                  style={{ borderColor: 'hsl(var(--border))' }}>
                  <div>
                    <h2 className="text-base font-bold" style={{ color: 'hsl(var(--foreground))', fontFamily: 'var(--font-heading)' }}>
                      Pay Bill
                    </h2>
                    <p className="text-xs mt-0.5" style={{ color: 'hsl(var(--muted-foreground))', fontFamily: 'var(--font-sans)' }}>
                      {selectedPayee.name} · {selectedPayee.accountNumber}
                    </p>
                  </div>
                  <button onClick={reset} style={{ color: 'hsl(var(--muted-foreground))' }}><X size={18} /></button>
                </div>
                <div className="p-6 space-y-4">
                  <div>
                    <label className="block text-xs font-semibold mb-1.5" style={{ color: 'hsl(var(--muted-foreground))', fontFamily: 'var(--font-sans)' }}>
                      Payment Amount ({fromAccount?.currency ?? 'USD'})
                    </label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm font-semibold"
                        style={{ color: 'hsl(var(--muted-foreground))' }}>
                        {fromAccount?.currency === 'EUR' ? '€' : '$'}
                      </span>
                      <input type="number" min="0.01" step="0.01" value={amount}
                        onChange={(e) => setAmount(e.target.value)}
                        placeholder="0.00"
                        className="w-full text-sm pl-7 pr-3 py-2.5 rounded-lg border outline-none"
                        style={{ background: 'hsl(var(--background))', borderColor: 'hsl(var(--border))', color: 'hsl(var(--foreground))', fontFamily: 'var(--font-sans)' }} />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1.5" style={{ color: 'hsl(var(--muted-foreground))', fontFamily: 'var(--font-sans)' }}>
                      Payment Date
                    </label>
                    <input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)}
                      className="w-full text-sm px-3 py-2.5 rounded-lg border outline-none"
                      style={{ background: 'hsl(var(--background))', borderColor: 'hsl(var(--border))', color: 'hsl(var(--foreground))', fontFamily: 'var(--font-sans)' }} />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1.5" style={{ color: 'hsl(var(--muted-foreground))', fontFamily: 'var(--font-sans)' }}>
                      From Account
                    </label>
                    <select value={fromAccountId} onChange={(e) => setFromAccountId(e.target.value)}
                      className="w-full text-sm px-3 py-2.5 rounded-lg border outline-none"
                      style={{ background: 'hsl(var(--background))', borderColor: 'hsl(var(--border))', color: 'hsl(var(--foreground))', fontFamily: 'var(--font-sans)' }}>
                      {accounts.map((a) => (
                        <option key={a.id} value={a.id}>
                          {a.type.charAt(0).toUpperCase() + a.type.slice(1)} ···{a.accountNumber.slice(-4)} — {fmt(a.availableBalance, a.currency)} available
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1.5" style={{ color: 'hsl(var(--muted-foreground))', fontFamily: 'var(--font-sans)' }}>
                      Memo (optional)
                    </label>
                    <input type="text" value={memo} onChange={(e) => setMemo(e.target.value)}
                      placeholder="e.g. November bill"
                      className="w-full text-sm px-3 py-2.5 rounded-lg border outline-none"
                      style={{ background: 'hsl(var(--background))', borderColor: 'hsl(var(--border))', color: 'hsl(var(--foreground))', fontFamily: 'var(--font-sans)' }} />
                  </div>
                  {formError && (
                    <p className="text-xs font-medium" style={{ color: 'hsl(var(--status-danger))', fontFamily: 'var(--font-sans)' }}>{formError}</p>
                  )}
                  <div className="flex gap-3 pt-1">
                    <button onClick={reset}
                      className="flex-1 py-2.5 rounded-xl text-sm font-semibold border"
                      style={{ borderColor: 'hsl(var(--border))', color: 'hsl(var(--foreground))', fontFamily: 'var(--font-sans)' }}>
                      Cancel
                    </button>
                    <button onClick={handleReview}
                      className="flex-1 py-2.5 rounded-xl text-sm font-semibold"
                      style={{ background: 'hsl(var(--primary))', color: 'hsl(var(--primary-foreground))', fontFamily: 'var(--font-sans)' }}>
                      Review Payment
                    </button>
                  </div>
                </div>
              </div>
            )}

            {(step === 'list' || step === 'success') && (
              <>
                {upcoming.length > 0 && (
                  <section>
                    <h2 className="text-sm font-bold mb-3" style={{ color: 'hsl(var(--foreground))', fontFamily: 'var(--font-heading)' }}>
                      Upcoming Payments
                    </h2>
                    <div className="rounded-2xl border overflow-hidden"
                      style={{ background: 'hsl(var(--card))', borderColor: 'hsl(var(--border))' }}>
                      <ul className="divide-y" style={{ borderColor: 'hsl(var(--border))' }}>
                        {upcoming.map((p) => {
                          const cfg = STATUS_CONFIG[p.status];
                          return (
                            <li key={p.id} className="flex items-center gap-4 px-5 py-4">
                              <div className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0"
                                style={{ background: 'hsl(var(--primary) / 0.07)' }}>
                                <Receipt size={16} style={{ color: 'hsl(var(--primary))' }} />
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className="text-sm font-semibold truncate" style={{ color: 'hsl(var(--foreground))', fontFamily: 'var(--font-sans)' }}>
                                  {p.payeeName}
                                </p>
                                <p className="text-xs mt-0.5" style={{ color: 'hsl(var(--muted-foreground))', fontFamily: 'var(--font-sans)' }}>
                                  {fmtDate(p.dueDate)} · {p.fromAccountLabel}{p.memo ? ` · ${p.memo}` : ''}
                                </p>
                              </div>
                              <div className="flex items-center gap-3 shrink-0">
                                <span className="text-sm font-bold" style={{ color: 'hsl(var(--foreground))', fontFamily: 'var(--font-sans)' }}>
                                  {fmt(p.amount, p.currency)}
                                </span>
                                <span className="flex items-center gap-1 text-xs font-semibold px-2 py-1 rounded-full"
                                  style={{ background: cfg.bg, color: cfg.color, fontFamily: 'var(--font-sans)' }}>
                                  {cfg.icon}{cfg.label}
                                </span>
                                {p.status === 'scheduled' && (
                                  <button onClick={() => cancelPayment(p.id)}
                                    className="p-1.5 rounded-lg transition-opacity hover:opacity-70"
                                    style={{ color: 'hsl(var(--status-danger))' }} aria-label="Cancel payment">
                                    <Trash2 size={14} />
                                  </button>
                                )}
                              </div>
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  </section>
                )}

                <section>
                  <h2 className="text-sm font-bold mb-3" style={{ color: 'hsl(var(--foreground))', fontFamily: 'var(--font-heading)' }}>
                    Pay a Bill
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {PAYEE_CATALOG.map((payee) => {
                      const Icon = payee.icon;
                      return (
                        <button key={payee.id} onClick={() => openSchedule(payee)}
                          className="flex items-center gap-4 p-4 rounded-2xl border text-left transition-colors hover:border-primary/40 group"
                          style={{ background: 'hsl(var(--card))', borderColor: 'hsl(var(--border))' }}>
                          <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-colors group-hover:bg-primary/10"
                            style={{ background: 'hsl(var(--primary) / 0.07)' }}>
                            <Icon size={18} style={{ color: 'hsl(var(--primary))' }} />
                          </div>
                          <div className="min-w-0">
                            <p className="text-sm font-semibold truncate" style={{ color: 'hsl(var(--foreground))', fontFamily: 'var(--font-sans)' }}>
                              {payee.name}
                            </p>
                            <p className="text-xs mt-0.5" style={{ color: 'hsl(var(--muted-foreground))', fontFamily: 'var(--font-sans)' }}>
                              {payee.category} · {payee.accountNumber}
                            </p>
                          </div>
                          <Plus size={16} className="ml-auto shrink-0 opacity-0 group-hover:opacity-100 transition-opacity"
                            style={{ color: 'hsl(var(--primary))' }} />
                        </button>
                      );
                    })}
                  </div>
                </section>

                {history.length > 0 && (
                  <section>
                    <button onClick={() => setHistoryExpanded((prev) => !prev)}
                      className="flex items-center gap-2 text-sm font-bold mb-3 w-full text-left"
                      style={{ color: 'hsl(var(--foreground))', fontFamily: 'var(--font-heading)' }}>
                      {historyExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                      Payment History ({history.length})
                    </button>
                    {historyExpanded && (
                      <div className="rounded-2xl border overflow-hidden"
                        style={{ background: 'hsl(var(--card))', borderColor: 'hsl(var(--border))' }}>
                        <ul className="divide-y" style={{ borderColor: 'hsl(var(--border))' }}>
                          {history.map((p) => {
                            const cfg = STATUS_CONFIG[p.status];
                            return (
                              <li key={p.id} className="flex items-center gap-4 px-5 py-4">
                                <div className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0"
                                  style={{ background: 'hsl(var(--muted))' }}>
                                  <Receipt size={16} style={{ color: 'hsl(var(--muted-foreground))' }} />
                                </div>
                                <div className="flex-1 min-w-0">
                                  <p className="text-sm font-semibold truncate" style={{ color: 'hsl(var(--foreground))', fontFamily: 'var(--font-sans)' }}>
                                    {p.payeeName}
                                  </p>
                                  <p className="text-xs mt-0.5" style={{ color: 'hsl(var(--muted-foreground))', fontFamily: 'var(--font-sans)' }}>
                                    {fmtDate(p.dueDate)}{p.memo ? ` · ${p.memo}` : ''}
                                  </p>
                                </div>
                                <div className="flex items-center gap-3 shrink-0">
                                  <span className="text-sm font-bold" style={{ color: 'hsl(var(--foreground))', fontFamily: 'var(--font-sans)' }}>
                                    {fmt(p.amount, p.currency)}
                                  </span>
                                  <span className="flex items-center gap-1 text-xs font-semibold px-2 py-1 rounded-full"
                                    style={{ background: cfg.bg, color: cfg.color, fontFamily: 'var(--font-sans)' }}>
                                    {cfg.icon}{cfg.label}
                                  </span>
                                </div>
                              </li>
                            );
                          })}
                        </ul>
                      </div>
                    )}
                  </section>
                )}
              </>
            )}
          </div>
        </main>
      </div>
    </>
  );
}
