import { useState } from 'react';
import { Helmet } from '@dr.pogodin/react-helmet';
import { Link } from 'react-router';
import { motion } from 'motion/react';
import { CheckCircle2 } from 'lucide-react';
import { open_account } from 'virtual:content';

const accountTypes = [
  { value: 'personal-checking', label: 'Personal Checking' },
  { value: 'personal-savings', label: 'Personal Savings' },
  { value: 'business-checking', label: 'Business Checking' },
  { value: 'business-savings', label: 'Business Savings' },
];

export default function OpenAccountPage() {
  const [form, setForm] = useState({ firstName: '', lastName: '', email: '', phone: '', accountType: '', ssn: '' });
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [applicationId, setApplicationId] = useState('');

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus('loading');
    try {
      const res = await fetch('/api/apply', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json() as { ok?: boolean; applicationId?: string };
      if (data.ok) {
        setApplicationId(data.applicationId ?? '');
        setStatus('success');
      } else {
        setStatus('error');
      }
    } catch {
      setStatus('error');
    }
  }

  return (
    <>
      <Helmet>
        <title>Open an Account — Bank of World</title>
        <meta name="description" content="Open a Bank of World checking or savings account online in 10–15 minutes. Personal and business accounts available." />
        <link rel="canonical" href="https://bankof.world/open-account" />
        <meta property="og:title" content="Open an Account — Bank of World" />
        <meta property="og:description" content="Open a Bank of World checking or savings account online in 10–15 minutes. Personal and business accounts available." />
        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://bankof.world/open-account" />
        <meta property="og:image" content="https://bankof.world/og-image.svg" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:image" content="https://bankof.world/og-image.svg" />
        <script type="application/ld+json">{JSON.stringify({
          '@context': 'https://schema.org',
          '@type': 'WebPage',
          '@id': 'https://bankof.world/open-account#webpage',
          name: 'Open an Account — Bank of World',
          url: 'https://bankof.world/open-account',
          isPartOf: { '@id': 'https://bankof.world/#website' },
          about: { '@id': 'https://bankof.world/#organization' },
        }).replace(/</g, '\u003c')}</script>
      </Helmet>
      <main className="bg-muted py-16 px-4">
        <div className="max-w-screen-xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
            {/* Left: benefits */}
            <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6, ease: 'easeOut' as const }} className="lg:col-span-1">
              <Link to="/" className="inline-block mb-8">
                <img src="/airo-assets/images/logo/horizontal" alt="Bank of World" className="h-auto max-h-10 w-auto max-w-[180px] object-contain" />
              </Link>
              <h2 className="text-2xl font-bold mb-4" style={{ fontFamily: 'var(--font-heading)', color: 'hsl(var(--primary))' }}><span>{open_account.why_headline}</span></h2>
              <div className="flex flex-col gap-4">
                {open_account.benefits.map((benefit) => (
                  <div key={benefit} className="flex items-start gap-3">
                    <CheckCircle2 size={16} className="mt-0.5 shrink-0" style={{ color: 'hsl(var(--accent))' }} />
                    <span className="text-sm" style={{ color: 'hsl(var(--foreground))', fontFamily: 'var(--font-sans)' }}>{benefit}</span>
                  </div>
                ))}
              </div>
            </motion.div>
            {/* Right: form */}
            <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.1, ease: 'easeOut' as const }} className="lg:col-span-2">
              <div className="bg-background rounded-lg p-8" style={{ border: '1px solid hsl(var(--border))' }}>
                <h1 className="text-2xl font-bold mb-2" style={{ fontFamily: 'var(--font-heading)', color: 'hsl(var(--primary))' }}><span>{open_account.headline}</span></h1>
                <p className="text-sm mb-8" style={{ color: 'hsl(var(--muted-foreground))', fontFamily: 'var(--font-sans)' }}><span>{open_account.subheadline}</span></p>
                {status === 'success' ? (
                  <div className="text-center py-10">
                    <CheckCircle2 size={48} className="mx-auto mb-4" style={{ color: 'hsl(var(--accent))' }} />
                    <h3 className="text-xl font-bold mb-2" style={{ fontFamily: 'var(--font-heading)', color: 'hsl(var(--primary))' }}><span>{open_account.success_headline}</span></h3>
                    <p className="text-sm mb-2" style={{ color: 'hsl(var(--muted-foreground))', fontFamily: 'var(--font-sans)' }}><span>{open_account.success_ref_label}</span></p>
                    <p className="text-lg font-bold mb-4 font-mono" style={{ color: 'hsl(var(--accent))' }}>{applicationId}</p>
                    <p className="text-sm" style={{ color: 'hsl(var(--muted-foreground))', fontFamily: 'var(--font-sans)' }}><span>{open_account.success_body}</span></p>
                  </div>
                ) : (
                  <form className="flex flex-col gap-5" onSubmit={handleSubmit}>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      {[
                        { id: 'firstName', label: 'First Name', placeholder: 'First name', key: 'firstName' as const },
                        { id: 'lastName', label: 'Last Name', placeholder: 'Last name', key: 'lastName' as const },
                      ].map(({ id, label, placeholder, key }) => (
                        <div key={id}>
                          <label htmlFor={id} className="block text-xs font-semibold mb-1.5" style={{ color: 'hsl(var(--foreground))', fontFamily: 'var(--font-sans)' }}>{label}</label>
                          <input id={id} type="text" value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                            className="w-full px-4 py-2.5 text-sm rounded border bg-background focus:outline-none focus:ring-2"
                            style={{ borderColor: 'hsl(var(--border))', fontFamily: 'var(--font-sans)' }} placeholder={placeholder} required />
                        </div>
                      ))}
                    </div>
                    {[
                      { id: 'email', label: 'Email Address', type: 'email', placeholder: 'your@email.com', key: 'email' as const },
                      { id: 'phone', label: 'Phone Number', type: 'tel', placeholder: '+1 (555) 000-0000', key: 'phone' as const },
                    ].map(({ id, label, type, placeholder, key }) => (
                      <div key={id}>
                        <label htmlFor={id} className="block text-xs font-semibold mb-1.5" style={{ color: 'hsl(var(--foreground))', fontFamily: 'var(--font-sans)' }}>{label}</label>
                        <input id={id} type={type} value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                          className="w-full px-4 py-2.5 text-sm rounded border bg-background focus:outline-none focus:ring-2"
                          style={{ borderColor: 'hsl(var(--border))', fontFamily: 'var(--font-sans)' }} placeholder={placeholder} required />
                      </div>
                    ))}
                    <div>
                      <label htmlFor="accountType" className="block text-xs font-semibold mb-1.5" style={{ color: 'hsl(var(--foreground))', fontFamily: 'var(--font-sans)' }}>Account Type</label>
                      <select id="accountType" value={form.accountType} onChange={(e) => setForm({ ...form, accountType: e.target.value })}
                        className="w-full px-4 py-2.5 text-sm rounded border bg-background focus:outline-none focus:ring-2"
                        style={{ borderColor: 'hsl(var(--border))', fontFamily: 'var(--font-sans)' }} required>
                        <option value="">Select account type</option>
                        {accountTypes.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
                      </select>
                    </div>
                    <div>
                      <label htmlFor="ssn" className="block text-xs font-semibold mb-1.5" style={{ color: 'hsl(var(--foreground))', fontFamily: 'var(--font-sans)' }}>Social Security Number / Tax ID</label>
                      <input id="ssn" type="password" value={form.ssn} onChange={(e) => setForm({ ...form, ssn: e.target.value })}
                        className="w-full px-4 py-2.5 text-sm rounded border bg-background focus:outline-none focus:ring-2"
                        style={{ borderColor: 'hsl(var(--border))', fontFamily: 'var(--font-sans)' }} placeholder="XXX-XX-XXXX" required />
                      <p className="text-xs mt-1" style={{ color: 'hsl(var(--muted-foreground))', fontFamily: 'var(--font-sans)' }}>Your SSN is encrypted and used only for identity verification.</p>
                    </div>
                    {status === 'error' && <p className="text-xs text-destructive" style={{ fontFamily: 'var(--font-sans)' }}>Something went wrong. Please try again or contact support.</p>}
                    <button type="submit" disabled={status === 'loading'}
                      className="w-full py-3 text-sm font-semibold rounded bg-accent text-primary transition-opacity hover:opacity-90 disabled:opacity-60"
                      style={{ fontFamily: 'var(--font-sans)', letterSpacing: '0.06em' }}>
                      {status === 'loading' ? 'SUBMITTING...' : open_account.submit_button}
                    </button>
                    <p className="text-xs text-center" style={{ color: 'hsl(var(--muted-foreground))', fontFamily: 'var(--font-sans)' }}>
                      <span>{open_account.already_have_account}</span> <Link to="/login" className="font-semibold" style={{ color: 'hsl(var(--accent))' }}><span>{open_account.sign_in_link}</span></Link>
                    </p>
                  </form>
                )}
              </div>
            </motion.div>
          </div>
        </div>
      </main>
    </>
  );
}
