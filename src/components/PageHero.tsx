import { motion } from 'motion/react';

interface PageHeroProps {
  eyebrow: string;
  headline: string;
  description: string;
}

export default function PageHero({ eyebrow, headline, description }: PageHeroProps) {
  return (
    <section
      className="bg-primary py-20 md:py-28 relative overflow-hidden"
    >
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          backgroundImage: 'radial-gradient(ellipse 70% 60% at 60% 50%, hsl(var(--accent) / 0.07) 0%, transparent 70%)',
        }}
      />
      <div className="max-w-screen-xl mx-auto px-4 md:px-8 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: 'easeOut' as const }}
          className="max-w-2xl"
        >
          <p
            className="text-xs font-semibold tracking-widest uppercase mb-4 text-accent"
            style={{ fontFamily: 'var(--font-sans)' }}
          >
            {eyebrow}
          </p>
          <h1
            className="text-4xl md:text-5xl font-bold text-primary-foreground mb-5"
            style={{ fontFamily: 'var(--font-heading)', letterSpacing: '-0.02em' }}
          >
            {headline}
          </h1>
          <p
            className="text-base md:text-lg leading-relaxed"
            style={{ color: 'hsl(var(--bow-white-75))', fontFamily: 'var(--font-sans)' }}
          >
            {description}
          </p>
        </motion.div>
      </div>
    </section>
  );
}
