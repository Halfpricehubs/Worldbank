import { useState } from 'react';
import { Helmet } from '@dr.pogodin/react-helmet';
import { Link, useNavigate } from 'react-router';
import { ShieldCheck } from 'lucide-react';
import { authClient } from '@/lib/auth/auth-client';
import { admin_login } from 'virtual:content';

export default function AdminLoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'error'>('idle');
  const [errorMsg, setErrorMsg] = useState('');
  const navigate = useNavigate();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus('loading');
    setErrorMsg('');
    try {
      const result = await authClient.signIn.email({ email, password });
      if (result.error) {
        setErrorMsg(result.error.message ?? 'Invalid credentials.');
        setStatus('error');
        return;
      }
      // Verify admin status via dedicated endpoint
      const checkRes = await fetch('/api/admin/me');
      if (!checkRes.ok) {
        await authClient.signOut();
        setErrorMsg('Access denied. This portal is for administrators only.');
        setStatus('error');
        return;
      }
      void navigate('/admin');
    } catch {
      setErrorMsg('Unable to connect. Please try again.');
      setStatus('error');
    }
  }

  return (
    <>
      <Helmet>
        <title>Admin Login — Bank of World</title>
        <meta name="description" content="Secure login portal for Bank of World administrators. Authorized personnel only." />
        <meta name="robots" content="noindex" />
      </Helmet>
      <main className="min-h-screen flex items-center justify-center px-4 py-16" style={{ background: 'hsl(var(--muted))' }}>
        <div className="w-full max-w-md">
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-14 h-14 rounded-full mb-4" style={{ background: 'hsl(var(--primary))' }}>
              <ShieldCheck size={28} style={{ color: 'hsl(var(--accent))' }} />
            </div>
            <h1 className="text-2xl font-bold mb-1" style={{ fontFamily: 'var(--font-heading)', color: 'hsl(var(--primary))' }}>{admin_login.heading}</h1>
            <p className="text-sm" style={{ color: 'hsl(var(--muted-foreground))', fontFamily: 'var(--font-sans)' }}>
              {admin_login.subheading}
            </p>
          </div>

          <div className="rounded-xl p-8" style={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))' }}>
            <form onSubmit={(e) => { void handleSubmit(e); }} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold mb-1.5" style={{ color: 'hsl(var(--foreground))', fontFamily: 'var(--font-sans)' }}>{admin_login.emailLabel}</label>
                <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required
                  className="w-full px-3 py-2.5 text-sm rounded-lg border outline-none"
                  style={{ background: 'hsl(var(--background))', borderColor: 'hsl(var(--border))', color: 'hsl(var(--foreground))', fontFamily: 'var(--font-sans)' }} />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1.5" style={{ color: 'hsl(var(--foreground))', fontFamily: 'var(--font-sans)' }}>{admin_login.passwordLabel}</label>
                <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required
                  className="w-full px-3 py-2.5 text-sm rounded-lg border outline-none"
                  style={{ background: 'hsl(var(--background))', borderColor: 'hsl(var(--border))', color: 'hsl(var(--foreground))', fontFamily: 'var(--font-sans)' }} />
              </div>
              {status === 'error' && (
                <p className="text-xs text-destructive" style={{ fontFamily: 'var(--font-sans)' }}>{errorMsg}</p>
              )}
              <button type="submit" disabled={status === 'loading'}
                className="w-full py-3 rounded-lg text-sm font-semibold"
                style={{ background: 'hsl(var(--primary))', color: 'hsl(var(--primary-foreground))', fontFamily: 'var(--font-sans)', opacity: status === 'loading' ? 0.7 : 1 }}>
                {status === 'loading' ? admin_login.loadingLabel : admin_login.submitLabel}
              </button>
            </form>
            <p className="text-center text-xs mt-4" style={{ color: 'hsl(var(--muted-foreground))', fontFamily: 'var(--font-sans)' }}>
              {admin_login.setupPrompt}{' '}
              <Link to="/admin/setup" style={{ color: 'hsl(var(--primary))' }}>{admin_login.setupLink}</Link>
            </p>
          </div>
        </div>
      </main>
    </>
  );
}
