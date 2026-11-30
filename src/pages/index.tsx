import { useState } from 'react';
import { Link } from 'react-router';
import { Helmet } from '@dr.pogodin/react-helmet';
import { motion } from 'motion/react';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import {
  User,
  Building2,
  Smartphone,
  ArrowLeftRight,
  CheckCircle2,
  Shield,
  Lock,
  Eye,
  ChevronRight,
} from 'lucide-react';
import DashboardMockup from '@/components/DashboardMockup';
import { home } from 'virtual:content';

const serviceIcons = [User, Building2, Smartphone, ArrowLeftRight];

// Stats rendered inline in the statistics section

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: 'easeOut' as const } },
};

export default function HomePage() {
  const [contactForm, setContactForm] = useState({ name: '', email: '', message: '' });

  return (
    <>
      <Helmet>
        <title>Bank of World — Banking Without Boundaries</title>
        <meta
          name="description"
          content="Bank of World offers personal and business banking, checking and savings accounts, money transfers, debit cards and loans. Banking Without Boundaries."
        />
        <link rel="canonical" href="https://bankof.world/" />
        <meta property="og:title" content="Bank of World — Banking Without Boundaries" />
        <meta property="og:description" content="Experience a modern approach to banking with convenient digital access, secure financial management and banking services designed around your everyday needs." />
        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://bankof.world/" />
        <meta property="og:image" content="https://bankof.world/og-image.svg" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:image" content="https://bankof.world/og-image.svg" />
        <script type="application/ld+json">{JSON.stringify({
          '@context': 'https://schema.org',
          '@graph': [
            {
              '@type': 'FinancialService',
              '@id': 'https://bankof.world/#organization',
              name: 'Bank of World',
              url: 'https://bankof.world',
              logo: 'https://bowofficial.sbs/bank-of-world-logo.svg',
              description: 'Bank of World offers personal and business banking, checking and savings accounts, money transfers, debit cards and loans.',
              sameAs: [],
            },
            {
              '@type': 'WebSite',
              '@id': 'https://bankof.world/#website',
              url: 'https://bankof.world',
              name: 'Bank of World',
              publisher: { '@id': 'https://bankof.world/#organization' },
            },
            {
              '@type': 'WebPage',
              '@id': 'https://bankof.world/#webpage',
              url: 'https://bankof.world',
              name: 'Bank of World — Banking Without Boundaries',
              isPartOf: { '@id': 'https://bankof.world/#website' },
              about: { '@id': 'https://bankof.world/#organization' },
            },
          ],
        }).replace(/</g, '\u003c')}</script>
      </Helmet>

      <main>
        {/* ── 1. HERO ── */}
        <section
          className="bg-primary relative overflow-hidden"
          style={{ minHeight: '88vh' }}
        >
          {/* Subtle background texture */}
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              backgroundImage: 'radial-gradient(ellipse 80% 60% at 70% 50%, hsl(var(--accent) / 0.06) 0%, transparent 70%)',
            }}
          />
          <div className="max-w-screen-xl mx-auto px-4 md:px-8 py-20 md:py-28 relative z-10">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
              {/* Left: copy */}
              <motion.div
                initial="hidden"
                animate="visible"
                variants={{ visible: { transition: { staggerChildren: 0.15 } } }}
              >
                <motion.p
                  variants={fadeUp}
                  className="text-xs font-semibold tracking-widest uppercase mb-4"
                  style={{ color: 'hsl(var(--accent))', fontFamily: 'var(--font-sans)' }}
                >
                  Banking Without Boundaries
                </motion.p>
                <motion.h1
                  variants={fadeUp}
                  className="text-4xl md:text-5xl lg:text-6xl font-bold leading-tight text-primary-foreground mb-6"
                  style={{ fontFamily: 'var(--font-heading)', letterSpacing: '-0.02em' }}
                >
                  {home.hero.headline}
                </motion.h1>
                <motion.p
                  variants={fadeUp}
                  className="text-base md:text-lg leading-relaxed mb-8 max-w-lg"
                  style={{ color: 'hsl(var(--bow-white-75))', fontFamily: 'var(--font-sans)' }}
                >
                  {home.hero.subheadline}
                </motion.p>
                <motion.div variants={fadeUp} className="flex flex-col sm:flex-row gap-4">
                  <Link
                    to="/open-account"
                    className="inline-flex items-center justify-center gap-2 px-7 py-3.5 text-sm font-semibold rounded transition-opacity hover:opacity-90 bg-accent text-primary"
                    style={{ fontFamily: 'var(--font-sans)', letterSpacing: '0.06em' }}
                  >
                    {home.hero.cta_primary}
                    <ChevronRight size={16} />
                  </Link>
                  <Link
                    to="/login"
                    className="inline-flex items-center justify-center gap-2 px-7 py-3.5 text-sm font-semibold rounded transition-colors text-primary-foreground"
                    style={{
                      border: '1px solid hsl(var(--bow-white-40))',
                      fontFamily: 'var(--font-sans)',
                      letterSpacing: '0.06em',
                    }}
                  >
                    {home.hero.cta_secondary}
                  </Link>
                </motion.div>
              </motion.div>

              {/* Right: dashboard mockup */}
              <motion.div
                initial={{ opacity: 0, x: 40 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.8, delay: 0.3, ease: 'easeOut' as const }}
                className="flex justify-center lg:justify-end"
              >
                <DashboardMockup compact />
              </motion.div>
            </div>
          </div>
        </section>

        {/* ── 2. SERVICES OVERVIEW ── */}
        <section className="bg-background py-20">
          {/* Gold rule */}
          <div className="max-w-screen-xl mx-auto px-4 md:px-8">
            <div
              className="h-px mb-12"
              style={{ background: 'hsl(var(--accent))' }}
            />
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
              {home.services.map((svc, i) => {
                const Icon = serviceIcons[i];
                return (
                  <motion.div
                    key={svc.id}
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true }}
                    variants={{ ...fadeUp, visible: { ...fadeUp.visible, transition: { ...fadeUp.visible.transition, delay: i * 0.1 } } }}
                  >
                    <div
                      className="w-10 h-10 rounded flex items-center justify-center mb-4"
                      style={{ background: 'hsl(var(--muted))' }}
                    >
                      <Icon size={18} style={{ color: 'hsl(var(--accent))' }} />
                    </div>
                    <h3
                      className="text-lg font-semibold mb-2"
                      style={{ fontFamily: 'var(--font-heading)', color: 'hsl(var(--primary))' }}
                    >
                      {svc.title}
                    </h3>
                    <p
                      className="text-sm leading-relaxed mb-3"
                      style={{ color: 'hsl(var(--muted-foreground))', fontFamily: 'var(--font-sans)' }}
                    >
                      {svc.description}
                    </p>
                    <Link
                      to="/personal-banking"
                      className="text-xs font-semibold tracking-wide uppercase transition-colors hover:opacity-80"
                      style={{ color: 'hsl(var(--accent))', fontFamily: 'var(--font-sans)' }}
                    >
                      Learn More →
                    </Link>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </section>

        {/* ── 3. PERSONAL BANKING ── */}
        <section className="bg-muted py-20">
          <div className="max-w-screen-xl mx-auto px-4 md:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
              <motion.div
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                variants={fadeUp}
                className="order-2 lg:order-1"
              >
                <img
                  src="/airo-assets/images/pages/home/personal-banking"
                  alt="Personal banking services"
                  className="rounded-lg w-full object-cover"
                  style={{ maxHeight: '420px' }}
                  loading="lazy"
                />
              </motion.div>
              <motion.div
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                variants={{ visible: { transition: { staggerChildren: 0.1 } } }}
                className="order-1 lg:order-2"
              >
                <motion.p
                  variants={fadeUp}
                  className="text-xs font-semibold tracking-widest uppercase mb-3"
                  style={{ color: 'hsl(var(--accent))', fontFamily: 'var(--font-sans)' }}
                >
                  Personal Banking
                </motion.p>
                <motion.h2
                  variants={fadeUp}
                  className="text-3xl md:text-4xl font-bold mb-4"
                  style={{ fontFamily: 'var(--font-heading)', color: 'hsl(var(--primary))' }}
                >
                  {home.personal_banking.headline}
                </motion.h2>
                <motion.p
                  variants={fadeUp}
                  className="text-base leading-relaxed mb-6"
                  style={{ color: 'hsl(var(--muted-foreground))', fontFamily: 'var(--font-sans)' }}
                >
                  {home.personal_banking.description}
                </motion.p>
                <motion.ul variants={fadeUp} className="flex flex-col gap-3 mb-8">
                  {home.personal_banking.features.map((feat) => (
                    <li key={feat} className="flex items-center gap-3">
                      <CheckCircle2 size={16} style={{ color: 'hsl(var(--accent))', flexShrink: 0 }} />
                      <span className="text-sm" style={{ color: 'hsl(var(--foreground))', fontFamily: 'var(--font-sans)' }}>
                        {feat}
                      </span>
                    </li>
                  ))}
                </motion.ul>
                <motion.div variants={fadeUp}>
                  <Link
                    to="/personal-banking"
                    className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold rounded bg-primary text-primary-foreground transition-opacity hover:opacity-90"
                    style={{ fontFamily: 'var(--font-sans)', letterSpacing: '0.04em' }}
                  >
                    {home.personal_banking.cta}
                    <ChevronRight size={16} />
                  </Link>
                </motion.div>
              </motion.div>
            </div>
          </div>
        </section>

        {/* ── 4. BUSINESS BANKING ── */}
        <section className="bg-background py-20">
          <div className="max-w-screen-xl mx-auto px-4 md:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
              <motion.div
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                variants={{ visible: { transition: { staggerChildren: 0.1 } } }}
              >
                <motion.p
                  variants={fadeUp}
                  className="text-xs font-semibold tracking-widest uppercase mb-3"
                  style={{ color: 'hsl(var(--accent))', fontFamily: 'var(--font-sans)' }}
                >
                  Business Banking
                </motion.p>
                <motion.h2
                  variants={fadeUp}
                  className="text-3xl md:text-4xl font-bold mb-4"
                  style={{ fontFamily: 'var(--font-heading)', color: 'hsl(var(--primary))' }}
                >
                  {home.business_banking.headline}
                </motion.h2>
                <motion.p
                  variants={fadeUp}
                  className="text-base leading-relaxed mb-6"
                  style={{ color: 'hsl(var(--muted-foreground))', fontFamily: 'var(--font-sans)' }}
                >
                  {home.business_banking.description}
                </motion.p>
                <motion.ul variants={fadeUp} className="flex flex-col gap-3 mb-8">
                  {home.business_banking.features.map((feat) => (
                    <li key={feat} className="flex items-center gap-3">
                      <CheckCircle2 size={16} style={{ color: 'hsl(var(--accent))', flexShrink: 0 }} />
                      <span className="text-sm" style={{ color: 'hsl(var(--foreground))', fontFamily: 'var(--font-sans)' }}>
                        {feat}
                      </span>
                    </li>
                  ))}
                </motion.ul>
                <motion.div variants={fadeUp}>
                  <Link
                    to="/business-banking"
                    className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold rounded bg-primary text-primary-foreground transition-opacity hover:opacity-90"
                    style={{ fontFamily: 'var(--font-sans)', letterSpacing: '0.04em' }}
                  >
                    {home.business_banking.cta}
                    <ChevronRight size={16} />
                  </Link>
                </motion.div>
              </motion.div>
              <motion.div
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                variants={fadeUp}
              >
                <img
                  src="/airo-assets/images/pages/home/business-banking"
                  alt="Business banking services"
                  className="rounded-lg w-full object-cover"
                  style={{ maxHeight: '420px' }}
                  loading="lazy"
                />
              </motion.div>
            </div>
          </div>
        </section>

        {/* ── 5. DIGITAL BANKING DASHBOARD PREVIEW ── */}
        <section className="bg-primary py-20">
          <div className="max-w-screen-xl mx-auto px-4 md:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
              <motion.div
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                variants={{ visible: { transition: { staggerChildren: 0.12 } } }}
              >
                <motion.p
                  variants={fadeUp}
                  className="text-xs font-semibold tracking-widest uppercase mb-3 text-accent"
                  style={{ fontFamily: 'var(--font-sans)' }}
                >
                  Digital Banking
                </motion.p>
                <motion.h2
                  variants={fadeUp}
                  className="text-3xl md:text-4xl font-bold mb-4 text-primary-foreground"
                  style={{ fontFamily: 'var(--font-heading)' }}
                >
                  {home.digital_section.headline}
                </motion.h2>
                <motion.p
                  variants={fadeUp}
                  className="text-base leading-relaxed mb-8"
                  style={{ color: 'hsl(var(--bow-white-75))', fontFamily: 'var(--font-sans)' }}
                >
                  {home.digital_section.description}
                </motion.p>
                <motion.div variants={fadeUp} className="flex flex-col gap-4">
                  {[
                    { icon: Smartphone, label: '24/7 Mobile & Online Access', desc: 'Manage your accounts from any device, at any time.' },
                    { icon: Eye, label: 'Real-Time Transaction Monitoring', desc: 'See every transaction as it happens with instant notifications.' },
                    { icon: Lock, label: 'Secure Account Management', desc: 'Industry-standard security protects every session and transaction.' },
                  ].map(({ icon: Icon, label, desc }) => (
                    <div key={label} className="flex items-start gap-4">
                      <div
                        className="w-9 h-9 rounded flex items-center justify-center shrink-0 mt-0.5"
                        style={{ background: 'hsl(var(--bow-white-08))' }}
                      >
                        <Icon size={16} style={{ color: 'hsl(var(--accent))' }} />
                      </div>
                      <div>
                        <p
                          className="text-sm font-semibold text-primary-foreground mb-0.5"
                          style={{ fontFamily: 'var(--font-sans)' }}
                        >
                          {label}
                        </p>
                        <p
                          className="text-sm"
                          style={{ color: 'hsl(var(--bow-white-60))', fontFamily: 'var(--font-sans)' }}
                        >
                          {desc}
                        </p>
                      </div>
                    </div>
                  ))}
                </motion.div>
              </motion.div>
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.7, ease: 'easeOut' as const }}
                className="flex justify-center lg:justify-end"
              >
                <DashboardMockup />
              </motion.div>
            </div>
          </div>
        </section>

        {/* ── 6. SECURITY ── */}
        <section className="bg-muted py-20">
          <div className="max-w-screen-xl mx-auto px-4 md:px-8">
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={fadeUp}
              className="text-center mb-14"
            >
              <p
                className="text-xs font-semibold tracking-widest uppercase mb-3"
                style={{ color: 'hsl(var(--accent))', fontFamily: 'var(--font-sans)' }}
              >
                Security
              </p>
              <h2
                className="text-3xl md:text-4xl font-bold mb-4"
                style={{ fontFamily: 'var(--font-heading)', color: 'hsl(var(--primary))' }}
              >
                {home.security.headline}
              </h2>
              <p
                className="text-base max-w-xl mx-auto"
                style={{ color: 'hsl(var(--muted-foreground))', fontFamily: 'var(--font-sans)' }}
              >
                {home.security.description}
              </p>
            </motion.div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {home.security.pillars.map((pillar, i) => {
                const icons = [Lock, Shield, Eye];
                const Icon = icons[i];
                return (
                  <motion.div
                    key={pillar.id}
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true }}
                    variants={{ ...fadeUp, visible: { ...fadeUp.visible, transition: { ...fadeUp.visible.transition, delay: i * 0.12 } } }}
                    className="bg-background rounded-lg p-8"
                    style={{ borderTop: '3px solid hsl(var(--accent))' }}
                  >
                    <div
                      className="w-11 h-11 rounded flex items-center justify-center mb-5"
                      style={{ background: 'hsl(var(--muted))' }}
                    >
                      <Icon size={20} style={{ color: 'hsl(var(--primary))' }} />
                    </div>
                    <h3
                      className="text-lg font-semibold mb-3"
                      style={{ fontFamily: 'var(--font-heading)', color: 'hsl(var(--primary))' }}
                    >
                      {pillar.title}
                    </h3>
                    <p
                      className="text-sm leading-relaxed"
                      style={{ color: 'hsl(var(--muted-foreground))', fontFamily: 'var(--font-sans)' }}
                    >
                      {pillar.description}
                    </p>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </section>

        {/* ── 7. STATISTICS BAR ── */}
        <section className="bg-primary py-16">
          <div className="max-w-screen-xl mx-auto px-4 md:px-8">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
              {home.stats.map((stat) => {
                return (
                  <div key={stat.id} className="text-center px-4">
                    <p
                      className="text-3xl md:text-4xl font-bold mb-1"
                      style={{ color: 'hsl(var(--accent))', fontFamily: 'var(--font-heading)' }}
                    >
                      <span>{stat.value}</span>
                    </p>
                    <p
                      className="text-sm font-medium tracking-wide uppercase"
                      style={{ color: 'hsl(var(--bow-white-65))', fontFamily: 'var(--font-sans)' }}
                    >
                      <span>{stat.label}</span>
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* ── 8. FAQ ── */}
        <section className="bg-background py-20">
          <div className="max-w-screen-xl mx-auto px-4 md:px-8">
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={fadeUp}
              className="text-center mb-12"
            >
              <p
                className="text-xs font-semibold tracking-widest uppercase mb-3"
                style={{ color: 'hsl(var(--accent))', fontFamily: 'var(--font-sans)' }}
              >
                Frequently Asked Questions
              </p>
              <h2
                className="text-3xl md:text-4xl font-bold"
                style={{ fontFamily: 'var(--font-heading)', color: 'hsl(var(--primary))' }}
              >
                Common Questions
              </h2>
            </motion.div>
            <div className="max-w-3xl mx-auto">
              <Accordion type="single" collapsible className="flex flex-col gap-2">
                {home.faq.map((item, idx) => (
                  <AccordionItem
                    key={item.id}
                    value={`faq-${idx}`}
                    className="rounded-lg px-6"
                    style={{ border: '1px solid hsl(var(--border))' }}
                  >
                    <AccordionTrigger
                      className="text-sm font-semibold text-left py-5 hover:no-underline"
                      style={{ color: 'hsl(var(--primary))', fontFamily: 'var(--font-sans)' }}
                    >
                      <span>{item.question}</span>
                    </AccordionTrigger>
                    <AccordionContent
                      className="text-sm leading-relaxed pb-5"
                      style={{ color: 'hsl(var(--muted-foreground))', fontFamily: 'var(--font-sans)' }}
                    >
                      <span>{item.answer}</span>
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </div>
          </div>
        </section>

        {/* ── 9. CONTACT / SUPPORT ── */}
        <section className="bg-muted py-20">
          <div className="max-w-screen-xl mx-auto px-4 md:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
              {/* Left: contact info */}
              <motion.div
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                variants={{ visible: { transition: { staggerChildren: 0.1 } } }}
              >
                <motion.p
                  variants={fadeUp}
                  className="text-xs font-semibold tracking-widest uppercase mb-3"
                  style={{ color: 'hsl(var(--accent))', fontFamily: 'var(--font-sans)' }}
                >
                  Customer Support
                </motion.p>
                <motion.h2
                  variants={fadeUp}
                  className="text-3xl md:text-4xl font-bold mb-4"
                  style={{ fontFamily: 'var(--font-heading)', color: 'hsl(var(--primary))' }}
                >
                  {home.contact.headline}
                </motion.h2>
                <motion.p
                  variants={fadeUp}
                  className="text-base leading-relaxed mb-8"
                  style={{ color: 'hsl(var(--muted-foreground))', fontFamily: 'var(--font-sans)' }}
                >
                  {home.contact.description}
                </motion.p>
                <motion.div variants={fadeUp} className="flex flex-col gap-5">
                  <div
                    className="flex items-start gap-4 p-5 bg-background rounded-lg"
                    style={{ border: '1px solid hsl(var(--border))' }}
                  >
                    <div
                      className="w-9 h-9 rounded flex items-center justify-center shrink-0"
                      style={{ background: 'hsl(var(--muted))' }}
                    >
                      <span className="text-base">✉</span>
                    </div>
                    <div>
                      <p className="text-xs font-semibold mb-1" style={{ color: 'hsl(var(--muted-foreground))', fontFamily: 'var(--font-sans)' }}>Email</p>
                      <a
                        href="mailto:Support@bowofficial.sbs"
                        className="text-sm font-medium hover:opacity-80 transition-opacity"
                        style={{ color: 'hsl(var(--primary))', fontFamily: 'var(--font-sans)' }}
                      >
                        {home.contact.email}
                      </a>
                    </div>
                  </div>
                  <div
                    className="flex items-start gap-4 p-5 bg-background rounded-lg"
                    style={{ border: '1px solid hsl(var(--border))' }}
                  >
                    <div
                      className="w-9 h-9 rounded flex items-center justify-center shrink-0"
                      style={{ background: 'hsl(var(--muted))' }}
                    >
                      <span className="text-base">📞</span>
                    </div>
                    <div>
                      <p className="text-xs font-semibold mb-1" style={{ color: 'hsl(var(--muted-foreground))', fontFamily: 'var(--font-sans)' }}>Phone</p>
                      <a
                        href="tel:+16692477696"
                        className="text-sm font-medium hover:opacity-80 transition-opacity"
                        style={{ color: 'hsl(var(--primary))', fontFamily: 'var(--font-sans)' }}
                      >
                        {home.contact.phone}
                      </a>
                    </div>
                  </div>
                  <div
                    className="flex items-start gap-4 p-5 bg-background rounded-lg"
                    style={{ border: '1px solid hsl(var(--border))' }}
                  >
                    <div
                      className="w-9 h-9 rounded flex items-center justify-center shrink-0"
                      style={{ background: 'hsl(var(--muted))' }}
                    >
                      <span className="text-base">🕐</span>
                    </div>
                    <div>
                      <p className="text-xs font-semibold mb-1" style={{ color: 'hsl(var(--muted-foreground))', fontFamily: 'var(--font-sans)' }}>Support Hours</p>
                      <p
                        className="text-sm"
                        style={{ color: 'hsl(var(--primary))', fontFamily: 'var(--font-sans)' }}
                      >
                        {home.contact.hours}
                      </p>
                    </div>
                  </div>
                </motion.div>
              </motion.div>

              {/* Right: contact form */}
              <motion.div
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                variants={fadeUp}
              >
                <div
                  className="bg-background rounded-lg p-8"
                  style={{ border: '1px solid hsl(var(--border))' }}
                >
                  <h3
                    className="text-xl font-semibold mb-6"
                    style={{ fontFamily: 'var(--font-heading)', color: 'hsl(var(--primary))' }}
                  >
                    Send Us a Message
                  </h3>
                  <form
                    className="flex flex-col gap-4"
                    onSubmit={(e) => e.preventDefault()}
                  >
                    <div>
                      <label
                        className="block text-xs font-semibold mb-1.5"
                        style={{ color: 'hsl(var(--foreground))', fontFamily: 'var(--font-sans)' }}
                      >
                        Full Name
                      </label>
                      <input
                        type="text"
                        value={contactForm.name}
                        onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
                        className="w-full px-4 py-2.5 text-sm rounded border bg-background focus:outline-none focus:ring-2"
                        style={{
                          borderColor: 'hsl(var(--border))',
                          fontFamily: 'var(--font-sans)',
                        }}
                        placeholder="Your full name"
                      />
                    </div>
                    <div>
                      <label
                        className="block text-xs font-semibold mb-1.5"
                        style={{ color: 'hsl(var(--foreground))', fontFamily: 'var(--font-sans)' }}
                      >
                        Email Address
                      </label>
                      <input
                        type="email"
                        value={contactForm.email}
                        onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                        className="w-full px-4 py-2.5 text-sm rounded border bg-background focus:outline-none focus:ring-2"
                        style={{
                          borderColor: 'hsl(var(--border))',
                          fontFamily: 'var(--font-sans)',
                        }}
                        placeholder="your@email.com"
                      />
                    </div>
                    <div>
                      <label
                        className="block text-xs font-semibold mb-1.5"
                        style={{ color: 'hsl(var(--foreground))', fontFamily: 'var(--font-sans)' }}
                      >
                        Message
                      </label>
                      <textarea
                        rows={4}
                        value={contactForm.message}
                        onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
                        className="w-full px-4 py-2.5 text-sm rounded border bg-background focus:outline-none focus:ring-2 resize-none"
                        style={{
                          borderColor: 'hsl(var(--border))',
                          fontFamily: 'var(--font-sans)',
                        }}
                        placeholder="How can we help you?"
                      />
                    </div>
                    <button
                      type="submit"
                      className="w-full py-3 text-sm font-semibold rounded bg-accent text-primary transition-opacity hover:opacity-90"
                      style={{ fontFamily: 'var(--font-sans)', letterSpacing: '0.06em' }}
                    >
                      SEND MESSAGE
                    </button>
                  </form>
                </div>
              </motion.div>
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
