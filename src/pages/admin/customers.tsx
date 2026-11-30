import { useState, useEffect } from 'react';
import { Helmet } from '@dr.pogodin/react-helmet';
import {
  Search, X, TrendingUp, TrendingDown, Edit2, Trash2,
  Plus, Lock, Unlock, Mail, DollarSign, ChevronDown, ChevronUp, Check, AlertTriangle, Receipt,
} from 'lucide-react';
import AdminSidebar from '@/components/admin/AdminSidebar';
import { admin_customers } from 'virtual:content';

interface AdminTransaction {
  id: string;
  description: string;
  amount: number;
  currency: string;
  date: string;
  category: string;
  accountId: string;
}

interface AdminAccount {
  id: string;
  type: string;
  label: string;
  accountNumber: string;
  currency: string;
  balance: number;
  availableBalance: number;
  interestRate?: number;
  transferRestricted: boolean;
  billsRestricted: boolean;
}

interface AdminCustomer {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  memberSince: string;
  accounts: AdminAccount[];
  transactions: AdminTransaction[];
}

type ManageTab = 'balance' | 'transactions' | 'message' | 'restriction' | 'bills';

const CATEGORIES = ['Deposit', 'Withdrawal', 'Transfer', 'Interest', 'Fee', 'Payment', 'Refund', 'Other'];

function fmt(n: number, currency = 'USD') {
  return new Intl.NumberFormat(currency === 'EUR' ? 'de-DE' : 'en-US', { style: 'currency', currency }).format(n);
}
function fmtDate(iso: string) {
  return new Date(iso + (iso.length === 10 ? 'T00:00:00' : '')).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

// ── Inline status pill ──────────────────────────────────────────────────────
function Toast({ msg, ok }: { msg: string; ok: boolean }) {
  return (
    <div className="flex items-center gap-2 text-xs px-3 py-2 rounded-lg font-medium mt-2"
      style={{ background: ok ? 'hsl(var(--status-success-bg) / 0.15)' : 'hsl(var(--status-danger-bg) / 0.15)', color: ok ? 'hsl(var(--status-success))' : 'hsl(var(--status-danger))' }}>
      {ok ? <Check size={13} /> : <AlertTriangle size={13} />}
      {msg}
    </div>
  );
}

// ── Balance editor ──────────────────────────────────────────────────────────
function BalancePanel({ account, onDone }: { account: AdminAccount; onDone: (updated: Partial<AdminAccount>) => void }) {
  const [balance, setBalance] = useState(String(account.balance));
  const [avail, setAvail] = useState(String(account.availableBalance));
  const [rate, setRate] = useState(account.interestRate !== undefined ? String(account.interestRate) : '');
  const [status, setStatus] = useState<'idle' | 'loading' | 'ok' | 'err'>('idle');
  const [msg, setMsg] = useState('');

  const save = async () => {
    setStatus('loading');
    const body: Record<string, number> = {};
    if (balance !== '') body.balance = parseFloat(balance);
    if (avail !== '') body.availableBalance = parseFloat(avail);
    if (rate !== '') body.interestRate = parseFloat(rate);
    const res = await fetch(`/api/admin/accounts/${account.id}/balance`, {
      method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body),
    });
    if (res.ok) {
      setStatus('ok'); setMsg('Saved successfully.');
      onDone({ balance: body.balance ?? account.balance, availableBalance: body.availableBalance ?? account.availableBalance, interestRate: body.interestRate ?? account.interestRate });
    } else { setStatus('err'); setMsg('Failed to save.'); }
  };

  const addInterest = async () => {
    const r = parseFloat(rate || String(account.interestRate ?? 0));
    if (!r) { setStatus('err'); setMsg('Set an interest rate first.'); return; }
    const interest = parseFloat(balance) * (r / 100);
    const newBal = parseFloat(balance) + interest;
    setBalance(newBal.toFixed(2));
    setAvail((parseFloat(avail) + interest).toFixed(2));
    setStatus('ok'); setMsg(`Interest of ${fmt(interest, account.currency)} added to balance. Click Save to apply.`);
  };

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-semibold mb-1" style={{ color: 'hsl(var(--muted-foreground))', fontFamily: 'var(--font-sans)' }}>Balance ({account.currency})</label>
          <input type="number" step="0.01" value={balance} onChange={(e) => setBalance(e.target.value)}
            className="w-full text-sm px-3 py-2 rounded-lg border outline-none"
            style={{ background: 'hsl(var(--background))', borderColor: 'hsl(var(--border))', color: 'hsl(var(--foreground))', fontFamily: 'var(--font-sans)' }} />
        </div>
        <div>
          <label className="block text-xs font-semibold mb-1" style={{ color: 'hsl(var(--muted-foreground))', fontFamily: 'var(--font-sans)' }}>Available Balance</label>
          <input type="number" step="0.01" value={avail} onChange={(e) => setAvail(e.target.value)}
            className="w-full text-sm px-3 py-2 rounded-lg border outline-none"
            style={{ background: 'hsl(var(--background))', borderColor: 'hsl(var(--border))', color: 'hsl(var(--foreground))', fontFamily: 'var(--font-sans)' }} />
        </div>
      </div>
      <div>
        <label className="block text-xs font-semibold mb-1" style={{ color: 'hsl(var(--muted-foreground))', fontFamily: 'var(--font-sans)' }}>Interest Rate (%)</label>
        <input type="number" step="0.01" value={rate} onChange={(e) => setRate(e.target.value)} placeholder="e.g. 4.50"
          className="w-full text-sm px-3 py-2 rounded-lg border outline-none"
          style={{ background: 'hsl(var(--background))', borderColor: 'hsl(var(--border))', color: 'hsl(var(--foreground))', fontFamily: 'var(--font-sans)' }} />
      </div>
      <div className="flex gap-2 pt-1">
        <button onClick={addInterest} className="flex-1 text-xs px-3 py-2 rounded-lg font-semibold border"
          style={{ borderColor: 'hsl(var(--primary) / 0.4)', color: 'hsl(var(--primary))', fontFamily: 'var(--font-sans)' }}>
          <DollarSign size={12} className="inline mr-1" />Add Interest
        </button>
        <button onClick={save} disabled={status === 'loading'}
          className="flex-1 text-xs px-3 py-2 rounded-lg font-semibold"
          style={{ background: 'hsl(var(--primary))', color: 'hsl(var(--primary-foreground))', fontFamily: 'var(--font-sans)' }}>
          {status === 'loading' ? 'Saving…' : 'Save Changes'}
        </button>
      </div>
      {(status === 'ok' || status === 'err') && <Toast msg={msg} ok={status === 'ok'} />}
    </div>
  );
}

