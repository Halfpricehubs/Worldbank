import { Helmet } from '@dr.pogodin/react-helmet';
import { Link } from 'react-router';
import { motion } from 'motion/react';
import { ChevronRight, CheckCircle2 } from 'lucide-react';
import { loans } from 'virtual:content';

const fadeUp = { hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: 'easeOut' as const } } };

export default function LoansPage() {
  return (
    <>
      <Helmet>
        <title>Loans — Bank of World</title>
        <meta name="description" content="Bank of World personal and business loans with competitive rates, flexible terms and a straightforward application process." />
        <link rel="canonical" href="https://bankof.world/loans" />
        <meta property="og:title" content="Loans — Bank of World" />
        <meta property="og:description" content="Bank of World personal and business loans with competitive rates, flexible terms and a straightforward application process." />
        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://bankof.world/loans" />
        <meta property="og:image" content="https://bankof.world/og-image.svg" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:image" content="https://bankof.world/og-image.svg" />
        <script type="application/ld+json">{JSON.stringify({
          '@context': 'https://schema.org',
          '@type': 'WebPage',
          '@id': 'https://bankof.world/loans#webpage',
          name: 'Loans — Bank of World',
          url: 'https://bankof.world/loans',
          isPartOf: { '@id': 'https://bankof.world/#website' },
          about: { '@id': 'https://bankof.world/#organization' },
        }).replace(/</g, '\u003c')}</script>
      </Helmet>
      <main>
        <section className="bg-primary py-20 md:py-28 relative overflow-hidden">
          <div className="absolute inset-0 pointer-events-none" style={{ backgroundImage: 'radial-gradient(ellipse 70% 60% at 60% 50%, hsl(var(--accent) / 0.07) 0%, transparent 70%)' }} />
          <div className="max-w-screen-xl mx-auto px-4 md:px-8 relative z-10">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: 'easeOut' as const }} className="max-w-2xl">
              <p className="text-xs font-semibold tracking-widest uppercase mb-4 text-accent" style={{ fontFamily: 'var(--font-sans)' }}><span>{loans.hero.eyebrow}</span></p>
              <h1 className="text-4xl md:text-5xl font-bold text-primary-foreground mb-5" style={{ fontFamily: 'var(--font-heading)', letterSpacing: '-0.02em' }}><span>{loans.hero.headline}</span></h1>
              <p className="text-base md:text-lg leading-relaxed" style={{ color: 'hsl(var(--bow-white-75))', fontFamily: 'var(--font-sans)' }}><span>{loans.hero.description}</span></p>
            </motion.div>
          </div>
        </section>
        <section className="bg-background py-20">
          <div className="max-w-screen-xl mx-auto px-4 md:px-8">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {loans.loan_types.map((loan, i) => (
                <motion.div key={loan.id} initial="hidden" whileInView="visible" viewport={{ once: true }}
                  variants={{ ...fadeUp, visible: { ...fadeUp.visible, transition: { ...fadeUp.visible.transition, delay: i * 0.1 } } }}
                  className="p-8 rounded-lg bg-muted" style={{ borderTop: '3px solid hsl(var(--accent))' }}>
                  <h3 className="text-xl font-semibold mb-3" style={{ fontFamily: 'var(--font-heading)', color: 'hsl(var(--primary))' }}><span>{loan.name}</span></h3>
                  <p className="text-sm leading-relaxed mb-5" style={{ color: 'hsl(var(--muted-foreground))', fontFamily: 'var(--font-sans)' }}><span>{loan.description}</span></p>
                  <ul className="flex flex-col gap-2">
                    {loan.features.map((feat) => (
                      <li key={feat} className="flex items-center gap-2">
                        <CheckCircle2 size={14} style={{ color: 'hsl(var(--accent))', flexShrink: 0 }} />
                        <span className="text-sm" style={{ color: 'hsl(var(--foreground))', fontFamily: 'var(--font-sans)' }}>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </motion.div>
              ))}
            </div>
          </div>
        </section>
        <section className="bg-primary py-20">
          <div className="max-w-screen-xl mx-auto px-4 md:px-8 text-center">
            <h2 className="text-3xl md:text-4xl font-bold text-primary-foreground mb-4" style={{ fontFamily: 'var(--font-heading)' }}><span>{loans.cta_headline}</span></h2>
            <p className="text-base mb-8 max-w-xl mx-auto" style={{ color: 'hsl(var(--bow-white-75))', fontFamily: 'var(--font-sans)' }}><span>{loans.cta_description}</span></p>
            <Link to="/open-account" className="inline-flex items-center gap-2 px-8 py-3.5 text-sm font-semibold rounded bg-accent text-primary transition-opacity hover:opacity-90" style={{ fontFamily: 'var(--font-sans)', letterSpacing: '0.06em' }}>
              <span>{loans.cta_button}</span><ChevronRight size={16} />
            </Link>
          </div>
        </section>
      </main>
    </>
  );
}
