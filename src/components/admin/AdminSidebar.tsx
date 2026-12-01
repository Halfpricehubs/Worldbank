import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router';
import { authClient } from '@/lib/auth/auth-client';
import {
  LayoutDashboard,
  FileText,
  MessageSquare,
  Mail,
  Users,
  ArrowLeftRight,
  Menu,
  X,
  LogOut,
  ShieldCheck,
} from 'lucide-react';

const navItems = [
  { label: 'Overview', href: '/admin', icon: LayoutDashboard },
  { label: 'Applications', href: '/admin/applications', icon: FileText },
  { label: 'Messages', href: '/admin/messages', icon: MessageSquare },
  { label: 'Email Center', href: '/admin/email', icon: Mail },
  { label: 'Transfer Requests', href: '/admin/transfers', icon: ArrowLeftRight },
  { label: 'Customers', href: '/admin/customers', icon: Users },
];

export default function AdminSidebar() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  const handleSignOut = async () => {
    if (signingOut) return;
    setSigningOut(true);
    try {
      await authClient.signOut();
      setMobileOpen(false);
      void navigate('/admin/login', { replace: true });
    } finally {
      setSigningOut(false);
    }
  };

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      <div className="px-6 py-5 border-b" style={{ borderColor: 'hsl(var(--border) / 0.15)' }}>
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg flex items-center justify-center" style={{ background: 'hsl(var(--accent))' }}>
            <ShieldCheck size={18} style={{ color: 'hsl(var(--primary))' }} />
          </div>
          <div>
            <p className="text-xs font-semibold tracking-wide" style={{ color: 'hsl(var(--accent))', fontFamily: 'var(--font-sans)' }}>BANK OF WORLD</p>
            <p className="text-xs" style={{ color: 'hsl(var(--primary-foreground) / 0.6)', fontFamily: 'var(--font-sans)' }}>Admin Portal</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1">
        {navItems.map(({ label, href, icon: Icon }) => {
          const active = pathname === href;
          return (
            <Link
              key={href}
              to={href}
              onClick={() => setMobileOpen(false)}
              className="flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors text-sm font-medium"
              style={{
                background: active ? 'hsl(var(--accent) / 0.15)' : 'transparent',
                color: active ? 'hsl(var(--accent))' : 'hsl(var(--primary-foreground) / 0.75)',
                fontFamily: 'var(--font-sans)',
              }}
            >
              <Icon size={17} />
              {label}
            </Link>
          );
        })}
      </nav>

      <div className="px-3 py-4 border-t" style={{ borderColor: 'hsl(var(--border) / 0.15)' }}>
        <button
          type="button"
          onClick={() => void handleSignOut()}
          disabled={signingOut}
          className="flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors text-sm font-medium w-full disabled:opacity-60"
          style={{ color: 'hsl(var(--primary-foreground) / 0.7)', fontFamily: 'var(--font-sans)' }}
        >
          <LogOut size={17} />
          {signingOut ? 'Signing out…' : 'Sign Out'}
        </button>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden md:flex flex-col w-60 shrink-0 h-screen sticky top-0" style={{ background: 'hsl(var(--primary))' }}>
        <SidebarContent />
      </aside>

      <div className="md:hidden flex items-center justify-between px-4 py-3 border-b sticky top-0 z-40" style={{ background: 'hsl(var(--primary))', borderColor: 'hsl(var(--border) / 0.15)' }}>
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded flex items-center justify-center" style={{ background: 'hsl(var(--accent))' }}>
            <ShieldCheck size={14} style={{ color: 'hsl(var(--primary))' }} />
          </div>
          <span className="text-sm font-semibold" style={{ color: 'hsl(var(--accent))', fontFamily: 'var(--font-sans)' }}>Admin Portal</span>
        </div>
        <button onClick={() => setMobileOpen(!mobileOpen)} style={{ color: 'hsl(var(--primary-foreground))' }} aria-label="Toggle menu">
          {mobileOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {mobileOpen && (
        <div className="md:hidden fixed inset-0 z-50 flex" onClick={() => setMobileOpen(false)}>
          <div className="w-64 h-full shadow-xl" style={{ background: 'hsl(var(--primary))' }} onClick={(e) => e.stopPropagation()}>
            <SidebarContent />
          </div>
          <div className="flex-1 bg-black/40" />
        </div>
      )}
    </>
  );
}