// ── Transaction editor (add / edit) ────────────────────────────────────────
function TxnForm({
  accountId, txn, onDone,
}: {
  accountId: string;
  txn?: AdminTransaction;
  onDone: (t: AdminTransaction | null) => void;
}) {
  const today = new Date().toISOString().slice(0, 10);
  const [desc, setDesc] = useState(txn?.description ?? '');
  const [amount, setAmount] = useState(txn ? String(txn.amount) : '');
  const [date, setDate] = useState(txn?.date ?? today);
  const [cat, setCat] = useState(txn?.category ?? 'Deposit');
  const [updateBal, setUpdateBal] = useState(!txn);
  const [status, setStatus] = useState<'idle' | 'loading' | 'ok' | 'err'>('idle');
  const [msg, setMsg] = useState('');

  const save = async () => {
    if (!desc || !amount || !date) { setStatus('err'); setMsg('All fields are required.'); return; }
    setStatus('loading');
    let res: Response;
    if (txn) {
      res = await fetch(`/api/admin/transactions/${txn.id}`, {
        method: 'PATCH', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ description: desc, amount: parseFloat(amount), date, category: cat }),
      });
    } else {
      res = await fetch(`/api/admin/accounts/${accountId}/transactions`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ description: desc, amount: parseFloat(amount), date, category: cat, updateBalance: updateBal }),
      });
    }
    const json = await res.json() as { ok?: boolean; txnId?: string };
    if (res.ok && json.ok) {
      setStatus('ok'); setMsg(txn ? 'Transaction updated.' : 'Transaction added.');
      onDone({ id: txn?.id ?? json.txnId ?? '', description: desc, amount: parseFloat(amount), date, category: cat, currency: txn?.currency ?? 'USD', accountId });
    } else { setStatus('err'); setMsg('Failed to save transaction.'); }
  };

  return (
    <div className="space-y-3 pt-1">
      <div>
        <label className="block text-xs font-semibold mb-1" style={{ color: 'hsl(var(--muted-foreground))', fontFamily: 'var(--font-sans)' }}>Description</label>
        <input value={desc} onChange={(e) => setDesc(e.target.value)} placeholder="e.g. Wire Transfer from Client"
          className="w-full text-sm px-3 py-2 rounded-lg border outline-none"
          style={{ background: 'hsl(var(--background))', borderColor: 'hsl(var(--border))', color: 'hsl(var(--foreground))', fontFamily: 'var(--font-sans)' }} />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-semibold mb-1" style={{ color: 'hsl(var(--muted-foreground))', fontFamily: 'var(--font-sans)' }}>Amount (+ credit / − debit)</label>
          <input type="number" step="0.01" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="e.g. 500.00 or -25.00"
            className="w-full text-sm px-3 py-2 rounded-lg border outline-none"
            style={{ background: 'hsl(var(--background))', borderColor: 'hsl(var(--border))', color: 'hsl(var(--foreground))', fontFamily: 'var(--font-sans)' }} />
        </div>
        <div>
          <label className="block text-xs font-semibold mb-1" style={{ color: 'hsl(var(--muted-foreground))', fontFamily: 'var(--font-sans)' }}>Date</label>
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)}
            className="w-full text-sm px-3 py-2 rounded-lg border outline-none"
            style={{ background: 'hsl(var(--background))', borderColor: 'hsl(var(--border))', color: 'hsl(var(--foreground))', fontFamily: 'var(--font-sans)' }} />
        </div>
      </div>
      <div>
        <label className="block text-xs font-semibold mb-1" style={{ color: 'hsl(var(--muted-foreground))', fontFamily: 'var(--font-sans)' }}>Category</label>
        <select value={cat} onChange={(e) => setCat(e.target.value)}
          className="w-full text-sm px-3 py-2 rounded-lg border outline-none"
          style={{ background: 'hsl(var(--background))', borderColor: 'hsl(var(--border))', color: 'hsl(var(--foreground))', fontFamily: 'var(--font-sans)' }}>
          {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
      </div>
      {!txn && (
        <label className="flex items-center gap-2 text-xs cursor-pointer" style={{ color: 'hsl(var(--foreground))', fontFamily: 'var(--font-sans)' }}>
          <input type="checkbox" checked={updateBal} onChange={(e) => setUpdateBal(e.target.checked)} className="rounded" />
          Also adjust account balance by this amount
        </label>
      )}
      <div className="flex gap-2 pt-1">
        <button onClick={() => onDone(null)} className="flex-1 text-xs px-3 py-2 rounded-lg border font-semibold"
          style={{ borderColor: 'hsl(var(--border))', color: 'hsl(var(--muted-foreground))', fontFamily: 'var(--font-sans)' }}>
          Cancel
        </button>
        <button onClick={save} disabled={status === 'loading'}
          className="flex-1 text-xs px-3 py-2 rounded-lg font-semibold"
          style={{ background: 'hsl(var(--primary))', color: 'hsl(var(--primary-foreground))', fontFamily: 'var(--font-sans)' }}>
          {status === 'loading' ? 'Saving…' : txn ? 'Update' : 'Add Transaction'}
        </button>
      </div>
      {(status === 'ok' || status === 'err') && <Toast msg={msg} ok={status === 'ok'} />}
    </div>
  );
}

