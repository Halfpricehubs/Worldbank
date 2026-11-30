import { useState, useEffect } from 'react';
import { Helmet } from '@dr.pogodin/react-helmet';
import { Users, FileText, MessageSquare, DollarSign, Clock, AlertCircle } from 'lucide-react';
import { Link } from 'react-router';
import AdminSidebar from '@/components/admin/AdminSidebar';
import { admin_overview } from 'virtual:content';

interface LiveStats {
  totalCustomers: number;
  totalApplications: number;
  pendingApplications: number;
  unreadMessages: number;
  totalUsdAum: number;
}

interface RecentApp {
  id: number;
  applicationId: string;
  firstName: string;
  lastName: string;
  email: string;
  accountType: string;
  status: string;
  createdAt: string;
}

interface RecentMsg {
  id: string;
  name: string;
  email: string;
  subject: string;
  receivedAt: string;
  read: boolean;
}

function appStatusStyle(status: string): React.CSSProperties {
  if (status === 'approved') return { background: 'hsl(var(--status-success-bg) / 0.12)', color: 'hsl(var(--status-success))' };
  if (status === 'rejected') return { background: 'hsl(var(--status-danger-bg) / 0.12)', color: 'hsl(var(--status-danger))' };
  return { background: 'hsl(var(--accent) / 0.15)', color: 'hsl(var(--status-warning))' };
}

