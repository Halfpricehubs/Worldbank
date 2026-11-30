import { useState } from 'react';
import { Helmet } from '@dr.pogodin/react-helmet';
import { Link } from 'react-router';
import { ShieldCheck } from 'lucide-react';
import { admin_setup } from 'virtual:content';

export default function AdminSetupPage() {
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' });
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [msg, setMsg] = useState('');

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (form.password !== form.confirm) {
      setStatus('error');
      setMsg('Passwords do not match.');
      return;
    }
    setStatus('loading');
    setMsg('');
    try {
      const res = await fetch('/api/admin/setup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: form.name, email: form.email, password: form.password }),
      });
      const json = await res.json() as { ok?: boolean; message?: string; error?: string };
      if (res.ok && json.ok) {
        setStatus('success');
        setMsg(json.message ?? 'Admin account created.');
      } else {
        setStatus('error');
        setMsg(json.error ?? 'Setup failed.');
      }
    } catch {
      setStatus('error');
      setMsg('Network error. Please try again.');
    }
  }

  return (
    <>
      <Helmet>
        <title>Admin Setup — Bank of World</title>
        <meta name="description" content="One-time setup page to create the first Bank of World administrator account." />
        <meta name="robots" content="noindex" />
      </Helmet>
      <main className="min-h-screen flex items-center justify-center px-4 py-16" style={{ background: 'hsl(var(--muted))' }}>
        <div className="w-full max-w-md">
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-14 h-14 rounded-full mb-4" style={{ background: 'hsl(var(--primary))' }}>
              <ShieldCheck size={28} style={{ color: 'hsl(var(--accent))' }} />
            </div>
            <h1 className="text-2xl font-bold mb-1" style={{ fontFamily: 'var(--font-heading)', color: 'hsl(var(--primary))' }}>{admin_setup.heading}</h1>
            <p className="text-sm" style={{ color: 'hsl(var(--muted-foreground))', fontFamily: 'var(--font-sans)' }}>
              {admin_setup.subheading}
            </p>
          </div>

          {status === 'success' ? (
            <div className="rounded-xl p-8 text-center" style={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))' }}>
              <p className="text-sm font-semibold mb-4" style={{ color: 'hsl(var(--status-success))', fontFamily: 'var(--font-sans)' }}>{msg}</p>
                <Link to="/admin/login"
                  className="inline-block px-6 py-2.5 rounded-lg text-sm font-semibold"
                  style={{ background: 'hsl(var(--primary))', color: 'hsl(var(--primary-foreground))', fontFamily: 'var(--font-sans)' }}>
                  {admin_setup.successCta}
                </Link>
            </div>
          ) : (
            <div className="rounded-xl p-8" style={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))' }}>
              <form onSubmit={(e) => { void handleSubmit(e); }} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold mb-1.5" style={{ color: 'hsl(var(--foreground))', fontFamily: 'var(--font-sans)' }}>{admin_setup.nameLabel}</label>
                  <input type="text" value={form.name} onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))} required
                    className="w-full px-3 py-2.5 text-sm rounded-lg border outline-none"
                    style={{ background: 'hsl(var(--background))', borderColor: 'hsl(var(--border))', color: 'hsl(var(--foreground))', fontFamily: 'var(--font-sans)' }} />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1.5" style={{ color: 'hsl(var(--foreground))', fontFamily: 'var(--font-sans)' }}>{admin_setup.emailLabel}</label>
                  <input type="email" value={form.email} onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))} required
                    className="w-full px-3 py-2.5 text-sm rounded-lg border outline-none"
                    style={{ background: 'hsl(var(--background))', borderColor: 'hsl(var(--border))', color: 'hsl(var(--foreground))', fontFamily: 'var(--font-sans)' }} />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1.5" style={{ color: 'hsl(var(--foreground))', fontFamily: 'var(--font-sans)' }}>{admin_setup.passwordLabel}</label>
                  <input type="password" value={form.password} onChange={(e) => setForm((p) => ({ ...p, password: e.target.value }))} required minLength={8}
                    placeholder="Min. 8 characters"
                    className="w-full px-3 py-2.5 text-sm rounded-lg border outline-none"
                    style={{ background: 'hsl(var(--background))', borderColor: 'hsl(var(--border))', color: 'hsl(var(--foreground))', fontFamily: 'var(--font-sans)' }} />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1.5" style={{ color: 'hsl(var(--foreground))', fontFamily: 'var(--font-sans)' }}>{admin_setup.confirmLabel}</label>
                  <input type="password" value={form.confirm} onChange={(e) => setForm((p) => ({ ...p, confirm: e.target.value }))} required
                    className="w-full px-3 py-2.5 text-sm rounded-lg border outline-none"
                    style={{ background: 'hsl(var(--background))', borderColor: 'hsl(var(--border))', color: 'hsl(var(--foreground))', fontFamily: 'var(--font-sans)' }} />
                </div>
                {status === 'error' && (
                  <p className="text-xs text-destructive" style={{ fontFamily: 'var(--font-sans)' }}>{msg}</p>
                )}
                <button type="submit" disabled={status === 'loading'}
                  className="w-full py-3 rounded-lg text-sm font-semibold mt-2"
                  style={{ background: 'hsl(var(--primary))', color: 'hsl(var(--primary-foreground))', fontFamily: 'var(--font-sans)', opacity: status === 'loading' ? 0.7 : 1 }}>
                  {status === 'loading' ? admin_setup.loadingLabel : admin_setup.submitLabel}
                </button>
              </form>
            </div>
          )}
        </div>
      </main>
    </>
  );
}
