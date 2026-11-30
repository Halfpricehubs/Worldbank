import { useState, useEffect } from 'react';
import { Helmet } from '@dr.pogodin/react-helmet';
import { Search, CheckCircle, XCircle, Clock, UserPlus } from 'lucide-react';
import AdminSidebar from '@/components/admin/AdminSidebar';
import { admin_applications } from 'virtual:content';

type AppStatus = 'approved' | 'rejected' | 'pending';

interface Application {
  id: number;
  applicationId: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string | null;
  accountType: string;
  status: string;
  customerId?: string | null;
  createdAt: string;
}

type FilterStatus = 'All' | 'pending' | 'approved' | 'rejected';

function statusStyle(status: string): React.CSSProperties {
  if (status === 'approved') return { background: 'hsl(var(--status-success-bg) / 0.12)', color: 'hsl(var(--status-success))' };
  if (status === 'rejected') return { background: 'hsl(var(--status-danger-bg) / 0.12)', color: 'hsl(var(--status-danger))' };
  return { background: 'hsl(var(--accent) / 0.15)', color: 'hsl(var(--status-warning))' };
}

function StatusIcon({ status }: { status: string }) {
  if (status === 'approved') return <CheckCircle size={14} style={{ color: 'hsl(var(--status-success))' }} />;
  if (status === 'rejected') return <XCircle size={14} style={{ color: 'hsl(var(--status-danger))' }} />;
  return <Clock size={14} style={{ color: 'hsl(var(--status-warning))' }} />;
}

