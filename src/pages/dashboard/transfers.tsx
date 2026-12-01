import { useState, useEffect } from 'react';
import { Helmet } from '@dr.pogodin/react-helmet';
import { ArrowLeftRight, CheckCircle, TrendingDown, Globe } from 'lucide-react';
import DashboardSidebar from '@/components/dashboard/DashboardSidebar';
import { type DashboardData, formatCurrency } from '@/lib/dashboard-types';
import { dashboard_transfers } from 'virtual:content';

type Step = 'form' | 'confirm' | 'success';
type TransferMode = 'internal' | 'external';

export default function DashboardTransfersPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [requests, setRequests] = useState<Array<{id:string;type:string;amount:string;currency:string;status:string;adminMessage:string|null;createdAt:string|null}>>([]);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [mode, setMode] = useState<TransferMode>('internal');

  // Internal transfer state
  const [step, setStep] = useState<Step>('form');
  const [fromId, setFromId] = useState('');
  const [toId, setToId] = useState('');
  const [amount, setAmount] = useState('');
  const [memo, setMemo] = useState('');
  const [error, setError] = useState('');

  // External transfer state
  const [extStep, setExtStep] = useState<Step>('form');
  const [extFromId, setExtFromId] = useState('');
  const [extAmount, setExtAmount] = useState('');
  const [extRecipientName, setExtRecipientName] = useState('');
  const [extBankName, setExtBankName] = useState('');
  const [extAccountNumber, setExtAccountNumber] = useState('');
  const [extRoutingOrIban, setExtRoutingOrIban] = useState('');
  const [extMemo, setExtMemo] = useState('');
  const [extError, setExtError] = useState('');
  const [extTxnId, setExtTxnId] = useState('');

  useEffect(() => {
    fetch('/api/dashboard')
      .then((r) => r.json() as Promise<DashboardData>)
      .then((d) => {
        setData(d);
        const accts = d.customer.accounts;
        if (accts[0]) { setFromId(accts[0].id); setExtFromId(accts[0].id); }
        if (accts[1]) setToId(accts[1].id);
      })
      .catch(() => {});
  }, []);

  useEffect(() => { fetch('/api/transfer/requests').then(r => r.json()).then(d => { if (d.ok) setRequests(d.requests); }).catch(() => {}); }, [step, extStep]);

  const customer = data?.customer;
  const accounts = customer?.accounts ?? [];
  const fromAccount = accounts.find((a) => a.id === fromId);
  const toAccount = accounts.find((a) => a.id === toId);
  const parsedAmount = parseFloat(amount);
  const extFromAccount = accounts.find((a) => a.id === extFromId);
  const extParsedAmount = parseFloat(extAmount);
  const extCurrency = extFromAccount?.currency ?? 'USD';

  const handleSwap = () => { setFromId(toId); setToId(fromId); };

  const handleReview = () => {
    setError('');
    if (!fromId || !toId) { setError('Please select both accounts.'); return; }
    if (fromId === toId) { setError('From and To accounts must be different.'); return; }
    if (!parsedAmount || parsedAmount <= 0) { setError('Please enter a valid amount.'); return; }
    if (fromAccount && parsedAmount > fromAccount.availableBalance) { setError('Insufficient funds in the selected account.'); return; }
    setStep('confirm');
  };

  const handleConfirm = async () => {
    setError('');
    try {
      const res = await fetch('/api/transfer', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fromAccountId: fromId, toAccountId: toId, amount: parsedAmount, memo }),
      });
      const json = await res.json() as { ok?: boolean; error?: string; newFromBalance?: number; newToBalance?: number };
      if (!res.ok || !json.ok) { setError(json.error ?? 'Transfer failed. Please try again.'); setStep('form'); return; }
      if (data && json.newFromBalance !== undefined && json.newToBalance !== undefined) {
        setData({
          ...data,
          customer: {
            ...data.customer,
            accounts: data.customer.accounts.map((a) => {
              if (a.id === fromId) return { ...a, balance: json.newFromBalance!, availableBalance: json.newFromBalance! };
              if (a.id === toId) return { ...a, balance: json.newToBalance!, availableBalance: json.newToBalance! };
              return a;
            }),
          },
        });
      }
      setStep('success');
    } catch { setError('Network error. Please try again.'); setStep('form'); }
  };

  const handleReset = () => { setStep('form'); setAmount(''); setMemo(''); setError(''); };

  const handleExtReview = () => {
    setExtError('');
    if (!extFromId) { setExtError('Please select a source account.'); return; }
    if (!extParsedAmount || extParsedAmount <= 0) { setExtError('Please enter a valid amount.'); return; }
    if (extFromAccount && extParsedAmount > extFromAccount.balance) { setExtError('Insufficient funds.'); return; }
    if (!extRecipientName.trim()) { setExtError('Recipient name is required.'); return; }
    if (!extBankName.trim()) { setExtError('Bank name is required.'); return; }
    if (!extAccountNumber.trim()) { setExtError('Account number is required.'); return; }
    if (!extRoutingOrIban.trim()) { setExtError(extCurrency === 'EUR' ? 'IBAN is required.' : 'Routing number is required.'); return; }
    setExtStep('confirm');
  };

  const handleExtConfirm = async () => {
    setExtError('');
    try {
      const res = await fetch('/api/transfer/external', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fromAccountId: extFromId, amount: extParsedAmount,
          recipientName: extRecipientName, bankName: extBankName,
          accountNumber: extAccountNumber, routingOrIban: extRoutingOrIban,
          memo: extMemo,
        }),
      });
      const json = await res.json() as { ok?: boolean; error?: string; code?: string; txnId?: string; newBalance?: number };
      if (!res.ok || !json.ok) {
        setExtError(json.code === 'EXTERNAL_TRANSFER_PROVIDER_NOT_CONFIGURED'
          ? 'This transfer could not be submitted. No funds were taken.'
          : (json.error ?? 'Transfer failed.'));
        setExtStep('form');
        return;
      }
      setExtTxnId(json.txnId ?? '');
      if (data && json.newBalance !== undefined) {
        setData({
          ...data,
          customer: {
            ...data.customer,
            accounts: data.customer.accounts.map((a) =>
              a.id === extFromId ? { ...a, balance: json.newBalance!, availableBalance: json.newBalance! } : a
            ),
          },
        });
      }
      setExtStep('success');
    } catch { setExtError('Network error. Please try again.'); setExtStep('form'); }
  };

  const handleExtReset = () => {
    setExtStep('form'); setExtAmount(''); setExtRecipientName(''); setExtBankName('');
    setExtAccountNumber(''); setExtRoutingOrIban(''); setExtMemo(''); setExtError(''); setExtTxnId('');
  };

  return (
    <div className="flex h-screen overflow-hidden" style={{ background: 'hsl(var(--muted))' }}>
      <Helmet>
        <title>Transfer Money — Bank of World</title>
        <meta name="description" content="Transfer funds between your Bank of World accounts or send money to external banks worldwide." />
        <meta name="robots" content="noindex" />
      </Helmet>

      <DashboardSidebar
        customerName={customer ? `${customer.firstName} ${customer.lastName}` : ''}
        mobileOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <header className="flex items-center gap-4 px-6 py-4 border-b shrink-0" style={{ background: 'hsl(var(--card))', borderColor: 'hsl(var(--border))' }}>
          <button onClick={() => setSidebarOpen(true)} className="lg:hidden p-1" aria-label="Open menu">
            <span className="block w-5 h-0.5 mb-1" style={{ background: 'hsl(var(--foreground))' }} />
            <span className="block w-5 h-0.5 mb-1" style={{ background: 'hsl(var(--foreground))' }} />
            <span className="block w-5 h-0.5" style={{ background: 'hsl(var(--foreground))' }} />
          </button>
          <div>
            <h1 className="text-lg font-bold" style={{ color: 'hsl(var(--foreground))', fontFamily: 'var(--font-heading)' }}>
              {dashboard_transfers.heading}
            </h1>
            <p className="text-xs" style={{ color: 'hsl(var(--muted-foreground))', fontFamily: 'var(--font-sans)' }}>
              {dashboard_transfers.subheading}
            </p>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-6">
          <div className="max-w-lg space-y-5">

            {/* Mode tabs */}
            <div className="flex gap-1 p-1 rounded-xl" style={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))' }}>
              <button
                onClick={() => setMode('internal')}
                className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-semibold transition-colors"
                style={{
                  background: mode === 'internal' ? 'hsl(var(--primary))' : 'transparent',
                  color: mode === 'internal' ? 'hsl(var(--primary-foreground))' : 'hsl(var(--muted-foreground))',
                  fontFamily: 'var(--font-sans)',
                }}
              >
                <ArrowLeftRight size={15} />
                Between My Accounts
              </button>
              <button
                type="button"
                onClick={() => { setMode('external'); setExtStep('form'); setExtError(''); }}
                className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-semibold transition-colors"
                style={{ background: mode === 'external' ? 'hsl(var(--primary))' : 'transparent', color: mode === 'external' ? 'hsl(var(--primary-foreground))' : 'hsl(var(--muted-foreground))', fontFamily: 'var(--font-sans)' }}
              >
                <Globe size={15} />
                External Bank
              </button>
            </div>

            {/* ── INTERNAL TRANSFER ── */}
            {mode === 'internal' && (
              <>
                {step === 'success' && (
                  <div className="rounded-xl border p-8 text-center" style={{ background: 'hsl(var(--card))', borderColor: 'hsl(var(--border))' }}>
                    <div className="w-14 h-14 rounded-full flex items-center justify-center mx-auto mb-4" style={{ background: 'hsl(var(--status-success-bg) / 0.15)' }}>
                      <CheckCircle size={28} style={{ color: 'hsl(var(--status-success))' }} />
                    </div>
                    <p className="text-lg font-bold mb-1" style={{ color: 'hsl(var(--foreground))', fontFamily: 'var(--font-heading)' }}>Request Submitted</p>
                    <p className="text-sm mb-2" style={{ color: 'hsl(var(--muted-foreground))', fontFamily: 'var(--font-sans)' }}>Your transfer request has been sent to the admin team for review. No funds have been deducted.</p>
                    <p className="text-2xl font-bold mb-6" style={{ color: 'hsl(var(--primary))', fontFamily: 'var(--font-heading)' }}>
                      {formatCurrency(parsedAmount, fromAccount?.currency)}
                    </p>
                    <button onClick={handleReset} className="px-6 py-2.5 rounded-lg text-sm font-semibold" style={{ background: 'hsl(var(--primary))', color: 'hsl(var(--primary-foreground))', fontFamily: 'var(--font-sans)' }}>
                      {dashboard_transfers.newTransferLabel}
                    </button>
                  </div>
                )}

                {step === 'confirm' && (
                  <div className="rounded-xl border overflow-hidden" style={{ background: 'hsl(var(--card))', borderColor: 'hsl(var(--border))' }}>
                    <div className="px-6 py-4 border-b" style={{ borderColor: 'hsl(var(--border))' }}>
                      <p className="text-sm font-semibold" style={{ color: 'hsl(var(--foreground))', fontFamily: 'var(--font-sans)' }}>{dashboard_transfers.confirmHeading}</p>
                    </div>
                    <div className="p-6 space-y-4">
                      {[
                        { label: dashboard_transfers.fromLabel, value: `${fromAccount?.label} (${fromAccount?.accountNumber})` },
                        { label: dashboard_transfers.toLabel, value: `${toAccount?.label} (${toAccount?.accountNumber})` },
                        { label: 'Amount', value: formatCurrency(parsedAmount, fromAccount?.currency) },
                        ...(memo ? [{ label: 'Memo', value: memo }] : []),
                      ].map(({ label, value }) => (
                        <div key={label} className="flex justify-between">
                          <p className="text-sm" style={{ color: 'hsl(var(--muted-foreground))', fontFamily: 'var(--font-sans)' }}>{label}</p>
                          <p className="text-sm font-semibold" style={{ color: 'hsl(var(--foreground))', fontFamily: 'var(--font-sans)' }}>{value}</p>
                        </div>
                      ))}
                      <div className="flex gap-3 pt-2">
                        <button onClick={() => setStep('form')} className="flex-1 py-2.5 rounded-lg text-sm font-semibold border" style={{ borderColor: 'hsl(var(--border))', color: 'hsl(var(--foreground))', fontFamily: 'var(--font-sans)' }}>
                          {dashboard_transfers.cancelLabel}
                        </button>
                        <button onClick={() => { void handleConfirm(); }} className="flex-1 py-2.5 rounded-lg text-sm font-semibold" style={{ background: 'hsl(var(--primary))', color: 'hsl(var(--primary-foreground))', fontFamily: 'var(--font-sans)' }}>
                          {dashboard_transfers.confirmLabel}
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {step === 'form' && (
                  <div className="rounded-xl border overflow-hidden" style={{ background: 'hsl(var(--card))', borderColor: 'hsl(var(--border))' }}>
                    <div className="p-6 space-y-5">
                      <div>
                        <label className="block text-xs font-semibold mb-1.5" style={{ color: 'hsl(var(--foreground))', fontFamily: 'var(--font-sans)' }}>{dashboard_transfers.fromLabel}</label>
                        <select value={fromId} onChange={(e) => setFromId(e.target.value)} className="w-full px-3 py-2.5 text-sm rounded-lg border outline-none" style={{ background: 'hsl(var(--background))', borderColor: 'hsl(var(--border))', color: 'hsl(var(--foreground))', fontFamily: 'var(--font-sans)' }}>
                          {accounts.map((a) => (
                            <option key={a.id} value={a.id}>{a.label} ({a.accountNumber}) — {formatCurrency(a.balance, a.currency)}</option>
                          ))}
                        </select>
                      </div>
                      <div className="flex justify-center">
                        <button onClick={handleSwap} className="w-9 h-9 rounded-full flex items-center justify-center border transition-colors" style={{ borderColor: 'hsl(var(--border))', background: 'hsl(var(--background))' }} aria-label="Swap accounts">
                          <ArrowLeftRight size={15} style={{ color: 'hsl(var(--muted-foreground))' }} />
                        </button>
                      </div>
                      <div>
                        <label className="block text-xs font-semibold mb-1.5" style={{ color: 'hsl(var(--foreground))', fontFamily: 'var(--font-sans)' }}>{dashboard_transfers.toLabel}</label>
                        <select value={toId} onChange={(e) => setToId(e.target.value)} className="w-full px-3 py-2.5 text-sm rounded-lg border outline-none" style={{ background: 'hsl(var(--background))', borderColor: 'hsl(var(--border))', color: 'hsl(var(--foreground))', fontFamily: 'var(--font-sans)' }}>
                          {accounts.map((a) => (
                            <option key={a.id} value={a.id}>{a.label} ({a.accountNumber}) — {formatCurrency(a.balance, a.currency)}</option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-semibold mb-1.5" style={{ color: 'hsl(var(--foreground))', fontFamily: 'var(--font-sans)' }}>{dashboard_transfers.amountLabel}</label>
                        <div className="relative">
                          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm font-semibold" style={{ color: 'hsl(var(--muted-foreground))', fontFamily: 'var(--font-sans)' }}>
                            {fromAccount?.currency === 'EUR' ? '€' : '$'}
                          </span>
                          <input type="number" min="0.01" step="0.01" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="0.00" className="w-full pl-7 pr-4 py-2.5 text-sm rounded-lg border outline-none" style={{ background: 'hsl(var(--background))', borderColor: 'hsl(var(--border))', color: 'hsl(var(--foreground))', fontFamily: 'var(--font-sans)' }} />
                        </div>
                        {fromAccount && (
                          <p className="text-xs mt-1" style={{ color: 'hsl(var(--muted-foreground))', fontFamily: 'var(--font-sans)' }}>
                            Available: {formatCurrency(fromAccount.availableBalance, fromAccount.currency)}
                          </p>
                        )}
                      </div>
                      <div>
                        <label className="block text-xs font-semibold mb-1.5" style={{ color: 'hsl(var(--foreground))', fontFamily: 'var(--font-sans)' }}>
                          {dashboard_transfers.memoLabel} <span style={{ color: 'hsl(var(--muted-foreground))' }}>(optional)</span>
                        </label>
                        <input type="text" value={memo} onChange={(e) => setMemo(e.target.value)} placeholder={dashboard_transfers.memoPlaceholder} className="w-full px-3 py-2.5 text-sm rounded-lg border outline-none" style={{ background: 'hsl(var(--background))', borderColor: 'hsl(var(--border))', color: 'hsl(var(--foreground))', fontFamily: 'var(--font-sans)' }} />
                      </div>
                      {error && <p className="text-xs text-destructive" style={{ fontFamily: 'var(--font-sans)' }}>{error}</p>}
                      <button onClick={handleReview} className="w-full py-3 rounded-lg text-sm font-semibold" style={{ background: 'hsl(var(--primary))', color: 'hsl(var(--primary-foreground))', fontFamily: 'var(--font-sans)' }}>
                        {dashboard_transfers.confirmLabel}
                      </button>
                    </div>
                  </div>
                )}
              </>
            )}

            {/* ── EXTERNAL TRANSFER ── */}
            {mode === 'external' && (
              <>
                {extStep === 'success' && (
                  <div className="rounded-xl border p-8 text-center" style={{ background: 'hsl(var(--card))', borderColor: 'hsl(var(--border))' }}>
                    <div className="w-14 h-14 rounded-full flex items-center justify-center mx-auto mb-4" style={{ background: 'hsl(var(--status-success-bg) / 0.15)' }}>
                      <CheckCircle size={28} style={{ color: 'hsl(var(--status-success))' }} />
                    </div>
                    <p className="text-lg font-bold mb-1" style={{ color: 'hsl(var(--foreground))', fontFamily: 'var(--font-heading)' }}>Transfer Submitted</p>
                    <p className="text-sm mb-1" style={{ color: 'hsl(var(--muted-foreground))', fontFamily: 'var(--font-sans)' }}>
                      Your external transfer request to <strong>{extRecipientName}</strong> is awaiting administrator review. No funds have been deducted.
                    </p>
                    <p className="text-2xl font-bold mb-2" style={{ color: 'hsl(var(--primary))', fontFamily: 'var(--font-heading)' }}>
                      {formatCurrency(extParsedAmount, extCurrency)}
                    </p>
                    {extTxnId && (
                      <p className="text-xs mb-6 font-mono" style={{ color: 'hsl(var(--muted-foreground))', fontFamily: 'var(--font-sans)' }}>Ref: {extTxnId}</p>
                    )}
                    <button onClick={handleExtReset} className="px-6 py-2.5 rounded-lg text-sm font-semibold" style={{ background: 'hsl(var(--primary))', color: 'hsl(var(--primary-foreground))', fontFamily: 'var(--font-sans)' }}>
                      New Transfer
                    </button>
                  </div>
                )}

                {extStep === 'confirm' && (
                  <div className="rounded-xl border overflow-hidden" style={{ background: 'hsl(var(--card))', borderColor: 'hsl(var(--border))' }}>
                    <div className="px-6 py-4 border-b" style={{ borderColor: 'hsl(var(--border))' }}>
                      <p className="text-sm font-semibold" style={{ color: 'hsl(var(--foreground))', fontFamily: 'var(--font-sans)' }}>Confirm External Transfer</p>
                    </div>
                    <div className="p-6 space-y-3">
                      {[
                        { label: 'From', value: `${extFromAccount?.label} (${extFromAccount?.accountNumber})` },
                        { label: 'Recipient', value: extRecipientName },
                        { label: 'Bank', value: extBankName },
                        { label: 'Account No.', value: extAccountNumber },
                        { label: extCurrency === 'EUR' ? 'IBAN' : 'Routing No.', value: extRoutingOrIban },
                        { label: 'Amount', value: formatCurrency(extParsedAmount, extCurrency) },
                        ...(extMemo ? [{ label: 'Memo', value: extMemo }] : []),
                      ].map(({ label, value }) => (
                        <div key={label} className="flex justify-between gap-4">
                          <p className="text-sm shrink-0" style={{ color: 'hsl(var(--muted-foreground))', fontFamily: 'var(--font-sans)' }}>{label}</p>
                          <p className="text-sm font-semibold text-right" style={{ color: 'hsl(var(--foreground))', fontFamily: 'var(--font-sans)' }}>{value}</p>
                        </div>
                      ))}
                      <div className="rounded-lg p-3 mt-2" style={{ background: 'hsl(var(--accent) / 0.08)' }}>
                        <p className="text-xs font-semibold mb-0.5" style={{ color: 'hsl(var(--foreground))', fontFamily: 'var(--font-sans)' }}>Processing Time</p>
                        <p className="text-xs" style={{ color: 'hsl(var(--muted-foreground))', fontFamily: 'var(--font-sans)' }}>
                          Domestic wire transfers arrive within <strong>1–2 business days</strong>. International transfers typically take <strong>2–5 business days</strong> depending on the destination country and receiving bank. Transfers submitted after 3:00 PM EST or on weekends/holidays are processed the next business day.
                        </p>
                      </div>
                      {extError && <p className="text-xs text-destructive" style={{ fontFamily: 'var(--font-sans)' }}>{extError}</p>}
                      <div className="flex gap-3 pt-1">
                        <button onClick={() => setExtStep('form')} className="flex-1 py-2.5 rounded-lg text-sm font-semibold border" style={{ borderColor: 'hsl(var(--border))', color: 'hsl(var(--foreground))', fontFamily: 'var(--font-sans)' }}>Edit</button>
                        <button onClick={() => { void handleExtConfirm(); }} className="flex-1 py-2.5 rounded-lg text-sm font-semibold" style={{ background: 'hsl(var(--primary))', color: 'hsl(var(--primary-foreground))', fontFamily: 'var(--font-sans)' }}>Send Transfer</button>
                      </div>
                    </div>
                  </div>
                )}

                {extStep === 'form' && (
                  <div className="rounded-xl border overflow-hidden" style={{ background: 'hsl(var(--card))', borderColor: 'hsl(var(--border))' }}>
                    <div className="p-6 space-y-4">
                      {/* Source account */}
                      <div>
                        <label className="block text-xs font-semibold mb-1.5" style={{ color: 'hsl(var(--foreground))', fontFamily: 'var(--font-sans)' }}>From Account</label>
                        <select value={extFromId} onChange={(e) => setExtFromId(e.target.value)} className="w-full px-3 py-2.5 text-sm rounded-lg border outline-none" style={{ background: 'hsl(var(--background))', borderColor: 'hsl(var(--border))', color: 'hsl(var(--foreground))', fontFamily: 'var(--font-sans)' }}>
                          {accounts.map((a) => (
                            <option key={a.id} value={a.id}>{a.label} ({a.accountNumber}) — {formatCurrency(a.balance, a.currency)}</option>
                          ))}
                        </select>
                      </div>

                      {/* Recipient details */}
                      <div className="border-t pt-4" style={{ borderColor: 'hsl(var(--border))' }}>
                        <p className="text-xs font-semibold mb-3 flex items-center gap-1.5" style={{ color: 'hsl(var(--muted-foreground))', fontFamily: 'var(--font-sans)' }}>
                          <TrendingDown size={13} /> Recipient Details
                        </p>
                        <div className="space-y-3">
                          <div>
                            <label className="block text-xs font-semibold mb-1" style={{ color: 'hsl(var(--foreground))', fontFamily: 'var(--font-sans)' }}>Recipient Full Name</label>
                            <input type="text" value={extRecipientName} onChange={(e) => setExtRecipientName(e.target.value)} placeholder="e.g. Jane Smith" className="w-full px-3 py-2.5 text-sm rounded-lg border outline-none" style={{ background: 'hsl(var(--background))', borderColor: 'hsl(var(--border))', color: 'hsl(var(--foreground))', fontFamily: 'var(--font-sans)' }} />
                          </div>
                          <div>
                            <label className="block text-xs font-semibold mb-1" style={{ color: 'hsl(var(--foreground))', fontFamily: 'var(--font-sans)' }}>Bank Name</label>
                            <input type="text" value={extBankName} onChange={(e) => setExtBankName(e.target.value)} placeholder="e.g. Chase Bank" className="w-full px-3 py-2.5 text-sm rounded-lg border outline-none" style={{ background: 'hsl(var(--background))', borderColor: 'hsl(var(--border))', color: 'hsl(var(--foreground))', fontFamily: 'var(--font-sans)' }} />
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div>
                              <label className="block text-xs font-semibold mb-1" style={{ color: 'hsl(var(--foreground))', fontFamily: 'var(--font-sans)' }}>Account Number</label>
                              <input type="text" value={extAccountNumber} onChange={(e) => setExtAccountNumber(e.target.value)} placeholder="Account number" className="w-full px-3 py-2.5 text-sm rounded-lg border outline-none" style={{ background: 'hsl(var(--background))', borderColor: 'hsl(var(--border))', color: 'hsl(var(--foreground))', fontFamily: 'var(--font-sans)' }} />
                            </div>
                            <div>
                              <label className="block text-xs font-semibold mb-1" style={{ color: 'hsl(var(--foreground))', fontFamily: 'var(--font-sans)' }}>
                                {extCurrency === 'EUR' ? 'IBAN' : 'Routing Number'}
                              </label>
                              <input type="text" value={extRoutingOrIban} onChange={(e) => setExtRoutingOrIban(e.target.value)} placeholder={extCurrency === 'EUR' ? 'e.g. DE89 3704...' : 'e.g. 021000021'} className="w-full px-3 py-2.5 text-sm rounded-lg border outline-none" style={{ background: 'hsl(var(--background))', borderColor: 'hsl(var(--border))', color: 'hsl(var(--foreground))', fontFamily: 'var(--font-sans)' }} />
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Amount + memo */}
                      <div className="border-t pt-4 space-y-3" style={{ borderColor: 'hsl(var(--border))' }}>
                        <div>
                          <label className="block text-xs font-semibold mb-1.5" style={{ color: 'hsl(var(--foreground))', fontFamily: 'var(--font-sans)' }}>Amount</label>
                          <div className="relative">
                            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm font-semibold" style={{ color: 'hsl(var(--muted-foreground))', fontFamily: 'var(--font-sans)' }}>
                              {extCurrency === 'EUR' ? '€' : '$'}
                            </span>
                            <input type="number" min="0.01" step="0.01" value={extAmount} onChange={(e) => setExtAmount(e.target.value)} placeholder="0.00" className="w-full pl-7 pr-4 py-2.5 text-sm rounded-lg border outline-none" style={{ background: 'hsl(var(--background))', borderColor: 'hsl(var(--border))', color: 'hsl(var(--foreground))', fontFamily: 'var(--font-sans)' }} />
                          </div>
                          {extFromAccount && (
                            <p className="text-xs mt-1" style={{ color: 'hsl(var(--muted-foreground))', fontFamily: 'var(--font-sans)' }}>
                              Available: {formatCurrency(extFromAccount.balance, extFromAccount.currency)}
                            </p>
                          )}
                        </div>
                        <div>
                          <label className="block text-xs font-semibold mb-1" style={{ color: 'hsl(var(--foreground))', fontFamily: 'var(--font-sans)' }}>
                            Memo <span style={{ color: 'hsl(var(--muted-foreground))' }}>(optional)</span>
                          </label>
                          <input type="text" value={extMemo} onChange={(e) => setExtMemo(e.target.value)} placeholder="Purpose of transfer" className="w-full px-3 py-2.5 text-sm rounded-lg border outline-none" style={{ background: 'hsl(var(--background))', borderColor: 'hsl(var(--border))', color: 'hsl(var(--foreground))', fontFamily: 'var(--font-sans)' }} />
                        </div>
                      </div>

                      {extError && <p className="text-xs text-destructive" style={{ fontFamily: 'var(--font-sans)' }}>{extError}</p>}
                      <button onClick={handleExtReview} className="w-full py-3 rounded-lg text-sm font-semibold" style={{ background: 'hsl(var(--primary))', color: 'hsl(var(--primary-foreground))', fontFamily: 'var(--font-sans)' }}>
                        Review Transfer
                      </button>
                    </div>
                  </div>
                )}
              </>
            )}

          </div>
          <section className="mt-6 rounded-xl border p-4" style={{background:'hsl(var(--card))',borderColor:'hsl(var(--border))'}}>
            <h2 className="font-semibold mb-3" style={{color:'hsl(var(--foreground))'}}>Transfer request history</h2>
            {requests.length===0?<p className="text-sm" style={{color:'hsl(var(--muted-foreground))'}}>Your submitted requests will appear here.</p>:<div className="space-y-3">{requests.map(r=><div key={r.id} className="border-b pb-3 last:border-0" style={{borderColor:'hsl(var(--border))'}}><div className="flex justify-between gap-2"><span className="text-sm font-medium capitalize">{r.type} · {formatCurrency(Number(r.amount),r.currency)}</span><span className="text-xs font-semibold uppercase">{r.status}</span></div>{r.adminMessage&&<p className="text-sm mt-1" style={{color:'hsl(var(--muted-foreground))'}}>Admin: {r.adminMessage}</p>}</div>)}</div>}
          </section>
        </main>
      </div>
    </div>
  );
}
