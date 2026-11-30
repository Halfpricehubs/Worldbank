import { Link } from 'react-router';

const quickLinks = [
  { label: 'Home', href: '/' },
  { label: 'Personal Banking', href: '/personal-banking' },
  { label: 'Business Banking', href: '/business-banking' },
  { label: 'About Us', href: '/about' },
  { label: 'Contact Us', href: '/contact' },
];

const services = [
  { label: 'Checking Accounts', href: '/checking-accounts' },
  { label: 'Savings Accounts', href: '/savings-accounts' },
  { label: 'Money Transfers', href: '/money-transfers' },
  { label: 'Debit Cards', href: '/debit-cards' },
  { label: 'Loans', href: '/loans' },
];

export default function Footer() {
  return (
    <footer className="bg-primary">
      {/* Gold rule */}
      <div className="h-1 bg-accent" />

      <div className="max-w-screen-xl mx-auto px-4 md:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand column */}
          <div className="lg:col-span-1">
            <Link to="/" className="inline-block mb-5">
              <img
                src="/airo-assets/images/logo/horizontal/dark"
                alt="Bank of World"
                className="block h-auto max-h-10 w-auto max-w-[180px] object-contain"
              />
            </Link>
            <p
              className="text-sm leading-relaxed mb-4"
              style={{ color: 'hsl(var(--bow-white-60))', fontFamily: 'var(--font-sans)' }}
            >
              Banking Without Boundaries. A modern digital banking platform providing secure, accessible financial services for individuals and businesses worldwide.
            </p>
            <p className="text-xs text-accent" style={{ fontFamily: 'var(--font-sans)' }}>
              Equal Housing Lender
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4
              className="text-xs font-semibold mb-5 tracking-widest uppercase text-accent"
              style={{ fontFamily: 'var(--font-sans)' }}
            >
              Quick Links
            </h4>
            <ul className="flex flex-col gap-3">
              {quickLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    to={link.href}
                    className="text-sm transition-colors duration-200 hover:text-accent"
                    style={{ color: 'hsl(var(--bow-white-65))', fontFamily: 'var(--font-sans)' }}
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Services */}
          <div>
            <h4
              className="text-xs font-semibold mb-5 tracking-widest uppercase text-accent"
              style={{ fontFamily: 'var(--font-sans)' }}
            >
              Services
            </h4>
            <ul className="flex flex-col gap-3">
              {services.map((s) => (
                <li key={s.href}>
                  <Link
                    to={s.href}
                    className="text-sm transition-colors duration-200 hover:text-accent"
                    style={{ color: 'hsl(var(--bow-white-65))', fontFamily: 'var(--font-sans)' }}
                  >
                    {s.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4
              className="text-xs font-semibold mb-5 tracking-widest uppercase text-accent"
              style={{ fontFamily: 'var(--font-sans)' }}
            >
              Contact Us
            </h4>
            <div className="flex flex-col gap-4">
              <div>
                <p
                  className="text-xs mb-1"
                  style={{ color: 'hsl(var(--bow-white-40))', fontFamily: 'var(--font-sans)' }}
                >
                  Email
                </p>
                <a
                  href="mailto:Support@bowofficial.sbs"
                  className="text-sm hover:text-accent transition-colors"
                  style={{ color: 'hsl(var(--bow-white-75))', fontFamily: 'var(--font-sans)' }}
                >
                  Support@bowofficial.sbs
                </a>
              </div>
              <div>
                <p
                  className="text-xs mb-1"
                  style={{ color: 'hsl(var(--bow-white-40))', fontFamily: 'var(--font-sans)' }}
                >
                  Phone
                </p>
                <a
                  href="tel:+16692477696"
                  className="text-sm"
                  style={{ color: 'hsl(var(--bow-white-75))', fontFamily: 'var(--font-sans)' }}
                >
                  669-247-7696
                </a>
              </div>
              <div>
                <p
                  className="text-xs mb-1"
                  style={{ color: 'hsl(var(--bow-white-40))', fontFamily: 'var(--font-sans)' }}
                >
                  Support Hours
                </p>
                <p
                  className="text-sm"
                  style={{ color: 'hsl(var(--bow-white-75))', fontFamily: 'var(--font-sans)' }}
                >
                  Mon – Fri: 8:00 AM – 8:00 PM EST<br />
                  Sat: 9:00 AM – 5:00 PM EST
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div style={{ borderTop: '1px solid hsl(var(--bow-white-10))' }}>
        <div className="max-w-screen-xl mx-auto px-4 md:px-8 py-5 flex flex-col md:flex-row items-center justify-between gap-3">
          <p
            className="text-xs"
            style={{ color: 'hsl(var(--bow-white-40))', fontFamily: 'var(--font-sans)' }}
          >
            © {new Date().getFullYear()} Bank of World. All rights reserved.
          </p>
          <div className="flex items-center gap-6">
            {[
              { label: 'Privacy Policy', href: '/privacy-policy' },
              { label: 'Terms of Service', href: '/terms-of-service' },
              { label: 'Legal Notices', href: '/legal-notices' },
            ].map((item) => (
              <Link
                key={item.href}
                to={item.href}
                className="text-xs transition-colors hover:text-accent"
                style={{ color: 'hsl(var(--bow-white-40))', fontFamily: 'var(--font-sans)' }}
              >
                {item.label}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