// ── Message composer ────────────────────────────────────────────────────────
function MessagePanel({ customerId }: { customerId: string }) {
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'ok' | 'err'>('idle');
  const [msg, setMsg] = useState('');

  const send = async () => {
    if (!subject || !body) { setStatus('err'); setMsg('Subject and message are required.'); return; }
    setStatus('loading');
    const res = await fetch(`/api/admin/customers/${customerId}/message`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ subject, body }),
    });
    if (res.ok) { setStatus('ok'); setMsg('Message sent to customer.'); setSubject(''); setBody(''); }
    else { setStatus('err'); setMsg('Failed to send message.'); }
  };

  return (
    <div className="space-y-3">
      <div>
        <label className="block text-xs font-semibold mb-1" style={{ color: 'hsl(var(--muted-foreground))', fontFamily: 'var(--font-sans)' }}>Subject</label>
        <input value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="e.g. Account Notice"
          className="w-full text-sm px-3 py-2 rounded-lg border outline-none"
          style={{ background: 'hsl(var(--background))', borderColor: 'hsl(var(--border))', color: 'hsl(var(--foreground))', fontFamily: 'var(--font-sans)' }} />
      </div>
      <div>
        <label className="block text-xs font-semibold mb-1" style={{ color: 'hsl(var(--muted-foreground))', fontFamily: 'var(--font-sans)' }}>Message</label>
        <textarea rows={4} value={body} onChange={(e) => setBody(e.target.value)} placeholder="Write your message to the customer…"
          className="w-full text-sm px-3 py-2 rounded-lg border outline-none resize-none"
          style={{ background: 'hsl(var(--background))', borderColor: 'hsl(var(--border))', color: 'hsl(var(--foreground))', fontFamily: 'var(--font-sans)' }} />
      </div>
      <button onClick={send} disabled={status === 'loading'}
        className="w-full text-xs px-3 py-2 rounded-lg font-semibold"
        style={{ background: 'hsl(var(--primary))', color: 'hsl(var(--primary-foreground))', fontFamily: 'var(--font-sans)' }}>
        {status === 'loading' ? 'Sending…' : 'Send Message'}
      </button>
      {(status === 'ok' || status === 'err') && <Toast msg={msg} ok={status === 'ok'} />}
    </div>
  );
}

