import { Helmet } from '@dr.pogodin/react-helmet';
import { Link } from 'react-router';
import { motion } from 'motion/react';
import { ChevronRight } from 'lucide-react';
import { about } from 'virtual:content';

const fadeUp = { hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: 'easeOut' as const } } };

export default function AboutPage() {
  return (
    <>
      <Helmet>
        <title>About Us — Bank of World</title>
        <meta name="description" content="Learn about Bank of World — our mission, values and commitment to providing modern digital banking services to customers worldwide." />
        <link rel="canonical" href="https://bankof.world/about" />
        <meta property="og:title" content="About Us — Bank of World" />
        <meta property="og:description" content="Learn about Bank of World — our mission, values and commitment to providing modern digital banking services to customers worldwide." />
        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://bankof.world/about" />
        <meta property="og:image" content="https://bankof.world/og-image.svg" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:image" content="https://bankof.world/og-image.svg" />
        <script type="application/ld+json">{JSON.stringify({
          '@context': 'https://schema.org',
          '@type': 'AboutPage',
          '@id': 'https://bankof.world/about#webpage',
          name: 'About Us — Bank of World',
          url: 'https://bankof.world/about',
          isPartOf: { '@id': 'https://bankof.world/#website' },
          about: { '@id': 'https://bankof.world/#organization' },
        }).replace(/</g, '\u003c')}</script>
      </Helmet>
      <main>
        <section className="bg-primary py-20 md:py-28 relative overflow-hidden">
          <div className="absolute inset-0 pointer-events-none" style={{ backgroundImage: 'radial-gradient(ellipse 70% 60% at 60% 50%, hsl(var(--accent) / 0.07) 0%, transparent 70%)' }} />
          <div className="max-w-screen-xl mx-auto px-4 md:px-8 relative z-10">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: 'easeOut' as const }} className="max-w-2xl">
              <p className="text-xs font-semibold tracking-widest uppercase mb-4 text-accent" style={{ fontFamily: 'var(--font-sans)' }}><span>{about.hero.eyebrow}</span></p>
              <h1 className="text-4xl md:text-5xl font-bold text-primary-foreground mb-5" style={{ fontFamily: 'var(--font-heading)', letterSpacing: '-0.02em' }}><span>{about.hero.headline}</span></h1>
              <p className="text-base md:text-lg leading-relaxed" style={{ color: 'hsl(var(--bow-white-75))', fontFamily: 'var(--font-sans)' }}><span>{about.hero.description}</span></p>
            </motion.div>
          </div>
        </section>
        <section className="bg-background py-20">
          <div className="max-w-screen-xl mx-auto px-4 md:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start mb-20">
              <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp}>
                <p className="text-xs font-semibold tracking-widest uppercase mb-3" style={{ color: 'hsl(var(--accent))', fontFamily: 'var(--font-sans)' }}>Our Mission</p>
                <h2 className="text-3xl font-bold mb-4" style={{ fontFamily: 'var(--font-heading)', color: 'hsl(var(--primary))' }}>Why We Exist</h2>
                <p className="text-base leading-relaxed" style={{ color: 'hsl(var(--muted-foreground))', fontFamily: 'var(--font-sans)' }}><span>{about.mission}</span></p>
              </motion.div>
              <div className="grid grid-cols-2 gap-6">
                {about.stats.map((stat, i) => (
                  <motion.div key={stat.id} initial="hidden" whileInView="visible" viewport={{ once: true }}
                    variants={{ ...fadeUp, visible: { ...fadeUp.visible, transition: { ...fadeUp.visible.transition, delay: i * 0.08 } } }}
                    className="p-6 rounded-lg bg-primary text-center">
                    <p className="text-3xl font-bold mb-1 text-accent" style={{ fontFamily: 'var(--font-heading)' }}><span>{stat.value}</span></p>
                    <p className="text-xs font-medium tracking-wide uppercase" style={{ color: 'hsl(var(--bow-white-65))', fontFamily: 'var(--font-sans)' }}><span>{stat.label}</span></p>
                  </motion.div>
                ))}
              </div>
            </div>
            <div>
              <h2 className="text-3xl font-bold mb-10 text-center" style={{ fontFamily: 'var(--font-heading)', color: 'hsl(var(--primary))' }}>Our Values</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {about.values.map((val, i) => (
                  <motion.div key={val.id} initial="hidden" whileInView="visible" viewport={{ once: true }}
                    variants={{ ...fadeUp, visible: { ...fadeUp.visible, transition: { ...fadeUp.visible.transition, delay: i * 0.08 } } }}
                    className="p-7 rounded-lg bg-muted" style={{ borderLeft: '3px solid hsl(var(--accent))' }}>
                    <h3 className="text-lg font-semibold mb-2" style={{ fontFamily: 'var(--font-heading)', color: 'hsl(var(--primary))' }}><span>{val.title}</span></h3>
                    <p className="text-sm leading-relaxed" style={{ color: 'hsl(var(--muted-foreground))', fontFamily: 'var(--font-sans)' }}><span>{val.description}</span></p>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>
        </section>
        <section className="bg-primary py-20">
          <div className="max-w-screen-xl mx-auto px-4 md:px-8 text-center">
            <h2 className="text-3xl md:text-4xl font-bold text-primary-foreground mb-4" style={{ fontFamily: 'var(--font-heading)' }}>Ready to Join Bank of World?</h2>
            <p className="text-base mb-8 max-w-xl mx-auto" style={{ color: 'hsl(var(--bow-white-75))', fontFamily: 'var(--font-sans)' }}>Open an account in minutes and experience banking without boundaries.</p>
            <Link to="/open-account" className="inline-flex items-center gap-2 px-8 py-3.5 text-sm font-semibold rounded bg-accent text-primary transition-opacity hover:opacity-90" style={{ fontFamily: 'var(--font-sans)', letterSpacing: '0.06em' }}>
              Open an Account<ChevronRight size={16} />
            </Link>
          </div>
        </section>
      </main>
    </>
  );
}
