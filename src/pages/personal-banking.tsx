import { Helmet } from '@dr.pogodin/react-helmet';
import { Link } from 'react-router';
import { motion } from 'motion/react';
import { ChevronRight, ArrowRight, ShieldCheck, Clock, DollarSign, Headphones } from 'lucide-react';
import { personal_banking } from 'virtual:content';

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.55, ease: 'easeOut' as const } },
};

const benefitIcons = [DollarSign, Clock, ShieldCheck, Headphones];

export default function PersonalBankingPage() {
  return (
    <>
      <Helmet>
        <title>Personal Banking — Bank of World</title>
        <meta name="description" content="Explore Bank of World personal banking — checking accounts, savings accounts, debit cards, money transfers and personal loans with no hidden fees." />
        <link rel="canonical" href="https://bankof.world/personal-banking" />
        <meta property="og:title" content="Personal Banking — Bank of World" />
        <meta property="og:description" content="Explore Bank of World personal banking — checking accounts, savings accounts, debit cards, money transfers and personal loans with no hidden fees." />
        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://bankof.world/personal-banking" />
        <meta property="og:image" content="https://bankof.world/og-image.svg" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:image" content="https://bankof.world/og-image.svg" />
        <script type="application/ld+json">{JSON.stringify({
          '@context': 'https://schema.org',
          '@type': 'WebPage',
          '@id': 'https://bankof.world/personal-banking#webpage',
          name: 'Personal Banking — Bank of World',
          url: 'https://bankof.world/personal-banking',
          isPartOf: { '@id': 'https://bankof.world/#website' },
          about: { '@id': 'https://bankof.world/#organization' },
        }).replace(/</g, '\u003c')}</script>
      </Helmet>
      <main>

        {/* ── Hero ── */}
        <section className="bg-primary py-24 md:py-32 relative overflow-hidden">
          <div
            className="absolute inset-0 pointer-events-none"
            style={{ backgroundImage: 'radial-gradient(ellipse 80% 70% at 65% 50%, hsl(var(--accent) / 0.08) 0%, transparent 65%)' }}
          />
          <div className="max-w-screen-xl mx-auto px-4 md:px-8 relative z-10">
            <motion.div
              initial={{ opacity: 0, y: 28 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, ease: 'easeOut' as const }}
              className="max-w-2xl"
            >
              <p
                className="text-xs font-semibold tracking-widest uppercase mb-5"
                style={{ color: 'hsl(var(--accent))', fontFamily: 'var(--font-sans)' }}
              >
                <span>{personal_banking.hero.eyebrow}</span>
              </p>
              <h1
                className="text-4xl md:text-6xl font-bold text-primary-foreground mb-6 leading-tight"
                style={{ fontFamily: 'var(--font-heading)', letterSpacing: '-0.02em' }}
              >
                <span>{personal_banking.hero.headline}</span>
              </h1>
              <p
                className="text-base md:text-lg leading-relaxed mb-10 max-w-xl"
                style={{ color: 'hsl(var(--bow-white-75))', fontFamily: 'var(--font-sans)' }}
              >
                <span>{personal_banking.hero.description}</span>
              </p>
              <div className="flex flex-wrap gap-4">
                <Link
                  to="/open-account"
                  className="inline-flex items-center gap-2 px-8 py-3.5 text-sm font-semibold rounded bg-accent text-primary transition-opacity hover:opacity-90"
                  style={{ fontFamily: 'var(--font-sans)', letterSpacing: '0.06em' }}
                >
                  <span>{personal_banking.hero.primary_cta}</span>
                  <ChevronRight size={16} />
                </Link>
                <a
                  href="#products"
                  className="inline-flex items-center gap-2 px-8 py-3.5 text-sm font-semibold rounded border transition-opacity hover:opacity-80"
                  style={{ borderColor: 'hsl(var(--bow-white-30))', color: 'hsl(var(--bow-white-75))', fontFamily: 'var(--font-sans)', letterSpacing: '0.06em' }}
                >
                  <span>{personal_banking.hero.secondary_cta}</span>
                </a>
              </div>
            </motion.div>
          </div>
        </section>

        {/* ── Products ── */}
        <section id="products" className="bg-background py-24">
          <div className="max-w-screen-xl mx-auto px-4 md:px-8">
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={fadeUp}
              className="max-w-2xl mb-14"
            >
              <p
                className="text-xs font-semibold tracking-widest uppercase mb-3"
                style={{ color: 'hsl(var(--accent))', fontFamily: 'var(--font-sans)' }}
              >
                Our Products
              </p>
              <h2
                className="text-3xl md:text-4xl font-bold"
                style={{ fontFamily: 'var(--font-heading)', color: 'hsl(var(--primary))' }}
              >
                Everything You Need to Bank Better
              </h2>
            </motion.div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {personal_banking.products.map((product, i) => (
                <motion.div
                  key={product.id}
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true }}
                  variants={{
                    hidden: fadeUp.hidden,
                    visible: { ...fadeUp.visible, transition: { ...fadeUp.visible.transition, delay: i * 0.08 } },
                  }}
                  className="group flex flex-col p-8 rounded-lg bg-muted hover:bg-primary transition-colors duration-300"
                  style={{ borderTop: '3px solid hsl(var(--accent))' }}
                >
                  <p
                    className="text-xs font-semibold tracking-widest uppercase mb-3 group-hover:text-accent transition-colors"
                    style={{ color: 'hsl(var(--accent))', fontFamily: 'var(--font-sans)' }}
                  >
                    <span>{product.eyebrow}</span>
                  </p>
                  <h3
                    className="text-xl font-bold mb-3 group-hover:text-primary-foreground transition-colors"
                    style={{ fontFamily: 'var(--font-heading)', color: 'hsl(var(--primary))' }}
                  >
                    <span>{product.title}</span>
                  </h3>
                  <p
                    className="text-sm leading-relaxed mb-6 flex-1 group-hover:text-primary-foreground/75 transition-colors"
                    style={{ color: 'hsl(var(--muted-foreground))', fontFamily: 'var(--font-sans)' }}
                  >
                    <span>{product.description}</span>
                  </p>
                  <Link
                    to={product.link_href as '/checking-accounts' | '/savings-accounts' | '/debit-cards' | '/money-transfers' | '/loans'}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold group-hover:text-accent transition-colors"
                    style={{ color: 'hsl(var(--accent))', fontFamily: 'var(--font-sans)' }}
                  >
                    <span>{product.link_label}</span>
                    <ArrowRight size={14} className="transition-transform group-hover:translate-x-1" />
                  </Link>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* ── Photo + copy ── */}
        <section className="bg-muted py-24">
          <div className="max-w-screen-xl mx-auto px-4 md:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
              <motion.div
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                variants={fadeUp}
                className="order-2 lg:order-1"
              >
                <p
                  className="text-xs font-semibold tracking-widest uppercase mb-4"
                  style={{ color: 'hsl(var(--accent))', fontFamily: 'var(--font-sans)' }}
                >
                  <span>{personal_banking.photo_eyebrow}</span>
                </p>
                <h2
                  className="text-3xl md:text-4xl font-bold mb-5 leading-tight"
                  style={{ fontFamily: 'var(--font-heading)', color: 'hsl(var(--primary))', letterSpacing: '-0.01em' }}
                >
                  <span>{personal_banking.photo_headline}</span>
                </h2>
                <p
                  className="text-base leading-relaxed mb-8"
                  style={{ color: 'hsl(var(--muted-foreground))', fontFamily: 'var(--font-sans)' }}
                >
                  <span>{personal_banking.photo_description}</span>
                </p>
                <Link
                  to="/open-account"
                  className="inline-flex items-center gap-2 px-8 py-3.5 text-sm font-semibold rounded bg-primary text-primary-foreground transition-opacity hover:opacity-90"
                  style={{ fontFamily: 'var(--font-sans)', letterSpacing: '0.06em' }}
                >
                  <span>{personal_banking.photo_cta}</span>
                  <ChevronRight size={16} />
                </Link>
              </motion.div>
              <motion.div
                initial={{ opacity: 0, scale: 0.97 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.65, ease: 'easeOut' as const }}
                className="order-1 lg:order-2 rounded-xl overflow-hidden"
                style={{ aspectRatio: '4/3' }}
              >
                <img
                  src="/airo-assets/images/pages/personal-banking/hero"
                  alt="Person using Bank of World mobile banking app"
                  className="w-full h-full object-cover"
                  loading="lazy"
                  width={800}
                  height={600}
                />
              </motion.div>
            </div>
          </div>
        </section>

        {/* ── Benefits ── */}
        <section className="bg-background py-24">
          <div className="max-w-screen-xl mx-auto px-4 md:px-8">
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={fadeUp}
              className="text-center max-w-2xl mx-auto mb-14"
            >
              <p
                className="text-xs font-semibold tracking-widest uppercase mb-3"
                style={{ color: 'hsl(var(--accent))', fontFamily: 'var(--font-sans)' }}
              >
                <span>{personal_banking.benefits_eyebrow}</span>
              </p>
              <h2
                className="text-3xl md:text-4xl font-bold mb-4"
                style={{ fontFamily: 'var(--font-heading)', color: 'hsl(var(--primary))' }}
              >
                <span>{personal_banking.benefits_headline}</span>
              </h2>
              <p
                className="text-base leading-relaxed"
                style={{ color: 'hsl(var(--muted-foreground))', fontFamily: 'var(--font-sans)' }}
              >
                <span>{personal_banking.benefits_description}</span>
              </p>
            </motion.div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {personal_banking.benefits.map((benefit, i) => {
                const Icon = benefitIcons[i] ?? ShieldCheck;
                return (
                  <motion.div
                    key={benefit.id}
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true }}
                    variants={{
                      hidden: fadeUp.hidden,
                      visible: { ...fadeUp.visible, transition: { ...fadeUp.visible.transition, delay: i * 0.1 } },
                    }}
                    className="flex flex-col items-start p-7 rounded-lg bg-muted"
                  >
                    <div
                      className="w-11 h-11 rounded flex items-center justify-center mb-5"
                      style={{ background: 'hsl(var(--primary))' }}
                    >
                      <Icon size={20} style={{ color: 'hsl(var(--accent))' }} />
                    </div>
                    <h3
                      className="text-base font-semibold mb-2"
                      style={{ fontFamily: 'var(--font-heading)', color: 'hsl(var(--primary))' }}
                    >
                      <span>{benefit.title}</span>
                    </h3>
                    <p
                      className="text-sm leading-relaxed"
                      style={{ color: 'hsl(var(--muted-foreground))', fontFamily: 'var(--font-sans)' }}
                    >
                      <span>{benefit.description}</span>
                    </p>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </section>

        {/* ── CTA ── */}
        <section className="bg-primary py-24">
          <div className="max-w-screen-xl mx-auto px-4 md:px-8 text-center">
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={fadeUp}
            >
              <h2
                className="text-3xl md:text-4xl font-bold text-primary-foreground mb-4"
                style={{ fontFamily: 'var(--font-heading)' }}
              >
                <span>{personal_banking.cta_headline}</span>
              </h2>
              <p
                className="text-base mb-10 max-w-xl mx-auto"
                style={{ color: 'hsl(var(--bow-white-75))', fontFamily: 'var(--font-sans)' }}
              >
                <span>{personal_banking.cta_description}</span>
              </p>
              <div className="flex flex-wrap justify-center gap-4">
                <Link
                  to="/open-account"
                  className="inline-flex items-center gap-2 px-8 py-3.5 text-sm font-semibold rounded bg-accent text-primary transition-opacity hover:opacity-90"
                  style={{ fontFamily: 'var(--font-sans)', letterSpacing: '0.06em' }}
                >
                  <span>{personal_banking.cta_button}</span>
                  <ChevronRight size={16} />
                </Link>
                <Link
                  to="/contact"
                  className="inline-flex items-center gap-2 px-8 py-3.5 text-sm font-semibold rounded border transition-opacity hover:opacity-80"
                  style={{ borderColor: 'hsl(var(--bow-white-30))', color: 'hsl(var(--bow-white-75))', fontFamily: 'var(--font-sans)', letterSpacing: '0.06em' }}
                >
                  Talk to Us
                </Link>
              </div>
            </motion.div>
          </div>
        </section>

      </main>
    </>
  );
}
