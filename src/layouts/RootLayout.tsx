import { Helmet } from '@dr.pogodin/react-helmet';
import { type ReactElement } from 'react';
import { ScrollRestoration, useLocation } from 'react-router';

import HomepageSameAsJsonLd from '@/components/HomepageSameAsJsonLd';
import Footer from '@/layouts/parts/Footer';
import Header from '@/layouts/parts/Header';
import Website from '@/layouts/Website';

/**
 * Root layout component that wraps all pages with consistent header and footer.
 *
 * To customize the header or footer, directly edit the Header.tsx and Footer.tsx
 * files in the layouts/parts directory.
 *
 * Site-wide <title> and <meta> live in the <Helmet> below. Individual pages can
 * override them by rendering their own <Helmet> — last-mounted wins.
 *
 * Routes that start with /dashboard render without the shared header/footer so
 * the dashboard can supply its own full-screen chrome.
 */
interface RootLayoutProps {
  children: ReactElement;
}

// Paths that opt out of the shared header/footer shell
const SHELL_FREE_PREFIXES = ['/dashboard', '/admin'];

export default function RootLayout({ children }: RootLayoutProps) {
  const { pathname } = useLocation();
  const shellFree = SHELL_FREE_PREFIXES.some((prefix) => pathname.startsWith(prefix));

  if (shellFree) {
    return (
      <>
        <Helmet>
          <title>Bank of World</title>
        </Helmet>
        <ScrollRestoration />
        {children}
      </>
    );
  }

  return (
    <Website>
      <Helmet>
        <title>Bank of World</title>
        <meta name="description" content="Bank of World" />
      </Helmet>
      <HomepageSameAsJsonLd />
      <ScrollRestoration />
      <Header />
      {children}
      <Footer />
    </Website>
  );
}
