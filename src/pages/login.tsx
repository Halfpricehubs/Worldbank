import { useState } from 'react';
import { Helmet } from '@dr.pogodin/react-helmet';
import { Link, useNavigate } from 'react-router';
import { motion } from 'motion/react';
import { Eye, EyeOff, Lock, User } from 'lucide-react';
import { login } from 'virtual:content';
import { authClient } from '@/lib/auth/auth-client';

export default function LoginPage() {
  const [form, setForm] = useState({ username: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [status, setStatus] = useState<'idle' | 'loading' | 'error'>('idle');
  const [errorMsg, setErrorMsg] = useState('');
  const navigate = useNavigate();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus('loading');
    setErrorMsg('');
    try {
      const result = await authClient.signIn.email({
        email: form.username,
        password: form.password,
      });
      if (result.error) {
        setErrorMsg(result.error.message ?? 'Invalid email or password.');
        setStatus('error');
      } else {
        void navigate('/dashboard');
      }
    } catch {
      setErrorMsg('Unable to connect. Please try again.');
      setStatus('error');
    }
  }

  return (
    <>
      <Helmet>
        <title>Sign In — Bank of World</title>
        <meta name="description" content="Sign in to your Bank of World online banking account to manage your finances, transfer money and view your statements." />
        <link rel="canonical" href="https://bankof.world/login" />
        <meta name="robots" content="noindex" />
      </Helmet>
      <main className="bg-muted min-h-[80vh] flex items-center justify-center py-16 px-4">
        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease: 'easeOut' as const }}
          className="w-full max-w-md">
          <div className="text-center mb-8">
            <Link to="/" className="inline-block mb-6">
              <img src="/airo-assets/images/logo/horizontal" alt="Bank of World" className="h-auto max-h-10 w-auto max-w-[180px] object-contain mx-auto" />
            </Link>
            <h1 className="text-2xl font-bold mb-2" style={{ fontFamily: 'var(--font-heading)', color: 'hsl(var(--primary))' }}><span>{login.headline}</span></h1>
            <p className="text-sm" style={{ color: 'hsl(var(--muted-foreground))', fontFamily: 'var(--font-sans)' }}><span>{login.subheadline}</span></p>
          </div>
          <div className="bg-background rounded-lg p-8" style={{ border: '1px solid hsl(var(--border))' }}>
            <form className="flex flex-col gap-5" onSubmit={handleSubmit}>
              <div>
                <label htmlFor="username" className="block text-xs font-semibold mb-1.5" style={{ color: 'hsl(var(--foreground))', fontFamily: 'var(--font-sans)' }}><span>{login.username_label}</span></label>
                <div className="relative">
                  <User size={16} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'hsl(var(--muted-foreground))' }} />
                  <input id="username" type="text" value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })}
                    className="w-full pl-10 pr-4 py-2.5 text-sm rounded border bg-background focus:outline-none focus:ring-2"
                    style={{ borderColor: 'hsl(var(--border))', fontFamily: 'var(--font-sans)' }} placeholder="Enter your username" required />
                </div>
              </div>
              <div>
                <label htmlFor="password" className="block text-xs font-semibold mb-1.5" style={{ color: 'hsl(var(--foreground))', fontFamily: 'var(--font-sans)' }}><span>{login.password_label}</span></label>
                <div className="relative">
                  <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'hsl(var(--muted-foreground))' }} />
                  <input id="password" type={showPassword ? 'text' : 'password'} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })}
                    className="w-full pl-10 pr-10 py-2.5 text-sm rounded border bg-background focus:outline-none focus:ring-2"
                    style={{ borderColor: 'hsl(var(--border))', fontFamily: 'var(--font-sans)' }} placeholder="Enter your password" required />
                  <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2" aria-label={showPassword ? 'Hide password' : 'Show password'}>
                    {showPassword ? <EyeOff size={16} style={{ color: 'hsl(var(--muted-foreground))' }} /> : <Eye size={16} style={{ color: 'hsl(var(--muted-foreground))' }} />}
                  </button>
                </div>
              </div>
              {status === 'error' && (
                <p className="text-xs text-destructive" style={{ fontFamily: 'var(--font-sans)' }}>{errorMsg || 'Invalid email or password. Please try again.'}</p>
              )}
              <button type="submit" disabled={status === 'loading'}
                className="w-full py-3 text-sm font-semibold rounded bg-primary text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-60"
                style={{ fontFamily: 'var(--font-sans)', letterSpacing: '0.06em' }}>
                {status === 'loading' ? 'SIGNING IN...' : login.submit_button}
              </button>
            </form>
            <div className="mt-6 pt-5 text-center" style={{ borderTop: '1px solid hsl(var(--border))' }}>
              <p className="text-sm" style={{ color: 'hsl(var(--muted-foreground))', fontFamily: 'var(--font-sans)' }}>
                <span>{login.no_account_text}</span>{' '}
                <Link to="/open-account" className="font-semibold hover:opacity-80 transition-opacity" style={{ color: 'hsl(var(--accent))' }}><span>{login.open_account_link}</span></Link>
              </p>
            </div>
          </div>
          <p className="text-center text-xs mt-6" style={{ color: 'hsl(var(--muted-foreground))', fontFamily: 'var(--font-sans)' }}>
            Need help? <Link to="/contact" className="hover:opacity-80" style={{ color: 'hsl(var(--primary))' }}>Contact Support</Link>
          </p>
        </motion.div>
      </main>
    </>
  );
}
