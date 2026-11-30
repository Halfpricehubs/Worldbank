import { Helmet } from '@dr.pogodin/react-helmet';
import { Link } from 'react-router';
import { motion } from 'motion/react';
import { ChevronRight, TrendingUp, Wallet, Smartphone, RefreshCw } from 'lucide-react';
import { savings_accounts } from 'virtual:content';

const fadeUp = { hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: 'easeOut' as const } } };
const benefitIcons = [TrendingUp, Wallet, Smartphone, RefreshCw];

export default function SavingsAccountsPage() {
  return (
    <>
      <Helmet>
        <title>Savings Accounts — Bank of World</title>
        <meta name="description" content="Open a Bank of World savings account with competitive rates, no minimum balance and full digital banking access." />
        <link rel="canonical" href="https://bankof.world/savings-accounts" />
        <meta property="og:title" content="Savings Accounts — Bank of World" />
        <meta property="og:description" content="Open a Bank of World savings account with competitive rates, no minimum balance and full digital banking access." />
        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://bankof.world/savings-accounts" />
        <meta property="og:image" content="https://bankof.world/og-image.svg" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:image" content="https://bankof.world/og-image.svg" />
        <script type="application/ld+json">{JSON.stringify({
          '@context': 'https://schema.org',
          '@type': 'WebPage',
          '@id': 'https://bankof.world/savings-accounts#webpage',
          name: 'Savings Accounts — Bank of World',
          url: 'https://bankof.world/savings-accounts',
          isPartOf: { '@id': 'https://bankof.world/#website' },
          about: { '@id': 'https://bankof.world/#organization' },
        }).replace(/</g, '\u003c')}</script>
      </Helmet>
      <main>
        <section className="bg-primary py-20 md:py-28 relative overflow-hidden">
          <div className="absolute inset-0 pointer-events-none" style={{ backgroundImage: 'radial-gradient(ellipse 70% 60% at 60% 50%, hsl(var(--accent) / 0.07) 0%, transparent 70%)' }} />
          <div className="max-w-screen-xl mx-auto px-4 md:px-8 relative z-10">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: 'easeOut' as const }} className="max-w-2xl">
              <p className="text-xs font-semibold tracking-widest uppercase mb-4 text-accent" style={{ fontFamily: 'var(--font-sans)' }}><span>{savings_accounts.hero.eyebrow}</span></p>
              <h1 className="text-4xl md:text-5xl font-bold text-primary-foreground mb-5" style={{ fontFamily: 'var(--font-heading)', letterSpacing: '-0.02em' }}><span>{savings_accounts.hero.headline}</span></h1>
              <p className="text-base md:text-lg leading-relaxed" style={{ color: 'hsl(var(--bow-white-75))', fontFamily: 'var(--font-sans)' }}><span>{savings_accounts.hero.description}</span></p>
            </motion.div>
          </div>
        </section>
        <section className="bg-background py-20">
          <div className="max-w-screen-xl mx-auto px-4 md:px-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {savings_accounts.benefits.map((benefit, i) => {
                const Icon = benefitIcons[i] ?? TrendingUp;
                return (
                  <motion.div key={benefit.id} initial="hidden" whileInView="visible" viewport={{ once: true }}
                    variants={{ ...fadeUp, visible: { ...fadeUp.visible, transition: { ...fadeUp.visible.transition, delay: i * 0.1 } } }}
                    className="flex gap-5 p-7 rounded-lg bg-muted">
                    <div className="w-11 h-11 rounded flex items-center justify-center shrink-0" style={{ background: 'hsl(var(--background))' }}>
                      <Icon size={20} style={{ color: 'hsl(var(--accent))' }} />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold mb-2" style={{ fontFamily: 'var(--font-heading)', color: 'hsl(var(--primary))' }}><span>{benefit.title}</span></h3>
                      <p className="text-sm leading-relaxed" style={{ color: 'hsl(var(--muted-foreground))', fontFamily: 'var(--font-sans)' }}><span>{benefit.description}</span></p>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </section>
        <section className="bg-primary py-20">
          <div className="max-w-screen-xl mx-auto px-4 md:px-8 text-center">
            <h2 className="text-3xl md:text-4xl font-bold text-primary-foreground mb-4" style={{ fontFamily: 'var(--font-heading)' }}><span>{savings_accounts.cta_headline}</span></h2>
            <p className="text-base mb-8 max-w-xl mx-auto" style={{ color: 'hsl(var(--bow-white-75))', fontFamily: 'var(--font-sans)' }}><span>{savings_accounts.cta_description}</span></p>
            <Link to="/open-account" className="inline-flex items-center gap-2 px-8 py-3.5 text-sm font-semibold rounded bg-accent text-primary transition-opacity hover:opacity-90" style={{ fontFamily: 'var(--font-sans)', letterSpacing: '0.06em' }}>
              <span>{savings_accounts.cta_button}</span><ChevronRight size={16} />
            </Link>
          </div>
        </section>
      </main>
    </>
  );
}
