import { useState, useEffect } from 'react';
import { Helmet } from '@dr.pogodin/react-helmet';
import { Check, AlertTriangle } from 'lucide-react';
import DashboardSidebar from '@/components/dashboard/DashboardSidebar';
import { type DashboardData } from '@/lib/dashboard-types';
import { dashboard_settings } from 'virtual:content';

export default function DashboardSettingsPage() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [saved, setSaved] = useState(false);
  const [customerData, setCustomerData] = useState<DashboardData | null>(null);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [currentPw, setCurrentPw] = useState('');
  const [newPw, setNewPw] = useState('');
  const [confirmPw, setConfirmPw] = useState('');
  const [pwStatus, setPwStatus] = useState<'idle' | 'loading' | 'ok' | 'err'>('idle');
  const [pwMsg, setPwMsg] = useState('');
  const [notifications, setNotifications] = useState(
    dashboard_settings.notifications.map((n) => ({ ...n }))
  );

  useEffect(() => {
    fetch('/api/dashboard')
      .then((r) => r.json() as Promise<DashboardData>)
      .then((d) => {
        setCustomerData(d);
        const c = d.customer;
        setName(`${c.firstName} ${c.lastName}`);
        setEmail(c.email);
      })
      .catch(() => {});
  }, []);

  const handleSaveProfile = () => {
    setTimeout(() => setSaved(false), 2000);
  };

  const handleSavePassword = async () => {
    if (!currentPw || !newPw || !confirmPw) {
      setPwStatus('err'); setPwMsg('All password fields are required.'); return;
    }
    if (newPw !== confirmPw) {
      setPwStatus('err'); setPwMsg('New passwords do not match.'); return;
    }
    if (newPw.length < 8) {
      setPwStatus('err'); setPwMsg('New password must be at least 8 characters.'); return;
    }
    setPwStatus('loading');
    try {
      const res = await fetch('/api/dashboard/change-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ currentPassword: currentPw, newPassword: newPw }),
      });
      const json = await res.json() as { ok?: boolean; error?: string };
      if (res.ok && json.ok) {
        setPwStatus('ok'); setPwMsg('Password updated successfully.');
        setCurrentPw(''); setNewPw(''); setConfirmPw('');
        setTimeout(() => setPwStatus('idle'), 3000);
      } else {
        setPwStatus('err'); setPwMsg(json.error ?? 'Failed to update password.');
      }
    } catch {
      setPwStatus('err'); setPwMsg('Network error. Please try again.');
    }
  };

  const toggleNotification = (id: string) => {
    setNotifications((prev) => prev.map((n) => n.id === id ? { ...n, enabled: !n.enabled } : n));
  };

  return (
    <div className="flex h-screen overflow-hidden bg-muted">
      <Helmet>
        <title>Settings — Bank of World</title>
        <meta name="description" content="Manage your Bank of World profile, security settings, and notification preferences." />
        <meta name="robots" content="noindex" />
      </Helmet>

      <DashboardSidebar
        customerName={customerData ? `${customerData.customer.firstName} ${customerData.customer.lastName}` : name}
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
          <div>
            <h1 className="text-lg font-bold" style={{ color: 'hsl(var(--foreground))', fontFamily: 'var(--font-heading)' }}>
              {dashboard_settings.heading}
            </h1>
            <p className="text-xs" style={{ color: 'hsl(var(--muted-foreground))', fontFamily: 'var(--font-sans)' }}>
              {dashboard_settings.subheading}
            </p>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-6">
          <div className="max-w-xl space-y-6">

            {/* Profile */}
            <section className="rounded-xl border overflow-hidden" style={{ background: 'hsl(var(--card))', borderColor: 'hsl(var(--border))' }}>
              <div className="px-5 py-4 border-b" style={{ borderColor: 'hsl(var(--border))' }}>
                <p className="text-sm font-semibold" style={{ color: 'hsl(var(--foreground))', fontFamily: 'var(--font-sans)' }}>
                  {dashboard_settings.profileHeading}
                </p>
              </div>
              <div className="p-5 space-y-4">
                {[
                  { label: dashboard_settings.nameLabel, value: name, setter: setName },
                  { label: dashboard_settings.emailLabel, value: email, setter: setEmail },
                  { label: dashboard_settings.phoneLabel, value: phone, setter: setPhone },
                  { label: dashboard_settings.addressLabel, value: address, setter: setAddress },
                ].map(({ label, value, setter }) => (
                  <div key={label}>
                    <label className="block text-xs font-semibold mb-1.5" style={{ color: 'hsl(var(--foreground))', fontFamily: 'var(--font-sans)' }}>
                      {label}
                    </label>
                    <input
                      type="text"
                      value={value}
                      onChange={(e) => setter(e.target.value)}
                      className="w-full px-3 py-2.5 text-sm rounded-lg border outline-none"
                      style={{ background: 'hsl(var(--background))', borderColor: 'hsl(var(--border))', color: 'hsl(var(--foreground))', fontFamily: 'var(--font-sans)' }}
                    />
                  </div>
                ))}
                <button
                  onClick={handleSaveProfile}
                  className="flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold"
                  style={{ background: 'hsl(var(--primary))', color: 'hsl(var(--primary-foreground))', fontFamily: 'var(--font-sans)' }}
                >
                  {saved && <Check size={14} />}
                  {saved ? dashboard_settings.savedLabel : dashboard_settings.saveLabel}
                </button>
              </div>
            </section>

            {/* Security */}
            <section className="rounded-xl border overflow-hidden" style={{ background: 'hsl(var(--card))', borderColor: 'hsl(var(--border))' }}>
              <div className="px-5 py-4 border-b" style={{ borderColor: 'hsl(var(--border))' }}>
                <p className="text-sm font-semibold" style={{ color: 'hsl(var(--foreground))', fontFamily: 'var(--font-sans)' }}>
                  {dashboard_settings.securityHeading}
                </p>
              </div>
              <div className="p-5 space-y-4">
                <p className="text-xs font-semibold" style={{ color: 'hsl(var(--foreground))', fontFamily: 'var(--font-sans)' }}>
                  {dashboard_settings.changePasswordLabel}
                </p>
                {[
                  { label: dashboard_settings.currentPasswordLabel, value: currentPw, setter: setCurrentPw },
                  { label: dashboard_settings.newPasswordLabel, value: newPw, setter: setNewPw },
                  { label: dashboard_settings.confirmPasswordLabel, value: confirmPw, setter: setConfirmPw },
                ].map(({ label, value, setter }) => (
                  <div key={label}>
                    <label className="block text-xs font-semibold mb-1.5" style={{ color: 'hsl(var(--foreground))', fontFamily: 'var(--font-sans)' }}>
                      {label}
                    </label>
                    <input
                      type="password"
                      value={value}
                      onChange={(e) => setter(e.target.value)}
                      className="w-full px-3 py-2.5 text-sm rounded-lg border outline-none"
                      style={{ background: 'hsl(var(--background))', borderColor: 'hsl(var(--border))', color: 'hsl(var(--foreground))', fontFamily: 'var(--font-sans)' }}
                    />
                  </div>
                ))}
                <button
                  onClick={() => void handleSavePassword()}
                  disabled={pwStatus === 'loading'}
                  className="flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold disabled:opacity-60"
                  style={{ background: 'hsl(var(--primary))', color: 'hsl(var(--primary-foreground))', fontFamily: 'var(--font-sans)' }}
                >
                  {pwStatus === 'ok' && <Check size={14} />}
                  {pwStatus === 'loading' ? 'Updating…' : pwStatus === 'ok' ? dashboard_settings.savedLabel : dashboard_settings.updatePasswordLabel}
                </button>
                {(pwStatus === 'ok' || pwStatus === 'err') && (
                  <div className="flex items-center gap-2 text-xs px-3 py-2 rounded-lg font-medium"
                    style={{ background: pwStatus === 'ok' ? 'hsl(var(--status-success-bg) / 0.15)' : 'hsl(var(--status-danger-bg) / 0.15)', color: pwStatus === 'ok' ? 'hsl(var(--status-success))' : 'hsl(var(--status-danger))' }}>
                    {pwStatus === 'ok' ? <Check size={13} /> : <AlertTriangle size={13} />}
                    {pwMsg}
                  </div>
                )}
              </div>
            </section>

            {/* Notifications */}
            <section className="rounded-xl border overflow-hidden" style={{ background: 'hsl(var(--card))', borderColor: 'hsl(var(--border))' }}>
              <div className="px-5 py-4 border-b" style={{ borderColor: 'hsl(var(--border))' }}>
                <p className="text-sm font-semibold" style={{ color: 'hsl(var(--foreground))', fontFamily: 'var(--font-sans)' }}>
                  {dashboard_settings.notificationsHeading}
                </p>
              </div>
              <div className="divide-y" style={{ borderColor: 'hsl(var(--border))' }}>
                {notifications.map((n) => (
                  <div key={n.id} className="flex items-center justify-between px-5 py-4">
                    <div>
                      <p className="text-sm font-medium" style={{ color: 'hsl(var(--foreground))', fontFamily: 'var(--font-sans)' }}>{n.label}</p>
                      <p className="text-xs mt-0.5" style={{ color: 'hsl(var(--muted-foreground))', fontFamily: 'var(--font-sans)' }}>{n.description}</p>
                    </div>
                    <button
                      onClick={() => toggleNotification(n.id)}
                      className="relative w-10 h-5 rounded-full transition-colors shrink-0"
                      style={{ background: n.enabled ? 'hsl(var(--primary))' : 'hsl(var(--border))' }}
                      aria-label={`Toggle ${n.label}`}
                      role="switch"
                      aria-checked={n.enabled}
                    >
                      <span
                        className="absolute top-0.5 w-4 h-4 rounded-full transition-transform"
                        style={{
                          background: 'hsl(var(--primary-foreground))',
                          transform: n.enabled ? 'translateX(22px)' : 'translateX(2px)',
                        }}
                      />
                    </button>
                  </div>
                ))}
              </div>
            </section>

          </div>
        </main>
      </div>
    </div>
  );
}
