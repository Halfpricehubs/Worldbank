import { Link, useLocation } from 'react-router';
import {
  LayoutDashboard,
  CreditCard,
  ArrowLeftRight,
  FileText,
  PiggyBank,
  Settings,
  LogOut,
  X,
  Receipt,
} from 'lucide-react';

interface NavItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
}

const navItems: NavItem[] = [
  { label: 'Overview', href: '/dashboard', icon: LayoutDashboard },
  { label: 'Accounts', href: '/dashboard/accounts', icon: CreditCard },
  { label: 'Transfers', href: '/dashboard/transfers', icon: ArrowLeftRight },
  { label: 'Pay Bills', href: '/dashboard/bills', icon: Receipt },
  { label: 'Statements', href: '/dashboard/statements', icon: FileText },
  { label: 'Savings Goals', href: '/dashboard/savings', icon: PiggyBank },
  { label: 'Settings', href: '/dashboard/settings', icon: Settings },
];

interface Props {
  customerName: string;
  mobileOpen: boolean;
  onClose: () => void;
}

export default function DashboardSidebar({ customerName, mobileOpen, onClose }: Props) {
  const { pathname } = useLocation();

  return (
    <>
      {/* Mobile overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/50 lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      {/* Sidebar panel */}
      <aside
        className={`fixed top-0 left-0 z-40 h-full w-64 flex flex-col transition-transform duration-300 lg:translate-x-0 lg:static lg:z-auto ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
        style={{ background: 'hsl(var(--primary))' }}
        aria-label="Dashboard navigation"
      >
        {/* Logo + close */}
        <div
          className="flex items-center justify-between px-6 py-5"
          style={{ borderBottom: '1px solid hsl(var(--bow-white-10))' }}
        >
          <Link to="/" className="block">
            <img
              src="/airo-assets/images/logo/horizontal/dark"
              alt="Bank of World"
              className="h-auto max-h-8 w-auto max-w-[140px] object-contain"
            />
          </Link>
          <button
            onClick={onClose}
            className="lg:hidden p-1 rounded transition-opacity hover:opacity-70"
            aria-label="Close navigation"
          >
            <X size={18} style={{ color: 'hsl(var(--bow-white-75))' }} />
          </button>
        </div>

        {/* Customer greeting */}
        <div className="px-6 py-5" style={{ borderBottom: '1px solid hsl(var(--bow-white-10))' }}>
          <div
            className="w-10 h-10 rounded-full flex items-center justify-center mb-3 text-sm font-bold"
            style={{ background: 'hsl(var(--accent))', color: 'hsl(var(--primary))', fontFamily: 'var(--font-heading)' }}
          >
            {customerName.charAt(0)}
          </div>
          <p className="text-xs font-medium" style={{ color: 'hsl(var(--bow-white-60))', fontFamily: 'var(--font-sans)' }}>
            Welcome back,
          </p>
          <p className="text-sm font-semibold truncate" style={{ color: 'hsl(var(--primary-foreground))', fontFamily: 'var(--font-sans)' }}>
            {customerName}
          </p>
        </div>

        {/* Nav links */}
        <nav className="flex-1 px-3 py-4 overflow-y-auto">
          <ul className="flex flex-col gap-1">
            {navItems.map(({ label, href, icon: Icon }) => {
              const active = pathname === href;
              return (
                <li key={href}>
                  <Link
                    to={href as '/dashboard'}
                    onClick={onClose}
                    className="flex items-center gap-3 px-3 py-2.5 rounded text-sm font-medium transition-colors"
                    style={{
                      background: active ? 'hsl(var(--bow-white-10))' : 'transparent',
                      color: active ? 'hsl(var(--accent))' : 'hsl(var(--bow-white-75))',
                      fontFamily: 'var(--font-sans)',
                    }}
                  >
                    <Icon size={16} />
                    {label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Sign out */}
        <div className="px-3 py-4" style={{ borderTop: '1px solid hsl(var(--bow-white-10))' }}>
          <Link
            to="/login"
            className="flex items-center gap-3 px-3 py-2.5 rounded text-sm font-medium transition-opacity hover:opacity-70 w-full"
            style={{ color: 'hsl(var(--bow-white-60))', fontFamily: 'var(--font-sans)' }}
          >
            <LogOut size={16} />
            Sign Out
          </Link>
        </div>
      </aside>
    </>
  );
}