// ── Restriction panel ───────────────────────────────────────────────────────
function RestrictionPanel({ account, onDone }: { account: AdminAccount; onDone: (restricted: boolean) => void }) {
  const [customMsg, setCustomMsg] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'ok' | 'err'>('idle');
  const [msg, setMsg] = useState('');

  const toggle = async (restrict: boolean) => {
    setStatus('loading');
    const body: { restricted: boolean; restrictionMessage?: string } = { restricted: restrict };
    if (restrict && customMsg.trim()) body.restrictionMessage = customMsg.trim();
    const res = await fetch(`/api/admin/accounts/${account.id}/restriction`, {
      method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body),
    });
    if (res.ok) {
      setStatus('ok'); setMsg(restrict ? 'Transfers restricted.' : 'Restriction lifted.');
      onDone(restrict);
    } else { setStatus('err'); setMsg('Failed to update restriction.'); }
  };

  return (
    <div className="space-y-3">
      <p className="text-xs" style={{ color: 'hsl(var(--muted-foreground))', fontFamily: 'var(--font-sans)' }}>
        Current status: <span className="font-semibold" style={{ color: account.transferRestricted ? 'hsl(var(--status-danger))' : 'hsl(var(--status-success))' }}>
          {account.transferRestricted ? 'Transfers RESTRICTED' : 'Transfers ALLOWED'}
        </span>
      </p>
      <div>
        <label className="block text-xs font-semibold mb-1" style={{ color: 'hsl(var(--muted-foreground))', fontFamily: 'var(--font-sans)' }}>
          Custom message shown to customer (optional)
        </label>
        <textarea
          rows={2}
          value={customMsg}
          onChange={(e) => setCustomMsg(e.target.value)}
          placeholder="e.g. Your account has been temporarily restricted pending review. Contact support."
          className="w-full text-xs px-3 py-2 rounded-lg border outline-none resize-none"
          style={{ background: 'hsl(var(--background))', borderColor: 'hsl(var(--border))', color: 'hsl(var(--foreground))', fontFamily: 'var(--font-sans)' }}
        />
        <p className="text-xs mt-1" style={{ color: 'hsl(var(--muted-foreground))', fontFamily: 'var(--font-sans)' }}>
          Leave blank to use the default message.
        </p>
      </div>
      <div className="flex gap-2">
        <button onClick={() => void toggle(true)} disabled={account.transferRestricted || status === 'loading'}
          className="flex-1 flex items-center justify-center gap-1.5 text-xs px-3 py-2.5 rounded-lg font-semibold disabled:opacity-40"
          style={{ background: 'hsl(var(--status-danger-bg) / 0.15)', color: 'hsl(var(--status-danger))', fontFamily: 'var(--font-sans)' }}>
          <Lock size={13} />Restrict Transfers
        </button>
        <button onClick={() => void toggle(false)} disabled={!account.transferRestricted || status === 'loading'}
          className="flex-1 flex items-center justify-center gap-1.5 text-xs px-3 py-2.5 rounded-lg font-semibold disabled:opacity-40"
          style={{ background: 'hsl(var(--status-success-bg) / 0.15)', color: 'hsl(var(--status-success))', fontFamily: 'var(--font-sans)' }}>
          <Unlock size={13} />Lift Restriction
        </button>
      </div>
      {(status === 'ok' || status === 'err') && <Toast msg={msg} ok={status === 'ok'} />}
    </div>
  );
}

