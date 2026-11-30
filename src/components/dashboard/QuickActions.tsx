import { motion } from 'motion/react';
import { ArrowLeftRight, Receipt, FileText, Phone } from 'lucide-react';
import { Link, type To } from 'react-router';

interface QuickAction {
  label: string;
  description: string;
  icon: React.ComponentType<{ size?: number; style?: React.CSSProperties }>;
  href: string;
  internal: boolean;
}

const actions: QuickAction[] = [
  {
    label: 'Transfer Money',
    description: 'Move funds between accounts',
    icon: ArrowLeftRight,
    href: '/dashboard/transfers',
    internal: true,
  },
  {
    label: 'Pay Bills',
    description: 'Schedule bill payments',
    icon: Receipt,
    href: '/dashboard/bills',
    internal: true,
  },
  {
    label: 'View Statements',
    description: 'Download account statements',
    icon: FileText,
    href: '/dashboard/statements',
    internal: true,
  },
  {
    label: 'Contact Support',
    description: 'Speak with our team',
    icon: Phone,
    href: '/contact',
    internal: true,
  },
];

export default function QuickActions() {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
      {actions.map(({ label, description, icon: Icon, href, internal }, i) => {
        const content = (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.2 + i * 0.07, ease: 'easeOut' as const }}
            className="group flex flex-col items-center text-center gap-3 p-5 rounded-xl bg-muted hover:bg-primary transition-colors duration-250 cursor-pointer"
            style={{ border: '1px solid hsl(var(--border))' }}
          >
            <div
              className="w-11 h-11 rounded-lg flex items-center justify-center transition-colors group-hover:bg-accent/20"
              style={{ background: 'hsl(var(--primary) / 0.08)' }}
            >
              <Icon size={20} style={{ color: 'hsl(var(--primary))' }} />
            </div>
            <div>
              <p
                className="text-sm font-semibold group-hover:text-primary-foreground transition-colors"
                style={{ color: 'hsl(var(--foreground))', fontFamily: 'var(--font-sans)' }}
              >
                {label}
              </p>
              <p
                className="text-xs mt-0.5 group-hover:text-primary-foreground/70 transition-colors"
                style={{ color: 'hsl(var(--muted-foreground))', fontFamily: 'var(--font-sans)' }}
              >
                {description}
              </p>
            </div>
          </motion.div>
        );

        return (
          <Link key={label} to={href as To}>
            {content}
          </Link>
        );
      })}
    </div>
  );
}
