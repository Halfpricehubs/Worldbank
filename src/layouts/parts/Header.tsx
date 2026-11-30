import { useState } from 'react';
import { Link } from 'react-router';
import { Menu, X } from 'lucide-react';

const navLinks = [
  { label: 'Home', href: '/' },
  { label: 'Personal Banking', href: '/personal-banking' },
  { label: 'Business Banking', href: '/business-banking' },
  { label: 'Checking Accounts', href: '/checking-accounts' },
  { label: 'Savings Accounts', href: '/savings-accounts' },
  { label: 'Debit Cards', href: '/debit-cards' },
  { label: 'Money Transfers', href: '/money-transfers' },
  { label: 'Loans', href: '/loans' },
  { label: 'About Us', href: '/about' },
  { label: 'Contact Us', href: '/contact' },
];

export default function Header() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header
      className="bg-primary"
      style={{ borderBottom: '1px solid hsl(var(--bow-gold-subtle))' }}
    >
      <div className="max-w-screen-xl mx-auto px-4 md:px-8">
        <div className="flex items-center justify-between h-16 md:h-20">
          {/* Logo */}
          <Link to="/" className="flex items-center shrink-0">
            <img
              src="/airo-assets/images/logo/horizontal/dark"
              alt="Bank of World"
              className="block h-auto max-h-10 md:max-h-12 w-auto max-w-[200px] object-contain self-center"
            />
          </Link>

          {/* Desktop nav */}
          <nav aria-label="Main navigation" className="hidden lg:flex items-center overflow-x-auto">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                to={link.href}
                className="whitespace-nowrap px-3 py-2 text-xs font-medium text-primary-foreground/80 hover:text-primary-foreground transition-colors duration-200 relative group"
                style={{ fontFamily: 'var(--font-sans)' }}
              >
                {link.label}
                <span
                  className="absolute bottom-0 left-3 right-3 h-px scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left bg-accent"
                />
              </Link>
            ))}
          </nav>

          {/* CTA buttons */}
          <div className="hidden lg:flex items-center gap-3 shrink-0 ml-4">
            <Link
              to="/login"
              className="px-4 py-2 text-xs font-semibold rounded transition-colors duration-200 text-accent"
              style={{
                border: '1px solid hsl(var(--accent))',
                fontFamily: 'var(--font-sans)',
                letterSpacing: '0.08em',
              }}
            >
              SIGN IN
            </Link>
            <Link
              to="/open-account"
              className="px-4 py-2 text-xs font-semibold rounded transition-colors duration-200 bg-accent text-primary"
              style={{
                fontFamily: 'var(--font-sans)',
                letterSpacing: '0.08em',
              }}
            >
              OPEN AN ACCOUNT
            </Link>
          </div>

          {/* Mobile hamburger */}
          <button
            className="lg:hidden p-2 text-primary-foreground"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
          >
            {mobileOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div
          className="lg:hidden bg-primary"
          style={{ borderTop: '1px solid hsl(var(--bow-gold-border))' }}
        >
          <nav aria-label="Mobile navigation" className="max-w-screen-xl mx-auto px-4 py-4 flex flex-col gap-1">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                to={link.href}
                onClick={() => setMobileOpen(false)}
                className="py-3 px-2 text-sm font-medium text-primary-foreground/80 hover:text-primary-foreground transition-colors"
                style={{
                  borderBottom: '1px solid hsl(var(--bow-white-08))',
                  fontFamily: 'var(--font-sans)',
                }}
              >
                {link.label}
              </Link>
            ))}
            <div className="flex flex-col gap-3 pt-4">
              <Link
                to="/login"
                onClick={() => setMobileOpen(false)}
                className="text-center py-3 text-sm font-semibold rounded text-accent"
                style={{
                  border: '1px solid hsl(var(--accent))',
                  fontFamily: 'var(--font-sans)',
                  letterSpacing: '0.08em',
                }}
              >
                SIGN IN
              </Link>
              <Link
                to="/open-account"
                onClick={() => setMobileOpen(false)}
                className="text-center py-3 text-sm font-semibold rounded bg-accent text-primary"
                style={{
                  fontFamily: 'var(--font-sans)',
                  letterSpacing: '0.08em',
                }}
              >
                OPEN AN ACCOUNT
              </Link>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