export default function AdminPage() {
  const [stats, setStats] = useState<LiveStats | null>(null);
  const [recentApps, setRecentApps] = useState<RecentApp[]>([]);
  const [recentMsgs, setRecentMsgs] = useState<RecentMsg[]>([]);

  useEffect(() => {
    Promise.all([
      fetch('/api/admin/stats').then((r) => r.json() as Promise<LiveStats & { ok: boolean }>),
      fetch('/api/admin/applications').then((r) => r.json() as Promise<{ ok: boolean; applications: RecentApp[] }>),
      fetch('/api/admin/messages').then((r) => r.json() as Promise<{ ok: boolean; messages: RecentMsg[] }>),
    ]).then(([s, a, m]) => {
      if (s.ok) setStats(s);
      if (a.ok) setRecentApps(a.applications.slice(0, 4));
      if (m.ok) setRecentMsgs(m.messages.slice(0, 4));
    }).catch(() => {});
  }, []);

  const fmt = (n: number) =>
    new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(n);

  const fmtDate = (iso: string) =>
    new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

  return (
    <div className="flex min-h-screen" style={{ background: 'hsl(var(--background))' }}>
      <Helmet>
        <title>Admin Overview — Bank of World</title>
        <meta name="description" content="Bank of World admin portal — overview of customers, applications, and messages." />
        <meta name="robots" content="noindex" />
      </Helmet>

      <AdminSidebar />

      <main className="flex-1 overflow-auto">
        <div className="px-6 py-5 border-b" style={{ background: 'hsl(var(--card))', borderColor: 'hsl(var(--border))' }}>
          <h1 className="text-xl font-bold" style={{ color: 'hsl(var(--foreground))', fontFamily: 'var(--font-heading)' }}>
            {admin_overview.heading}
          </h1>
          <p className="text-sm mt-0.5" style={{ color: 'hsl(var(--muted-foreground))', fontFamily: 'var(--font-sans)' }}>
            {admin_overview.subheading}
          </p>
        </div>

        <div className="p-6 space-y-8">
          {/* Stats grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* AUM */}
            <div className="rounded-xl p-5 border lg:col-span-2" style={{ background: 'hsl(var(--primary))', borderColor: 'transparent' }}>
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs font-medium mb-1" style={{ color: 'hsl(var(--accent))', fontFamily: 'var(--font-sans)' }}>
                    {admin_overview.stats.depositsLabel}
                  </p>
                  <p className="text-3xl font-bold" style={{ color: 'hsl(var(--primary-foreground))', fontFamily: 'var(--font-heading)' }}>
                    {stats ? fmt(stats.totalUsdAum) : '—'}
                  </p>
                  <p className="text-xs mt-1" style={{ color: 'hsl(var(--primary-foreground) / 0.6)', fontFamily: 'var(--font-sans)' }}>
                    {admin_overview.stats.depositsSub}
                  </p>
                </div>
                <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ background: 'hsl(var(--accent) / 0.2)' }}>
                  <DollarSign size={20} style={{ color: 'hsl(var(--accent))' }} />
                </div>
              </div>
            </div>

            {/* Customers */}
            <div className="rounded-xl p-5 border" style={{ background: 'hsl(var(--card))', borderColor: 'hsl(var(--border))' }}>
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs font-medium mb-1" style={{ color: 'hsl(var(--muted-foreground))', fontFamily: 'var(--font-sans)' }}>
                    {admin_overview.stats.customersLabel}
                  </p>
                  <p className="text-2xl font-bold" style={{ color: 'hsl(var(--foreground))', fontFamily: 'var(--font-heading)' }}>
                    {stats ? String(stats.totalCustomers) : '—'}
                  </p>
                  <p className="text-xs mt-1" style={{ color: 'hsl(var(--muted-foreground))', fontFamily: 'var(--font-sans)' }}>
                    {admin_overview.stats.customersSub}
                  </p>
                </div>
                <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ background: 'hsl(var(--primary) / 0.08)' }}>
                  <Users size={20} style={{ color: 'hsl(var(--primary))' }} />
                </div>
              </div>
            </div>

            {/* Pending applications */}
            <div className="rounded-xl p-5 border" style={{ background: 'hsl(var(--card))', borderColor: 'hsl(var(--border))' }}>
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs font-medium mb-1" style={{ color: 'hsl(var(--muted-foreground))', fontFamily: 'var(--font-sans)' }}>
                    {admin_overview.stats.pendingLabel}
                  </p>
                  <p className="text-2xl font-bold" style={{ color: 'hsl(var(--foreground))', fontFamily: 'var(--font-heading)' }}>
                    {stats ? String(stats.pendingApplications) : '—'}
                  </p>
                  <p className="text-xs mt-1" style={{ color: 'hsl(var(--muted-foreground))', fontFamily: 'var(--font-sans)' }}>
                    <span>{stats ? String(stats.totalApplications) : '—'}</span>
                    <span> total applications</span>
                  </p>
                </div>
                <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ background: 'hsl(var(--primary) / 0.08)' }}>
                  <Clock size={20} style={{ color: 'hsl(var(--primary))' }} />
                </div>
              </div>
            </div>

            {/* Unread messages */}
            <div className="rounded-xl p-5 border" style={{ background: 'hsl(var(--card))', borderColor: 'hsl(var(--border))' }}>
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs font-medium mb-1" style={{ color: 'hsl(var(--muted-foreground))', fontFamily: 'var(--font-sans)' }}>
                    {admin_overview.stats.messagesLabel}
                  </p>
                  <p className="text-2xl font-bold" style={{ color: 'hsl(var(--foreground))', fontFamily: 'var(--font-heading)' }}>
                    {stats ? String(stats.unreadMessages) : '—'}
                  </p>
                  <p className="text-xs mt-1" style={{ color: 'hsl(var(--muted-foreground))', fontFamily: 'var(--font-sans)' }}>
                    unread messages
                  </p>
                </div>
                <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ background: 'hsl(var(--primary) / 0.08)' }}>
                  <MessageSquare size={20} style={{ color: 'hsl(var(--primary))' }} />
                </div>
              </div>
            </div>

            {/* Applications */}
            <div className="rounded-xl p-5 border" style={{ background: 'hsl(var(--card))', borderColor: 'hsl(var(--border))' }}>
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs font-medium mb-1" style={{ color: 'hsl(var(--muted-foreground))', fontFamily: 'var(--font-sans)' }}>
                    {admin_overview.stats.applicationsLabel}
                  </p>
                  <p className="text-2xl font-bold" style={{ color: 'hsl(var(--foreground))', fontFamily: 'var(--font-heading)' }}>
                    {stats ? String(stats.totalApplications) : '—'}
                  </p>
                  <p className="text-xs mt-1" style={{ color: 'hsl(var(--muted-foreground))', fontFamily: 'var(--font-sans)' }}>
                    {admin_overview.stats.applicationsLabel}
                  </p>
                </div>
                <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ background: 'hsl(var(--primary) / 0.08)' }}>
                  <FileText size={20} style={{ color: 'hsl(var(--primary))' }} />
                </div>
              </div>
            </div>
          </div>

          {/* Recent activity */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Recent applications */}
            <div className="rounded-xl border overflow-hidden" style={{ background: 'hsl(var(--card))', borderColor: 'hsl(var(--border))' }}>
              <div className="flex items-center justify-between px-5 py-4 border-b" style={{ borderColor: 'hsl(var(--border))' }}>
                <p className="text-sm font-semibold" style={{ color: 'hsl(var(--foreground))', fontFamily: 'var(--font-sans)' }}>Recent Applications</p>
                <Link to="/admin/applications" className="text-xs font-semibold" style={{ color: 'hsl(var(--primary))', fontFamily: 'var(--font-sans)' }}>View all</Link>
              </div>
              {recentApps.length === 0 && (
                <p className="px-5 py-6 text-sm" style={{ color: 'hsl(var(--muted-foreground))', fontFamily: 'var(--font-sans)' }}>No applications yet.</p>
              )}
              {recentApps.map((app) => (
                <div key={app.applicationId} className="flex items-center justify-between px-5 py-3.5 border-b" style={{ borderColor: 'hsl(var(--border))' }}>
                  <div>
                    <p className="text-sm font-medium" style={{ color: 'hsl(var(--foreground))', fontFamily: 'var(--font-sans)' }}>{app.firstName} {app.lastName}</p>
                    <p className="text-xs" style={{ color: 'hsl(var(--muted-foreground))', fontFamily: 'var(--font-sans)' }}>{app.accountType} · {fmtDate(app.createdAt)}</p>
                  </div>
                  <span className="text-xs font-semibold px-2.5 py-1 rounded-full capitalize" style={appStatusStyle(app.status)}>{app.status}</span>
                </div>
              ))}
            </div>

            {/* Recent messages */}
            <div className="rounded-xl border overflow-hidden" style={{ background: 'hsl(var(--card))', borderColor: 'hsl(var(--border))' }}>
              <div className="flex items-center justify-between px-5 py-4 border-b" style={{ borderColor: 'hsl(var(--border))' }}>
                <p className="text-sm font-semibold" style={{ color: 'hsl(var(--foreground))', fontFamily: 'var(--font-sans)' }}>Recent Messages</p>
                <Link to="/admin/messages" className="text-xs font-semibold" style={{ color: 'hsl(var(--primary))', fontFamily: 'var(--font-sans)' }}>View all</Link>
              </div>
              {recentMsgs.length === 0 && (
                <p className="px-5 py-6 text-sm" style={{ color: 'hsl(var(--muted-foreground))', fontFamily: 'var(--font-sans)' }}>No messages yet.</p>
              )}
              {recentMsgs.map((msg) => (
                <div key={msg.id} className="flex items-center justify-between px-5 py-3.5 border-b" style={{ borderColor: 'hsl(var(--border))' }}>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      {!msg.read && <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ background: 'hsl(var(--primary))' }} />}
                      <p className={`text-sm truncate ${msg.read ? '' : 'font-semibold'}`} style={{ color: 'hsl(var(--foreground))', fontFamily: 'var(--font-sans)' }}>{msg.name}</p>
                    </div>
                    <p className="text-xs truncate" style={{ color: 'hsl(var(--muted-foreground))', fontFamily: 'var(--font-sans)' }}>{msg.subject}</p>
                  </div>
                  <p className="text-xs shrink-0 ml-3" style={{ color: 'hsl(var(--muted-foreground))', fontFamily: 'var(--font-sans)' }}>{fmtDate(msg.receivedAt)}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Quick actions */}
          <div className="rounded-xl border p-5" style={{ background: 'hsl(var(--card))', borderColor: 'hsl(var(--border))' }}>
            <p className="text-sm font-semibold mb-4" style={{ color: 'hsl(var(--foreground))', fontFamily: 'var(--font-sans)' }}>Quick Actions</p>
            <div className="flex flex-wrap gap-3">
              {[
                { label: 'Review Applications', href: '/admin/applications', icon: FileText },
                { label: 'View Customers', href: '/admin/customers', icon: Users },
                { label: 'Read Messages', href: '/admin/messages', icon: MessageSquare },
              ].map(({ label, href, icon: Icon }) => (
                <Link
                  key={href}
                  to={href}
                  className="flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold border transition-colors"
                  style={{ borderColor: 'hsl(var(--border))', color: 'hsl(var(--foreground))', fontFamily: 'var(--font-sans)' }}
                >
                  <Icon size={15} style={{ color: 'hsl(var(--primary))' }} />
                  {label}
                </Link>
              ))}
            </div>
          </div>

          {/* Compliance notice */}
          <div className="rounded-xl border p-5 flex gap-3" style={{ background: 'hsl(var(--accent) / 0.06)', borderColor: 'hsl(var(--accent) / 0.3)' }}>
            <AlertCircle size={18} className="shrink-0 mt-0.5" style={{ color: 'hsl(var(--accent))' }} />
            <div>
              <p className="text-sm font-semibold" style={{ color: 'hsl(var(--foreground))', fontFamily: 'var(--font-sans)' }}>Compliance Reminder</p>
              <p className="text-xs mt-0.5" style={{ color: 'hsl(var(--muted-foreground))', fontFamily: 'var(--font-sans)' }}>
                All customer data is subject to banking regulations. Ensure all provisioning actions comply with KYC/AML requirements. Pending applications should be reviewed within 2 business days.
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
