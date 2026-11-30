import { useState, useEffect } from 'react';
import { Helmet } from '@dr.pogodin/react-helmet';
import { Search, Mail, MailOpen, X } from 'lucide-react';
import AdminSidebar from '@/components/admin/AdminSidebar';
import { admin_messages } from 'virtual:content';

interface AdminMessage {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  receivedAt: string;
  read: boolean;
}

export default function AdminMessagesPage() {
  const [messages, setMessages] = useState<AdminMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<AdminMessage | null>(null);

  useEffect(() => {
    fetch('/api/admin/messages')
      .then((r) => r.json() as Promise<{ ok: boolean; messages: AdminMessage[] }>)
      .then((d) => { if (d.ok) setMessages(d.messages); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const filtered = messages.filter((m) => {
    const q = search.toLowerCase();
    return (
      m.name.toLowerCase().includes(q) ||
      m.email.toLowerCase().includes(q) ||
      m.subject.toLowerCase().includes(q)
    );
  });

  const openMessage = (msg: AdminMessage) => {
    setSelected(msg);
    if (!msg.read) {
      setMessages((prev) => prev.map((m) => (m.id === msg.id ? { ...m, read: true } : m)));
      fetch('/api/admin/messages/read', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: parseInt(msg.id, 10) }),
      }).catch(() => {});
    }
  };

  const fmtDate = (iso: string) =>
    new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' });

  const unreadCount = messages.filter((m) => !m.read).length;

  return (
    <div className="flex min-h-screen" style={{ background: 'hsl(var(--background))' }}>
      <Helmet>
        <title>Messages — Admin | Bank of World</title>
        <meta name="description" content="View and respond to contact form messages submitted to Bank of World." />
        <meta name="robots" content="noindex" />
      </Helmet>

      <AdminSidebar />

      <main className="flex-1 overflow-auto">
        <div className="px-6 py-5 border-b" style={{ background: 'hsl(var(--card))', borderColor: 'hsl(var(--border))' }}>
          <div className="flex items-center gap-3">
            <h1 className="text-xl font-bold" style={{ color: 'hsl(var(--foreground))', fontFamily: 'var(--font-heading)' }}>
              {admin_messages.heading}
            </h1>
            {unreadCount > 0 && (
              <span className="text-xs font-bold px-2 py-0.5 rounded-full" style={{ background: 'hsl(var(--primary))', color: 'hsl(var(--primary-foreground))', fontFamily: 'var(--font-sans)' }}>
                {unreadCount} new
              </span>
            )}
          </div>
          <p className="text-sm mt-0.5" style={{ color: 'hsl(var(--muted-foreground))', fontFamily: 'var(--font-sans)' }}>
            {admin_messages.subheading}
          </p>
        </div>

        <div className="p-6">
          <div className="relative mb-5 max-w-md">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'hsl(var(--muted-foreground))' }} />
            <input
              type="text"
              placeholder={admin_messages.searchPlaceholder}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2 text-sm rounded-lg border outline-none"
              style={{ background: 'hsl(var(--card))', borderColor: 'hsl(var(--border))', color: 'hsl(var(--foreground))', fontFamily: 'var(--font-sans)' }}
            />
          </div>

          {loading && (
            <p className="text-sm py-8 text-center" style={{ color: 'hsl(var(--muted-foreground))', fontFamily: 'var(--font-sans)' }}>Loading messages…</p>
          )}

          {!loading && (
            <div className="flex gap-6">
              {/* Message list */}
              <div className="flex-1 rounded-xl border overflow-hidden" style={{ background: 'hsl(var(--card))', borderColor: 'hsl(var(--border))' }}>
                {filtered.length === 0 && (
                  <p className="px-4 py-10 text-center text-sm" style={{ color: 'hsl(var(--muted-foreground))', fontFamily: 'var(--font-sans)' }}>
                    {messages.length === 0 ? 'No messages yet.' : 'No messages match your search.'}
                  </p>
                )}
                {filtered.map((msg, i) => (
                  <div
                    key={msg.id}
                    className="flex items-start gap-3 px-4 py-4 cursor-pointer transition-colors border-b"
                    style={{
                      borderColor: 'hsl(var(--border))',
                      background: selected?.id === msg.id ? 'hsl(var(--primary) / 0.04)' : i % 2 === 0 ? 'transparent' : 'hsl(var(--muted) / 0.3)',
                    }}
                    onClick={() => openMessage(msg)}
                  >
                    <div className="mt-0.5 shrink-0">
                      {msg.read
                        ? <MailOpen size={16} style={{ color: 'hsl(var(--muted-foreground))' }} />
                        : <Mail size={16} style={{ color: 'hsl(var(--primary))' }} />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <p className={`text-sm truncate ${msg.read ? '' : 'font-semibold'}`} style={{ color: 'hsl(var(--foreground))', fontFamily: 'var(--font-sans)' }}>
                          {msg.name}
                        </p>
                        <p className="text-xs shrink-0" style={{ color: 'hsl(var(--muted-foreground))', fontFamily: 'var(--font-sans)' }}>
                          {fmtDate(msg.receivedAt)}
                        </p>
                      </div>
                      <p className="text-xs truncate" style={{ color: 'hsl(var(--muted-foreground))', fontFamily: 'var(--font-sans)' }}>{msg.email}</p>
                      <p className="text-xs truncate mt-0.5" style={{ color: 'hsl(var(--foreground))', fontFamily: 'var(--font-sans)' }}>{msg.subject}</p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Message detail */}
              {selected && (
                <div className="w-96 shrink-0 rounded-xl border self-start sticky top-6" style={{ background: 'hsl(var(--card))', borderColor: 'hsl(var(--border))' }}>
                  <div className="flex items-center justify-between px-5 py-4 border-b" style={{ borderColor: 'hsl(var(--border))' }}>
                    <p className="text-sm font-semibold" style={{ color: 'hsl(var(--foreground))', fontFamily: 'var(--font-sans)' }}>{selected.subject}</p>
                    <button onClick={() => setSelected(null)} className="p-1 rounded" aria-label="Close">
                      <X size={15} style={{ color: 'hsl(var(--muted-foreground))' }} />
                    </button>
                  </div>
                  <div className="px-5 py-4 border-b" style={{ borderColor: 'hsl(var(--border))' }}>
                    <p className="text-sm font-semibold" style={{ color: 'hsl(var(--foreground))', fontFamily: 'var(--font-sans)' }}>{selected.name}</p>
                    <p className="text-xs mt-0.5" style={{ color: 'hsl(var(--muted-foreground))', fontFamily: 'var(--font-sans)' }}>{selected.email}</p>
                    <p className="text-xs mt-1" style={{ color: 'hsl(var(--muted-foreground))', fontFamily: 'var(--font-sans)' }}>{fmtDate(selected.receivedAt)}</p>
                  </div>
                  <div className="px-5 py-4">
                    <p className="text-sm leading-relaxed whitespace-pre-wrap" style={{ color: 'hsl(var(--foreground))', fontFamily: 'var(--font-sans)' }}>
                      {selected.message}
                    </p>
                  </div>
                  <div className="px-5 pb-5">
                    <a
                      href={`mailto:${selected.email}?subject=Re: ${encodeURIComponent(selected.subject)}`}
                      className="block w-full py-2.5 rounded-lg text-sm font-semibold text-center"
                      style={{ background: 'hsl(var(--primary))', color: 'hsl(var(--primary-foreground))', fontFamily: 'var(--font-sans)' }}
                    >
                      Reply via Email
                    </a>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
