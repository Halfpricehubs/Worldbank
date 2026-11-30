import { useState } from 'react';
import { Helmet } from '@dr.pogodin/react-helmet';
import { motion } from 'motion/react';
import { contact } from 'virtual:content';

const fadeUp = { hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: 'easeOut' as const } } };

export default function ContactPage() {
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [status, setStatus] = useState<'idle' | 'sending' | 'success' | 'error'>('idle');

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus('sending');
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json() as { ok?: boolean; message?: string };
      if (data.ok) {
        setStatus('success');
        setForm({ name: '', email: '', subject: '', message: '' });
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
        <title>Contact Us — Bank of World</title>
        <meta name="description" content="Contact Bank of World customer support by email or phone. Available Monday through Friday 8 AM – 8 PM and Saturday 9 AM – 5 PM EST." />
        <link rel="canonical" href="https://bankof.world/contact" />
        <meta property="og:title" content="Contact Us — Bank of World" />
        <meta property="og:description" content="Contact Bank of World customer support by email or phone. Available Monday through Friday 8 AM – 8 PM and Saturday 9 AM – 5 PM EST." />
        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://bankof.world/contact" />
        <meta property="og:image" content="https://bankof.world/og-image.svg" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:image" content="https://bankof.world/og-image.svg" />
        <script type="application/ld+json">{JSON.stringify({
          '@context': 'https://schema.org',
          '@type': 'ContactPage',
          '@id': 'https://bankof.world/contact#webpage',
          name: 'Contact Us — Bank of World',
          url: 'https://bankof.world/contact',
          isPartOf: { '@id': 'https://bankof.world/#website' },
          about: { '@id': 'https://bankof.world/#organization' },
        }).replace(/</g, '\u003c')}</script>
      </Helmet>
      <main>
        <section className="bg-primary py-20 md:py-28 relative overflow-hidden">
          <div className="absolute inset-0 pointer-events-none" style={{ backgroundImage: 'radial-gradient(ellipse 70% 60% at 60% 50%, hsl(var(--accent) / 0.07) 0%, transparent 70%)' }} />
          <div className="max-w-screen-xl mx-auto px-4 md:px-8 relative z-10">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: 'easeOut' as const }} className="max-w-2xl">
              <p className="text-xs font-semibold tracking-widest uppercase mb-4 text-accent" style={{ fontFamily: 'var(--font-sans)' }}><span>{contact.hero.eyebrow}</span></p>
              <h1 className="text-4xl md:text-5xl font-bold text-primary-foreground mb-5" style={{ fontFamily: 'var(--font-heading)', letterSpacing: '-0.02em' }}><span>{contact.hero.headline}</span></h1>
              <p className="text-base md:text-lg leading-relaxed" style={{ color: 'hsl(var(--bow-white-75))', fontFamily: 'var(--font-sans)' }}><span>{contact.hero.description}</span></p>
            </motion.div>
          </div>
        </section>
        <section className="bg-background py-20">
          <div className="max-w-screen-xl mx-auto px-4 md:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
              <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={{ visible: { transition: { staggerChildren: 0.1 } } }}>
                <motion.p variants={fadeUp} className="text-xs font-semibold tracking-widest uppercase mb-3" style={{ color: 'hsl(var(--accent))', fontFamily: 'var(--font-sans)' }}>Get in Touch</motion.p>
                <motion.h2 variants={fadeUp} className="text-3xl font-bold mb-4" style={{ fontFamily: 'var(--font-heading)', color: 'hsl(var(--primary))' }}>Contact Information</motion.h2>
                <motion.p variants={fadeUp} className="text-base leading-relaxed mb-8" style={{ color: 'hsl(var(--muted-foreground))', fontFamily: 'var(--font-sans)' }}><span>{contact.form_description}</span></motion.p>
                <motion.div variants={fadeUp} className="flex flex-col gap-5">
                  {[
                    { label: 'Email', value: contact.email, href: `mailto:${contact.email}` },
                    { label: 'Phone', value: contact.phone, href: `tel:${contact.phone.replace(/[^+\d]/g, '')}` },
                  ].map(({ label, value, href }) => (
                    <div key={label} className="flex items-start gap-4 p-5 rounded-lg bg-muted" style={{ border: '1px solid hsl(var(--border))' }}>
                      <div className="w-9 h-9 rounded flex items-center justify-center shrink-0 bg-background">
                        <span className="text-base">{label === 'Email' ? '✉' : '📞'}</span>
                      </div>
                      <div>
                        <p className="text-xs font-semibold mb-1" style={{ color: 'hsl(var(--muted-foreground))', fontFamily: 'var(--font-sans)' }}>{label}</p>
                        <a href={href} className="text-sm font-medium hover:opacity-80 transition-opacity" style={{ color: 'hsl(var(--primary))', fontFamily: 'var(--font-sans)' }}>{value}</a>
                      </div>
                    </div>
                  ))}
                  <div className="flex items-start gap-4 p-5 rounded-lg bg-muted" style={{ border: '1px solid hsl(var(--border))' }}>
                    <div className="w-9 h-9 rounded flex items-center justify-center shrink-0 bg-background">
                      <span className="text-base">🕐</span>
                    </div>
                    <div>
                      <p className="text-xs font-semibold mb-1" style={{ color: 'hsl(var(--muted-foreground))', fontFamily: 'var(--font-sans)' }}>Support Hours</p>
                      <p className="text-sm" style={{ color: 'hsl(var(--primary))', fontFamily: 'var(--font-sans)' }}><span>{contact.hours_weekday}</span></p>
                      <p className="text-sm" style={{ color: 'hsl(var(--primary))', fontFamily: 'var(--font-sans)' }}><span>{contact.hours_weekend}</span></p>
                    </div>
                  </div>
                </motion.div>
              </motion.div>
              <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp}>
                <div className="bg-muted rounded-lg p-8" style={{ border: '1px solid hsl(var(--border))' }}>
                  <h3 className="text-xl font-semibold mb-2" style={{ fontFamily: 'var(--font-heading)', color: 'hsl(var(--primary))' }}><span>{contact.form_headline}</span></h3>
                  <p className="text-sm mb-6" style={{ color: 'hsl(var(--muted-foreground))', fontFamily: 'var(--font-sans)' }}><span>{contact.form_description}</span></p>
                  {status === 'success' ? (
                    <div className="p-5 rounded-lg text-center" style={{ background: 'hsl(var(--accent) / 0.1)', border: '1px solid hsl(var(--accent))' }}>
                      <p className="text-sm font-semibold" style={{ color: 'hsl(var(--primary))', fontFamily: 'var(--font-sans)' }}>Message sent successfully. We will be in touch shortly.</p>
                    </div>
                  ) : (
                    <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
                      {[
                        { id: 'name', label: 'Full Name', type: 'text', placeholder: 'Your full name', key: 'name' as const },
                        { id: 'email', label: 'Email Address', type: 'email', placeholder: 'your@email.com', key: 'email' as const },
                        { id: 'subject', label: 'Subject', type: 'text', placeholder: 'How can we help?', key: 'subject' as const },
                      ].map(({ id, label, type, placeholder, key }) => (
                        <div key={id}>
                          <label htmlFor={id} className="block text-xs font-semibold mb-1.5" style={{ color: 'hsl(var(--foreground))', fontFamily: 'var(--font-sans)' }}>{label}</label>
                          <input id={id} type={type} value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                            className="w-full px-4 py-2.5 text-sm rounded border bg-background focus:outline-none focus:ring-2"
                            style={{ borderColor: 'hsl(var(--border))', fontFamily: 'var(--font-sans)' }} placeholder={placeholder} required />
                        </div>
                      ))}
                      <div>
                        <label htmlFor="message" className="block text-xs font-semibold mb-1.5" style={{ color: 'hsl(var(--foreground))', fontFamily: 'var(--font-sans)' }}>Message</label>
                        <textarea id="message" rows={4} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })}
                          className="w-full px-4 py-2.5 text-sm rounded border bg-background focus:outline-none focus:ring-2 resize-none"
                          style={{ borderColor: 'hsl(var(--border))', fontFamily: 'var(--font-sans)' }} placeholder="Tell us more about your question..." required />
                      </div>
                      {status === 'error' && <p className="text-xs text-destructive" style={{ fontFamily: 'var(--font-sans)' }}>Something went wrong. Please try again.</p>}
                      <button type="submit" disabled={status === 'sending'}
                        className="w-full py-3 text-sm font-semibold rounded bg-accent text-primary transition-opacity hover:opacity-90 disabled:opacity-60"
                        style={{ fontFamily: 'var(--font-sans)', letterSpacing: '0.06em' }}>
                        {status === 'sending' ? 'SENDING...' : 'SEND MESSAGE'}
                      </button>
                    </form>
                  )}
                </div>
              </motion.div>
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