// ── Bills restriction panel ────────────────────────────────────────────────
function BillsRestrictionPanel({ account, onDone }: { account: AdminAccount; onDone: (restricted: boolean) => void }) {
  const [customMsg, setCustomMsg] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'ok' | 'err'>('idle');
  const [msg, setMsg] = useState('');

  const toggle = async (restrict: boolean) => {
    setStatus('loading');
    const body: { restricted: boolean; restrictionMessage?: string } = { restricted: restrict };
    if (restrict && customMsg.trim()) body.restrictionMessage = customMsg.trim();
    const res = await fetch(`/api/admin/accounts/${account.id}/bills-restriction`, {
      method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body),
    });
    if (res.ok) {
      setStatus('ok'); setMsg(restrict ? 'Bill payments restricted.' : 'Bills restriction lifted.');
      onDone(restrict);
    } else { setStatus('err'); setMsg('Failed to update bills restriction.'); }
  };

  return (
    <div className="space-y-3">
      <p className="text-xs" style={{ color: 'hsl(var(--muted-foreground))', fontFamily: 'var(--font-sans)' }}>
        Current status: <span className="font-semibold" style={{ color: account.billsRestricted ? 'hsl(var(--status-danger))' : 'hsl(var(--status-success))' }}>
          {account.billsRestricted ? 'Bill Payments RESTRICTED' : 'Bill Payments ALLOWED'}
        </span>
      </p>
      <div>
        <label className="block text-xs font-semibold mb-1" style={{ color: 'hsl(var(--muted-foreground))', fontFamily: 'var(--font-sans)' }}>
          Custom message shown to customer (optional)
        </label>
        <textarea
          rows={2}
          value={customMsg}
          onChange={(e) => setCustomMsg(e.target.value)}
          placeholder="e.g. Bill payments are suspended pending account review. Contact support."
          className="w-full text-xs px-3 py-2 rounded-lg border outline-none resize-none"
          style={{ background: 'hsl(var(--background))', borderColor: 'hsl(var(--border))', color: 'hsl(var(--foreground))', fontFamily: 'var(--font-sans)' }}
        />
        <p className="text-xs mt-1" style={{ color: 'hsl(var(--muted-foreground))', fontFamily: 'var(--font-sans)' }}>
          Leave blank to use the default message.
        </p>
      </div>
      <div className="flex gap-2">
        <button onClick={() => void toggle(true)} disabled={account.billsRestricted || status === 'loading'}
          className="flex-1 flex items-center justify-center gap-1.5 text-xs px-3 py-2.5 rounded-lg font-semibold disabled:opacity-40"
          style={{ background: 'hsl(var(--status-danger-bg) / 0.15)', color: 'hsl(var(--status-danger))', fontFamily: 'var(--font-sans)' }}>
          <Lock size={13} />Restrict Bills
        </button>
        <button onClick={() => void toggle(false)} disabled={!account.billsRestricted || status === 'loading'}
          className="flex-1 flex items-center justify-center gap-1.5 text-xs px-3 py-2.5 rounded-lg font-semibold disabled:opacity-40"
          style={{ background: 'hsl(var(--status-success-bg) / 0.15)', color: 'hsl(var(--status-success))', fontFamily: 'var(--font-sans)' }}>
          <Unlock size={13} />Lift Restriction
        </button>
      </div>
      {(status === 'ok' || status === 'err') && <Toast msg={msg} ok={status === 'ok'} />}
    </div>
  );
}