export default function AdminApplicationsPage() {
  const [apps, setApps] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<FilterStatus>('All');
  const [selected, setSelected] = useState<Application | null>(null);
  const [actionStatus, setActionStatus] = useState<Record<string, 'loading' | 'done' | 'error'>>({});

  // Provision form state
  const [showProvision, setShowProvision] = useState(false);
  const [provEmail, setProvEmail] = useState('');
  const [provPassword, setProvPassword] = useState('');
  const [provCurrency, setProvCurrency] = useState<'USD' | 'EUR'>('USD');
  const [provStatus, setProvStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [provMsg, setProvMsg] = useState('');

  useEffect(() => {
    fetch('/api/admin/applications')
      .then((r) => r.json() as Promise<{ ok: boolean; applications: Application[] }>)
      .then((d) => { if (d.ok) setApps(d.applications); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const filtered = apps.filter((a) => {
    const q = search.toLowerCase();
    const matchesSearch =
      `${a.firstName} ${a.lastName}`.toLowerCase().includes(q) ||
      a.email.toLowerCase().includes(q) ||
      a.applicationId.toLowerCase().includes(q);
    const matchesFilter = filter === 'All' || a.status === filter;
    return matchesSearch && matchesFilter;
  });

  const updateStatus = async (applicationId: string, status: AppStatus) => {
    setActionStatus((p) => ({ ...p, [applicationId]: 'loading' }));
    try {
      const res = await fetch('/api/admin/applications/status', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ applicationId, status }),
      });
      if (res.ok) {
        setApps((prev) => prev.map((a) => a.applicationId === applicationId ? { ...a, status } : a));
        if (selected?.applicationId === applicationId) setSelected((p) => p ? { ...p, status } : null);
        setActionStatus((p) => ({ ...p, [applicationId]: 'done' }));
      } else {
        setActionStatus((p) => ({ ...p, [applicationId]: 'error' }));
      }
    } catch {
      setActionStatus((p) => ({ ...p, [applicationId]: 'error' }));
    }
  };

  const handleProvision = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected) return;
    setProvStatus('loading');
    setProvMsg('');
    try {
      const res = await fetch('/api/admin/provision', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          applicationId: selected.applicationId,
          email: provEmail || selected.email,
          password: provPassword,
          firstName: selected.firstName,
          lastName: selected.lastName,
          accountType: selected.accountType,
          currency: provCurrency,
        }),
      });
      const json = await res.json() as { ok?: boolean; message?: string; error?: string };
      if (res.ok && json.ok) {
        setProvStatus('success');
        setProvMsg(json.message ?? 'Login created successfully.');
        // Refresh applications list
        const r2 = await fetch('/api/admin/applications');
        const d2 = await r2.json() as { ok: boolean; applications: Application[] };
        if (d2.ok) setApps(d2.applications);
        setSelected(null);
        setShowProvision(false);
        setProvEmail('');
        setProvPassword('');
        setProvCurrency('USD');
      } else {
        setProvStatus('error');
        setProvMsg(json.error ?? 'Failed to provision login.');
      }
    } catch {
      setProvStatus('error');
      setProvMsg('Network error. Please try again.');
    }
  };

  const formatDate = (iso: string) =>
    new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

  const filters: FilterStatus[] = ['All', 'pending', 'approved', 'rejected'];

  return (
    <div className="flex min-h-screen" style={{ background: 'hsl(var(--background))' }}>
      <Helmet>
        <title>Applications — Admin | Bank of World</title>
        <meta name="description" content="Review and manage account applications submitted to Bank of World." />
        <meta name="robots" content="noindex" />
      </Helmet>

      <AdminSidebar />

      <main className="flex-1 overflow-auto">
        {/* Header */}
        <div className="px-6 py-5 border-b" style={{ background: 'hsl(var(--card))', borderColor: 'hsl(var(--border))' }}>
          <h1 className="text-xl font-bold" style={{ color: 'hsl(var(--foreground))', fontFamily: 'var(--font-heading)' }}>
            {admin_applications.heading}
          </h1>
          <p className="text-sm mt-0.5" style={{ color: 'hsl(var(--muted-foreground))', fontFamily: 'var(--font-sans)' }}>
            {admin_applications.subheading}
          </p>
        </div>

        <div className="p-6">
          {/* Search + Filter */}
          <div className="flex flex-col sm:flex-row gap-3 mb-5">
            <div className="relative flex-1">
              <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'hsl(var(--muted-foreground))' }} />
              <input
                type="text"
                placeholder={admin_applications.searchPlaceholder}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-9 pr-4 py-2 text-sm rounded-lg border outline-none"
                style={{ background: 'hsl(var(--card))', borderColor: 'hsl(var(--border))', color: 'hsl(var(--foreground))', fontFamily: 'var(--font-sans)' }}
              />
            </div>
            <div className="flex gap-2 flex-wrap">
              {filters.map((f) => (
                <button key={f} onClick={() => setFilter(f)}
                  className="px-3 py-2 text-xs font-medium rounded-lg border transition-colors capitalize"
                  style={{
                    background: filter === f ? 'hsl(var(--primary))' : 'hsl(var(--card))',
                    color: filter === f ? 'hsl(var(--primary-foreground))' : 'hsl(var(--foreground))',
                    borderColor: filter === f ? 'transparent' : 'hsl(var(--border))',
                    fontFamily: 'var(--font-sans)',
                  }}>
                  {f}
                </button>
              ))}
            </div>
          </div>

          {/* Success banner */}
          {provStatus === 'success' && (
            <div className="mb-4 px-4 py-3 rounded-lg text-sm font-medium" style={{ background: 'hsl(var(--status-success-bg) / 0.12)', color: 'hsl(var(--status-success))', fontFamily: 'var(--font-sans)' }}>
              {provMsg}
            </div>
          )}

          <div className="flex gap-6">
            {/* Table */}
            <div className="flex-1 rounded-xl border overflow-x-auto" style={{ background: 'hsl(var(--card))', borderColor: 'hsl(var(--border))' }}>
              {loading ? (
                <div className="p-8 text-center text-sm" style={{ color: 'hsl(var(--muted-foreground))', fontFamily: 'var(--font-sans)' }}>Loading applications…</div>
              ) : (
                <table className="w-full text-sm" style={{ minWidth: '700px' }}>
                  <thead>
                    <tr className="border-b" style={{ borderColor: 'hsl(var(--border))' }}>
                      {['Application ID', 'Applicant', 'Account Type', 'Date', 'Status', 'Actions'].map((h) => (
                        <th key={h} className="text-left px-4 py-3 text-xs font-semibold" style={{ color: 'hsl(var(--muted-foreground))', fontFamily: 'var(--font-sans)' }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y" style={{ borderColor: 'hsl(var(--border))' }}>
                    {filtered.length === 0 && (
                      <tr>
                        <td colSpan={6} className="px-4 py-8 text-center text-sm" style={{ color: 'hsl(var(--muted-foreground))', fontFamily: 'var(--font-sans)' }}>
                          {admin_applications.noResults}
                        </td>
                      </tr>
                    )}
                    {filtered.map((app) => (
                      <tr key={app.applicationId}
                        className="cursor-pointer transition-colors"
                        style={{ background: selected?.applicationId === app.applicationId ? 'hsl(var(--primary) / 0.04)' : 'transparent' }}
                        onClick={() => { setSelected(app); setShowProvision(false); setProvStatus('idle'); setProvMsg(''); }}>
                        <td className="px-4 py-3 font-mono text-xs" style={{ color: 'hsl(var(--muted-foreground))', fontFamily: 'var(--font-sans)' }}>{app.applicationId}</td>
                        <td className="px-4 py-3">
                          <p className="font-medium" style={{ color: 'hsl(var(--foreground))', fontFamily: 'var(--font-sans)' }}>{app.firstName} {app.lastName}</p>
                          <p className="text-xs" style={{ color: 'hsl(var(--muted-foreground))', fontFamily: 'var(--font-sans)' }}>{app.email}</p>
                        </td>
                        <td className="px-4 py-3 text-xs capitalize" style={{ color: 'hsl(var(--foreground))', fontFamily: 'var(--font-sans)' }}>{app.accountType}</td>
                        <td className="px-4 py-3 text-xs whitespace-nowrap" style={{ color: 'hsl(var(--muted-foreground))', fontFamily: 'var(--font-sans)' }}>{formatDate(app.createdAt)}</td>
                        <td className="px-4 py-3">
                          <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full capitalize" style={statusStyle(app.status)}>
                            <StatusIcon status={app.status} />
                            {app.status}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex gap-2">
                            {app.status === 'pending' && (
                              <>
                                <button onClick={(ev) => { ev.stopPropagation(); void updateStatus(app.applicationId, 'approved'); }}
                                  disabled={actionStatus[app.applicationId] === 'loading'}
                                  className="text-xs px-2.5 py-1 rounded font-semibold"
                                  style={{ background: 'hsl(var(--status-success-bg) / 0.12)', color: 'hsl(var(--status-success))', fontFamily: 'var(--font-sans)' }}>
                                  {admin_applications.approveLabel}
                                </button>
                                <button onClick={(ev) => { ev.stopPropagation(); void updateStatus(app.applicationId, 'rejected'); }}
                                  disabled={actionStatus[app.applicationId] === 'loading'}
                                  className="text-xs px-2.5 py-1 rounded font-semibold"
                                  style={{ background: 'hsl(var(--status-danger-bg) / 0.12)', color: 'hsl(var(--status-danger))', fontFamily: 'var(--font-sans)' }}>
                                  {admin_applications.rejectLabel}
                                </button>
                              </>
                            )}
                            {app.status === 'approved' && !app.customerId && (
                              <button onClick={(ev) => { ev.stopPropagation(); setSelected(app); setShowProvision(true); setProvEmail(app.email); setProvStatus('idle'); setProvMsg(''); }}
                                className="inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded font-semibold"
                                style={{ background: 'hsl(var(--primary) / 0.1)', color: 'hsl(var(--primary))', fontFamily: 'var(--font-sans)' }}>
                                <UserPlus size={12} />
                                Create Login
                              </button>
                            )}
                            {app.customerId && (
                              <span className="text-xs px-2.5 py-1 rounded font-semibold" style={{ background: 'hsl(var(--status-success-bg) / 0.12)', color: 'hsl(var(--status-success))', fontFamily: 'var(--font-sans)' }}>
                                ✓ Provisioned
                              </span>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>

            {/* Detail / Provision panel */}
            {selected && (
              <div className="w-80 shrink-0 rounded-xl border overflow-hidden self-start" style={{ background: 'hsl(var(--card))', borderColor: 'hsl(var(--border))' }}>
                <div className="px-5 py-4 border-b" style={{ borderColor: 'hsl(var(--border))' }}>
                  <p className="text-sm font-bold" style={{ color: 'hsl(var(--foreground))', fontFamily: 'var(--font-heading)' }}>
                    {selected.firstName} {selected.lastName}
                  </p>
                  <p className="text-xs mt-0.5" style={{ color: 'hsl(var(--muted-foreground))', fontFamily: 'var(--font-sans)' }}>{selected.email}</p>
                </div>
                <div className="px-5 py-4 space-y-3">
                  {[
                    { label: 'Application ID', value: selected.applicationId },
                    { label: 'Account Type', value: selected.accountType },
                    { label: 'Phone', value: selected.phone ?? '—' },
                    { label: 'Applied', value: formatDate(selected.createdAt) },
                    { label: 'Status', value: selected.status },
                  ].map(({ label, value }) => (
                    <div key={label}>
                      <p className="text-xs" style={{ color: 'hsl(var(--muted-foreground))', fontFamily: 'var(--font-sans)' }}>{label}</p>
                      <p className="text-sm font-medium capitalize" style={{ color: 'hsl(var(--foreground))', fontFamily: 'var(--font-sans)' }}>{value}</p>
                    </div>
                  ))}
                </div>

                {/* Provision Login form — shown when approved and not yet provisioned */}
                {showProvision && selected.status === 'approved' && !selected.customerId && (
                  <div className="px-5 pb-5 border-t pt-4" style={{ borderColor: 'hsl(var(--border))' }}>
                    <p className="text-sm font-bold mb-3" style={{ color: 'hsl(var(--foreground))', fontFamily: 'var(--font-heading)' }}>
                      Create Customer Login
                    </p>
                    <form onSubmit={(e) => { void handleProvision(e); }} className="space-y-3">
                      <div>
                        <label className="block text-xs font-semibold mb-1" style={{ color: 'hsl(var(--foreground))', fontFamily: 'var(--font-sans)' }}>Email</label>
                        <input type="email" value={provEmail} onChange={(e) => setProvEmail(e.target.value)} required
                          className="w-full px-3 py-2 text-sm rounded-lg border outline-none"
                          style={{ background: 'hsl(var(--background))', borderColor: 'hsl(var(--border))', color: 'hsl(var(--foreground))', fontFamily: 'var(--font-sans)' }} />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold mb-1" style={{ color: 'hsl(var(--foreground))', fontFamily: 'var(--font-sans)' }}>Account Currency</label>
                        <div className="flex gap-2">
                          {(['USD', 'EUR'] as const).map((c) => (
                            <button key={c} type="button" onClick={() => setProvCurrency(c)}
                              className="flex-1 py-2 text-sm font-semibold rounded-lg border transition-colors"
                              style={{
                                background: provCurrency === c ? 'hsl(var(--primary))' : 'hsl(var(--background))',
                                color: provCurrency === c ? 'hsl(var(--primary-foreground))' : 'hsl(var(--foreground))',
                                borderColor: provCurrency === c ? 'transparent' : 'hsl(var(--border))',
                                fontFamily: 'var(--font-sans)',
                              }}>
                              {c === 'USD' ? '$ USD' : '€ EUR'}
                            </button>
                          ))}
                        </div>
                      </div>
                      <div>
                        <label className="block text-xs font-semibold mb-1" style={{ color: 'hsl(var(--foreground))', fontFamily: 'var(--font-sans)' }}>Temporary Password</label>
                        <input type="password" value={provPassword} onChange={(e) => setProvPassword(e.target.value)} required minLength={12}
                          placeholder="Min. 12 characters"
                          className="w-full px-3 py-2 text-sm rounded-lg border outline-none"
                          style={{ background: 'hsl(var(--background))', borderColor: 'hsl(var(--border))', color: 'hsl(var(--foreground))', fontFamily: 'var(--font-sans)' }} />
                      </div>
                      {provStatus === 'error' && (
                        <p className="text-xs text-destructive" style={{ fontFamily: 'var(--font-sans)' }}>{provMsg}</p>
                      )}
                      <button type="submit" disabled={provStatus === 'loading'}
                        className="w-full py-2.5 rounded-lg text-sm font-semibold"
                        style={{ background: 'hsl(var(--primary))', color: 'hsl(var(--primary-foreground))', fontFamily: 'var(--font-sans)', opacity: provStatus === 'loading' ? 0.7 : 1 }}>
                        {provStatus === 'loading' ? 'Creating…' : 'Create Login & Bank Accounts'}
                      </button>
                    </form>
                  </div>
                )}

                {selected.status === 'approved' && !selected.customerId && !showProvision && (
                  <div className="px-5 pb-5">
                    <button onClick={() => setShowProvision(true)}
                      className="w-full py-2.5 rounded-lg text-sm font-semibold inline-flex items-center justify-center gap-2"
                      style={{ background: 'hsl(var(--primary))', color: 'hsl(var(--primary-foreground))', fontFamily: 'var(--font-sans)' }}>
                      <UserPlus size={15} />
                      Create Login & Bank Accounts
                    </button>
                  </div>
                )}

                {selected.customerId && (
                  <div className="px-5 pb-5">
                    <p className="text-xs text-center py-2 rounded-lg font-semibold" style={{ background: 'hsl(var(--status-success-bg) / 0.12)', color: 'hsl(var(--status-success))', fontFamily: 'var(--font-sans)' }}>
                      ✓ Login and bank accounts provisioned
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