// ── Main page ───────────────────────────────────────────────────────────────
export default function AdminCustomersPage() {
  const [customers, setCustomers] = useState<AdminCustomer[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<AdminCustomer | null>(null);
  const [activeAcct, setActiveAcct] = useState<AdminAccount | null>(null);
  const [manageTab, setManageTab] = useState<ManageTab>('balance');
  const [txnExpanded, setTxnExpanded] = useState(false);
  const [editingTxn, setEditingTxn] = useState<AdminTransaction | null | 'new'>(null);
  const [deleteStatus, setDeleteStatus] = useState<Record<string, 'loading' | 'done'>>({});

  useEffect(() => {
    fetch('/api/admin/customers')
      .then((r) => r.json() as Promise<{ ok: boolean; customers: AdminCustomer[] }>)
      .then((d) => { if (d.ok) setCustomers(d.customers); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const filtered = customers.filter((c) => {
    const q = search.toLowerCase();
    return (
      `${c.firstName} ${c.lastName}`.toLowerCase().includes(q) ||
      c.email.toLowerCase().includes(q) ||
      c.accounts.some((a) => a.accountNumber.includes(q))
    );
  });

  const selectCustomer = (c: AdminCustomer) => {
    setSelected(c);
    setActiveAcct(c.accounts[0] ?? null);
    setManageTab('balance');
    setTxnExpanded(false);
    setEditingTxn(null);
  };

  const updateAccount = (accountId: string, patch: Partial<AdminAccount>) => {
    setCustomers((prev) => prev.map((c) => ({
      ...c,
      accounts: c.accounts.map((a) => a.id === accountId ? { ...a, ...patch } : a),
    })));
    setSelected((prev) => prev ? {
      ...prev,
      accounts: prev.accounts.map((a) => a.id === accountId ? { ...a, ...patch } : a),
    } : null);
    setActiveAcct((prev) => prev?.id === accountId ? { ...prev, ...patch } : prev);
  };

  const handleTxnDone = (t: AdminTransaction | null) => {
    if (!t || !selected) { setEditingTxn(null); return; }
    setCustomers((prev) => prev.map((c) => {
      if (c.id !== selected.id) return c;
      const existing = c.transactions.find((x) => x.id === t.id);
      return {
        ...c,
        transactions: existing
          ? c.transactions.map((x) => x.id === t.id ? t : x)
          : [t, ...c.transactions],
      };
    }));
    setSelected((prev) => {
      if (!prev) return null;
      const existing = prev.transactions.find((x) => x.id === t.id);
      return {
        ...prev,
        transactions: existing
          ? prev.transactions.map((x) => x.id === t.id ? t : x)
          : [t, ...prev.transactions],
      };
    });
    setEditingTxn(null);
  };

  const deleteTxn = async (txnId: string) => {
    setDeleteStatus((p) => ({ ...p, [txnId]: 'loading' }));
    const res = await fetch(`/api/admin/transactions/${txnId}`, { method: 'DELETE' });
    if (res.ok) {
      setDeleteStatus((p) => ({ ...p, [txnId]: 'done' }));
      setCustomers((prev) => prev.map((c) => ({ ...c, transactions: c.transactions.filter((t) => t.id !== txnId) })));
      setSelected((prev) => prev ? { ...prev, transactions: prev.transactions.filter((t) => t.id !== txnId) } : null);
    }
  };

  const acctTxns = selected && activeAcct
    ? selected.transactions.filter((t) => t.accountId === activeAcct.id)
    : [];

  const TABS: { key: ManageTab; label: string; icon: React.ReactNode }[] = [
    { key: 'balance', label: 'Balance', icon: <DollarSign size={13} /> },
    { key: 'transactions', label: 'Transactions', icon: <TrendingUp size={13} /> },
    { key: 'message', label: 'Message', icon: <Mail size={13} /> },
    { key: 'restriction', label: 'Transfers', icon: <Lock size={13} /> },
    { key: 'bills', label: 'Bills', icon: <Receipt size={13} /> },
  ];

  return (
    <div className="flex min-h-screen" style={{ background: 'hsl(var(--background))' }}>
      <Helmet>
        <title>Customers — Admin | Bank of World</title>
        <meta name="description" content="View and manage Bank of World customer accounts and transaction history." />
        <meta name="robots" content="noindex" />
      </Helmet>

      <AdminSidebar />

      <main className="flex-1 overflow-auto">
        {/* Header */}
        <div className="px-6 py-5 border-b" style={{ background: 'hsl(var(--card))', borderColor: 'hsl(var(--border))' }}>
          <h1 className="text-xl font-bold" style={{ color: 'hsl(var(--foreground))', fontFamily: 'var(--font-heading)' }}>
            {admin_customers.heading}
          </h1>
          <p className="text-sm mt-0.5" style={{ color: 'hsl(var(--muted-foreground))', fontFamily: 'var(--font-sans)' }}>
            {admin_customers.subheading}
          </p>
        </div>

        <div className="p-4 lg:p-6 flex flex-col lg:flex-row gap-4 lg:gap-5" style={{ minHeight: 'calc(100vh - 81px)' }}>

          {/* ── Left: customer list ── */}
          <div className="w-full lg:w-72 lg:shrink-0 flex flex-col gap-3">
            <div className="relative">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'hsl(var(--muted-foreground))' }} />
              <input type="text" placeholder={admin_customers.searchPlaceholder} value={search} onChange={(e) => setSearch(e.target.value)}
                className="w-full text-sm pl-9 pr-3 py-2 rounded-lg border outline-none"
                style={{ background: 'hsl(var(--card))', borderColor: 'hsl(var(--border))', color: 'hsl(var(--foreground))', fontFamily: 'var(--font-sans)' }} />
            </div>

            <div className="rounded-xl border overflow-hidden" style={{ background: 'hsl(var(--card))', borderColor: 'hsl(var(--border))' }}>
              {loading ? (
                <p className="p-4 text-sm text-center" style={{ color: 'hsl(var(--muted-foreground))', fontFamily: 'var(--font-sans)' }}>{admin_customers.loading}</p>
              ) : filtered.length === 0 ? (
                <p className="p-4 text-sm text-center" style={{ color: 'hsl(var(--muted-foreground))', fontFamily: 'var(--font-sans)' }}>{admin_customers.noCustomers}</p>
              ) : (
                <ul className="divide-y" style={{ borderColor: 'hsl(var(--border))' }}>
                  {filtered.map((c) => (
                    <li key={c.id}>
                      <button onClick={() => selectCustomer(c)}
                        className="w-full text-left px-4 py-3 transition-colors"
                        style={{ background: selected?.id === c.id ? 'hsl(var(--primary) / 0.08)' : 'transparent' }}>
                        <p className="text-sm font-semibold" style={{ color: 'hsl(var(--foreground))', fontFamily: 'var(--font-sans)' }}>
                          {c.firstName} {c.lastName}
                        </p>
                        <p className="text-xs mt-0.5 truncate" style={{ color: 'hsl(var(--muted-foreground))', fontFamily: 'var(--font-sans)' }}>{c.email}</p>
                        <p className="text-xs mt-0.5" style={{ color: 'hsl(var(--primary))', fontFamily: 'var(--font-sans)' }}>
                          {c.accounts.length} account{c.accounts.length !== 1 ? 's' : ''}
                        </p>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          {/* ── Right: management panel ── */}
          {!selected ? (
            <div className="flex-1 flex items-center justify-center rounded-xl border"
              style={{ background: 'hsl(var(--card))', borderColor: 'hsl(var(--border))' }}>
              <p className="text-sm" style={{ color: 'hsl(var(--muted-foreground))', fontFamily: 'var(--font-sans)' }}>
                {admin_customers.selectPrompt}
              </p>
            </div>
          ) : (
            <div className="flex-1 flex flex-col gap-4 min-w-0">

              {/* Customer header */}
              <div className="rounded-xl border px-5 py-4 flex items-center justify-between"
                style={{ background: 'hsl(var(--card))', borderColor: 'hsl(var(--border))' }}>
                <div>
                  <h2 className="text-base font-bold" style={{ color: 'hsl(var(--foreground))', fontFamily: 'var(--font-heading)' }}>
                    {selected.firstName} {selected.lastName}
                  </h2>
                  <p className="text-xs mt-0.5" style={{ color: 'hsl(var(--muted-foreground))', fontFamily: 'var(--font-sans)' }}>
                    {selected.email} · Member since {fmtDate(selected.memberSince)}
                  </p>
                </div>
                <button onClick={() => setSelected(null)} className="p-1.5 rounded-lg"
                  style={{ color: 'hsl(var(--muted-foreground))' }}>
                  <X size={16} />
                </button>
              </div>

              {/* Account selector */}
              {selected.accounts.length > 1 && (
                <div className="flex gap-2 flex-wrap">
                  {selected.accounts.map((a) => (
                    <button key={a.id} onClick={() => { setActiveAcct(a); setEditingTxn(null); }}
                      className="text-xs px-3 py-1.5 rounded-full font-semibold border transition-colors"
                      style={{
                        background: activeAcct?.id === a.id ? 'hsl(var(--primary))' : 'hsl(var(--card))',
                        color: activeAcct?.id === a.id ? 'hsl(var(--primary-foreground))' : 'hsl(var(--foreground))',
                        borderColor: activeAcct?.id === a.id ? 'hsl(var(--primary))' : 'hsl(var(--border))',
                        fontFamily: 'var(--font-sans)',
                      }}>
                      {a.label} · {a.accountNumber}
                    </button>
                  ))}
                </div>
              )}

              {activeAcct && (
                <div className="flex flex-col lg:flex-row gap-4 flex-1 min-w-0">

                  {/* Account summary card */}
                  <div className="w-full lg:w-56 lg:shrink-0 rounded-xl border p-4 flex flex-col gap-2 lg:self-start"
                    style={{ background: 'hsl(var(--card))', borderColor: 'hsl(var(--border))' }}>
                    <p className="text-xs font-semibold uppercase tracking-wide" style={{ color: 'hsl(var(--muted-foreground))', fontFamily: 'var(--font-sans)' }}>
                      {activeAcct.label}
                    </p>
                    <p className="text-xl font-bold" style={{ color: 'hsl(var(--foreground))', fontFamily: 'var(--font-heading)' }}>
                      {fmt(activeAcct.balance, activeAcct.currency)}
                    </p>
                    <p className="text-xs" style={{ color: 'hsl(var(--muted-foreground))', fontFamily: 'var(--font-sans)' }}>
                      Available: {fmt(activeAcct.availableBalance, activeAcct.currency)}
                    </p>
                    {activeAcct.interestRate !== undefined && (
                      <p className="text-xs" style={{ color: 'hsl(var(--muted-foreground))', fontFamily: 'var(--font-sans)' }}>
                        APY: {activeAcct.interestRate}%
                      </p>
                    )}
                    <p className="text-xs" style={{ color: 'hsl(var(--muted-foreground))', fontFamily: 'var(--font-sans)' }}>
                      {activeAcct.accountNumber} · {activeAcct.currency}
                    </p>
                    {activeAcct.transferRestricted && (
                      <div className="flex items-center gap-1 text-xs font-semibold px-2 py-1 rounded-full"
                        style={{ background: 'hsl(var(--status-danger-bg) / 0.15)', color: 'hsl(var(--status-danger))' }}>
                        <Lock size={11} />Transfers Restricted
                      </div>
                    )}
                  </div>

                  {/* Management tabs */}
                  <div className="flex-1 min-w-0 rounded-xl border overflow-hidden w-full"
                    style={{ background: 'hsl(var(--card))', borderColor: 'hsl(var(--border))' }}>

                    {/* Tab bar */}
                    <div className="flex flex-wrap border-b" style={{ borderColor: 'hsl(var(--border))' }}>
                      {TABS.map((t) => (
                        <button key={t.key} onClick={() => { setManageTab(t.key); setEditingTxn(null); }}
                          className="flex items-center gap-1.5 px-4 py-3 text-xs font-semibold border-b-2 transition-colors"
                          style={{
                            borderBottomColor: manageTab === t.key ? 'hsl(var(--primary))' : 'transparent',
                            color: manageTab === t.key ? 'hsl(var(--primary))' : 'hsl(var(--muted-foreground))',
                            fontFamily: 'var(--font-sans)',
                          }}>
                          {t.icon}{t.label}
                        </button>
                      ))}
                    </div>

                    <div className="p-5">
                      {/* Balance tab */}
                      {manageTab === 'balance' && (
                        <BalancePanel
                          account={activeAcct}
                          onDone={(patch) => updateAccount(activeAcct.id, patch)}
                        />
                      )}

                      {/* Transactions tab */}
                      {manageTab === 'transactions' && (
                        <div className="space-y-3">
                          {editingTxn === 'new' ? (
                            <TxnForm accountId={activeAcct.id} onDone={handleTxnDone} />
                          ) : editingTxn ? (
                            <TxnForm accountId={activeAcct.id} txn={editingTxn} onDone={handleTxnDone} />
                          ) : (
                            <button onClick={() => setEditingTxn('new')}
                              className="flex items-center gap-1.5 text-xs px-3 py-2 rounded-lg font-semibold"
                              style={{ background: 'hsl(var(--primary))', color: 'hsl(var(--primary-foreground))', fontFamily: 'var(--font-sans)' }}>
                              <Plus size={13} />Add Transaction
                            </button>
                          )}

                          {/* Transaction list */}
                          {acctTxns.length > 0 && (
                            <div>
                              <button onClick={() => setTxnExpanded((p) => !p)}
                                className="flex items-center gap-1.5 text-xs font-semibold mb-2"
                                style={{ color: 'hsl(var(--muted-foreground))', fontFamily: 'var(--font-sans)' }}>
                                {txnExpanded ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
                                {acctTxns.length} transaction{acctTxns.length !== 1 ? 's' : ''}
                              </button>
                              {txnExpanded && (
                                <div className="rounded-lg border overflow-hidden" style={{ borderColor: 'hsl(var(--border))' }}>
                                  <div className="overflow-x-auto">
                                    <table className="w-full text-xs" style={{ minWidth: '520px' }}>
                                      <thead>
                                        <tr className="border-b" style={{ borderColor: 'hsl(var(--border))' }}>
                                          {['Date', 'Description', 'Category', 'Amount', ''].map((h) => (
                                            <th key={h} className="text-left px-3 py-2 font-semibold"
                                              style={{ color: 'hsl(var(--muted-foreground))', fontFamily: 'var(--font-sans)' }}>{h}</th>
                                          ))}
                                        </tr>
                                      </thead>
                                      <tbody className="divide-y" style={{ borderColor: 'hsl(var(--border))' }}>
                                        {acctTxns.map((t) => (
                                          <tr key={t.id} className="hover:bg-muted/30">
                                            <td className="px-3 py-2 whitespace-nowrap" style={{ color: 'hsl(var(--muted-foreground))', fontFamily: 'var(--font-sans)' }}>{fmtDate(t.date)}</td>
                                            <td className="px-3 py-2 max-w-[160px] truncate" style={{ color: 'hsl(var(--foreground))', fontFamily: 'var(--font-sans)' }}>{t.description}</td>
                                            <td className="px-3 py-2" style={{ color: 'hsl(var(--muted-foreground))', fontFamily: 'var(--font-sans)' }}>{t.category}</td>
                                            <td className="px-3 py-2 font-semibold whitespace-nowrap"
                                              style={{ color: t.amount >= 0 ? 'hsl(var(--status-success))' : 'hsl(var(--status-danger))', fontFamily: 'var(--font-sans)' }}>
                                              {t.amount >= 0 ? <TrendingUp size={11} className="inline mr-0.5" /> : <TrendingDown size={11} className="inline mr-0.5" />}
                                              {fmt(Math.abs(t.amount), t.currency)}
                                            </td>
                                            <td className="px-3 py-2">
                                              <div className="flex gap-1.5">
                                                <button onClick={() => setEditingTxn(t)} className="p-1 rounded"
                                                  style={{ color: 'hsl(var(--primary))' }} title="Edit">
                                                  <Edit2 size={12} />
                                                </button>
                                                <button onClick={() => void deleteTxn(t.id)}
                                                  disabled={deleteStatus[t.id] === 'loading'}
                                                  className="p-1 rounded disabled:opacity-40"
                                                  style={{ color: 'hsl(var(--status-danger))' }} title="Delete">
                                                  <Trash2 size={12} />
                                                </button>
                                              </div>
                                            </td>
                                          </tr>
                                        ))}
                                      </tbody>
                                    </table>
                                  </div>
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      )}

                      {/* Message tab */}
                      {manageTab === 'message' && (
                        <MessagePanel customerId={selected.id} />
                      )}

                      {/* Restriction tab */}
                      {manageTab === 'restriction' && (
                        <RestrictionPanel
                          account={activeAcct}
                          onDone={(restricted) => updateAccount(activeAcct.id, { transferRestricted: restricted })}
                        />
                      )}

                      {/* Bills restriction tab */}
                      {manageTab === 'bills' && (
                        <BillsRestrictionPanel
                          account={activeAcct}
                          onDone={(restricted) => updateAccount(activeAcct.id, { billsRestricted: restricted })}
                        />
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
