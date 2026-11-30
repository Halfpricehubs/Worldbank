import { useMemo, useState } from 'react';
import { Helmet } from '@dr.pogodin/react-helmet';
import { Mail, Eye, Send, ChevronDown, CheckCircle2, AlertCircle } from 'lucide-react';
import AdminSidebar from '@/components/admin/AdminSidebar';

type TemplateKey = 'custom' | 'account' | 'security' | 'welcome' | 'maintenance';
const templates: Record<TemplateKey, { label: string; subject: string; heading: string; preheader: string; body: string }> = {
  custom: { label: 'Custom email', subject: '', heading: '', preheader: '', body: '' },
  account: { label: 'Account update', subject: 'An update about your Bank of World account', heading: 'Important account update', preheader: 'Please review this update about your account.', body: 'We are writing to share an update regarding your Bank of World account.\n\nPlease contact our support team if you have any questions.' },
  security: { label: 'Security notice', subject: 'Security notice from Bank of World', heading: 'Security notice', preheader: 'Please review this important security information.', body: 'We are contacting you with an important security notice.\n\nIf you do not recognize the activity described in this email, please contact our support team immediately.' },
  welcome: { label: 'Welcome email', subject: 'Welcome to Bank of World', heading: 'Welcome to Bank of World', preheader: 'Thank you for choosing Bank of World.', body: 'Welcome, and thank you for choosing Bank of World.\n\nOur team is here to help whenever you need us.' },
  maintenance: { label: 'Service announcement', subject: 'Bank of World service announcement', heading: 'Service announcement', preheader: 'An update about our online services.', body: 'We would like to inform you about an upcoming service update.\n\nPlease review the details below and contact support if you need assistance.' },
};

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char] ?? char));
}
function previewHtml(data: { heading: string; body: string; preheader: string; buttonLabel: string; buttonUrl: string }) {
  const paragraphs = data.body.split(/\r?\n/).map((line) => line.trim()).filter(Boolean).map((line) => '<p style="font-size:16px;line-height:1.7;color:#344054;margin:0 0 16px;">' + escapeHtml(line) + '</p>').join('');
  const button = data.buttonLabel && data.buttonUrl ? '<p style="margin:28px 0;"><a style="display:inline-block;background:#102b5b;color:white;text-decoration:none;padding:14px 24px;border-radius:7px;font-weight:bold;" href="' + escapeHtml(data.buttonUrl) + '">' + escapeHtml(data.buttonLabel) + '</a></p>' : '';
  return '<!doctype html><html><body style="margin:0;background:#f3f5f9;font-family:Arial,sans-serif;padding:24px 10px;"><div style="max-width:560px;margin:auto;background:white;border:1px solid #e5e9f0;border-radius:12px;overflow:hidden;"><div style="background:#102b5b;color:white;padding:22px 28px;font-weight:bold;letter-spacing:1px;">BANK OF WORLD</div><div style="padding:30px 28px;"><div style="font-size:1px;color:white;">' + escapeHtml(data.preheader) + '</div><h1 style="color:#102b5b;font-size:25px;">' + escapeHtml(data.heading || 'Your email heading') + '</h1>' + paragraphs + button + '<p style="margin-top:28px;color:#667085;font-size:13px;">Questions? Reply to this email or contact Support@bowofficial.sbs · 669-247-7696.</p></div><div style="background:#f8f9fb;padding:18px 28px;color:#667085;font-size:12px;">Bank of World · Banking Without Boundaries</div></div></body></html>';
}

export default function AdminEmailPage() {
  const [template, setTemplate] = useState<TemplateKey>('custom');
  const [to, setTo] = useState('');
  const [subject, setSubject] = useState('');
  const [heading, setHeading] = useState('');
  const [preheader, setPreheader] = useState('');
  const [body, setBody] = useState('');
  const [buttonLabel, setButtonLabel] = useState('');
  const [buttonUrl, setButtonUrl] = useState('');
  const [showPreview, setShowPreview] = useState(false);
  const [sending, setSending] = useState(false);
  const [result, setResult] = useState<{ sent: number; failed: number; results?: Array<{email:string;error?:string}>; error?: string } | null>(null);

  const applyTemplate = (key: TemplateKey) => {
    setTemplate(key);
    const selected = templates[key];
    setSubject(selected.subject); setHeading(selected.heading); setPreheader(selected.preheader); setBody(selected.body);
    setResult(null);
  };
  const preview = useMemo(() => previewHtml({ heading, body, preheader, buttonLabel, buttonUrl }), [heading, body, preheader, buttonLabel, buttonUrl]);
  const recipientCount = to.split(/[;,\n]/).map((v) => v.trim()).filter(Boolean).length;

  const send = async () => {
    setSending(true); setResult(null);
    try {
      const response = await fetch('/api/admin/email/send', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ to, subject, heading, preheader, body, buttonLabel, buttonUrl, requestId: crypto.randomUUID() }),
      });
      const data = await response.json() as { sent?: number; failed?: number; results?: Array<{email:string;error?:string}>; error?:string };
      if (!response.ok && !data.sent) setResult({ sent: 0, failed: recipientCount, error: data.error || 'Email sending failed.' });
      else setResult({ sent: data.sent ?? 0, failed: data.failed ?? 0, results: data.results });
    } catch {
      setResult({ sent: 0, failed: recipientCount, error: 'Could not contact the email service. Please try again.' });
    } finally { setSending(false); }
  };

  return (
    <div className="flex min-h-screen" style={{ background: 'hsl(var(--background))' }}>
      <Helmet><title>Email Center — Admin | Bank of World</title><meta name="robots" content="noindex" /></Helmet>
      <AdminSidebar />
      <main className="min-w-0 flex-1 overflow-auto">
        <header className="border-b px-5 md:px-7 py-5" style={{ background: 'hsl(var(--card))', borderColor: 'hsl(var(--border))' }}>
          <div className="flex items-center gap-3"><div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: 'hsl(var(--primary) / .08)', color: 'hsl(var(--primary))' }}><Mail size={20}/></div><div><h1 className="text-xl font-bold" style={{ color: 'hsl(var(--foreground))' }}>Email Center</h1><p className="text-sm" style={{ color: 'hsl(var(--muted-foreground))' }}>Create, preview and send branded customer emails</p></div></div>
        </header>
        <div className="p-4 md:p-7 grid grid-cols-1 xl:grid-cols-2 gap-6">
          <section className="rounded-xl border p-5 md:p-6 space-y-4" style={{ background: 'hsl(var(--card))', borderColor: 'hsl(var(--border))' }}>
            <div><label className="block text-sm font-semibold mb-2" style={{ color: 'hsl(var(--foreground))' }}>Email template</label><div className="relative"><select value={template} onChange={(e) => applyTemplate(e.target.value as TemplateKey)} className="w-full appearance-none rounded-lg border px-3 py-3 pr-9 text-sm" style={{ background: 'hsl(var(--background))', borderColor: 'hsl(var(--border))', color: 'hsl(var(--foreground))' }}>{Object.entries(templates).map(([key,value])=><option key={key} value={key}>{value.label}</option>)}</select><ChevronDown className="absolute right-3 top-3.5 pointer-events-none" size={16}/></div></div>
            <div><label className="block text-sm font-semibold mb-2" style={{ color: 'hsl(var(--foreground))' }}>Recipient email(s)</label><textarea rows={2} value={to} onChange={(e)=>setTo(e.target.value)} placeholder="customer@example.com (separate multiple addresses with commas)" className="w-full rounded-lg border px-3 py-3 text-sm" style={{ background:'hsl(var(--background))',borderColor:'hsl(var(--border))',color:'hsl(var(--foreground))' }}/><p className="text-xs mt-1" style={{color:'hsl(var(--muted-foreground))'}}>Send individually to up to 50 recipients. Addresses are not exposed to one another.</p></div>
            <div><label className="block text-sm font-semibold mb-2" style={{ color: 'hsl(var(--foreground))' }}>Subject</label><input value={subject} onChange={(e)=>setSubject(e.target.value)} maxLength={200} placeholder="Email subject" className="w-full rounded-lg border px-3 py-3 text-sm" style={{background:'hsl(var(--background))',borderColor:'hsl(var(--border))',color:'hsl(var(--foreground))'}}/></div>
            <div><label className="block text-sm font-semibold mb-2" style={{ color: 'hsl(var(--foreground))' }}>Heading</label><input value={heading} onChange={(e)=>setHeading(e.target.value)} maxLength={160} placeholder="Main email heading" className="w-full rounded-lg border px-3 py-3 text-sm" style={{background:'hsl(var(--background))',borderColor:'hsl(var(--border))',color:'hsl(var(--foreground))'}}/></div>
            <div><label className="block text-sm font-semibold mb-2" style={{ color: 'hsl(var(--foreground))' }}>Preview text</label><input value={preheader} onChange={(e)=>setPreheader(e.target.value)} maxLength={90} placeholder="Short line shown beside the subject in inboxes" className="w-full rounded-lg border px-3 py-3 text-sm" style={{background:'hsl(var(--background))',borderColor:'hsl(var(--border))',color:'hsl(var(--foreground))'}}/></div>
            <div><label className="block text-sm font-semibold mb-2" style={{ color: 'hsl(var(--foreground))' }}>Message</label><textarea rows={7} value={body} onChange={(e)=>setBody(e.target.value)} placeholder="Write your email message. Separate paragraphs with a blank line." className="w-full rounded-lg border px-3 py-3 text-sm" style={{background:'hsl(var(--background))',borderColor:'hsl(var(--border))',color:'hsl(var(--foreground))'}}/></div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3"><div><label className="block text-sm font-semibold mb-2" style={{color:'hsl(var(--foreground))'}}>Button label (optional)</label><input value={buttonLabel} onChange={(e)=>setButtonLabel(e.target.value)} placeholder="e.g. Visit your account" className="w-full rounded-lg border px-3 py-3 text-sm" style={{background:'hsl(var(--background))',borderColor:'hsl(var(--border))',color:'hsl(var(--foreground))'}}/></div><div><label className="block text-sm font-semibold mb-2" style={{color:'hsl(var(--foreground))'}}>Button HTTPS link</label><input value={buttonUrl} onChange={(e)=>setButtonUrl(e.target.value)} placeholder="https://bowofficial.sbs" className="w-full rounded-lg border px-3 py-3 text-sm" style={{background:'hsl(var(--background))',borderColor:'hsl(var(--border))',color:'hsl(var(--foreground))'}}/></div></div>
            <div className="flex flex-wrap gap-2 pt-2"><button type="button" onClick={()=>setShowPreview((v)=>!v)} className="inline-flex items-center gap-2 rounded-lg border px-4 py-3 text-sm font-semibold" style={{borderColor:'hsl(var(--border))',color:'hsl(var(--foreground))'}}><Eye size={16}/>{showPreview?'Hide preview':'Preview email'}</button><button type="button" onClick={()=>void send()} disabled={sending || !to.trim() || !subject.trim() || !heading.trim() || !body.trim() || recipientCount>50 || Boolean(buttonUrl && !buttonUrl.startsWith('https://')) || Boolean(buttonLabel && !buttonUrl) || Boolean(buttonUrl && !buttonLabel)} className="inline-flex items-center gap-2 rounded-lg px-5 py-3 text-sm font-semibold disabled:opacity-50" style={{background:'hsl(var(--primary))',color:'hsl(var(--primary-foreground))'}}><Send size={16}/>{sending?'Sending…':'Send email'}</button></div>
            {result && <div className="rounded-lg p-3 text-sm" style={{background:result.failed?'#fff7ed':'#ecfdf3',color:result.failed?'#9a3412':'#166534'}}><div className="flex items-center gap-2 font-semibold">{result.failed?<AlertCircle size={17}/>:<CheckCircle2 size={17}/>} {result.error || `Sent: ${result.sent} · Failed: ${result.failed}`}</div>{result.results?.filter(r=>r.error).map(r=><p key={r.email} className="mt-1 text-xs">{r.email}: {r.error}</p>)}</div>}
          </section>
          <section className="min-w-0 space-y-3"><div className="flex items-center justify-between"><h2 className="font-semibold" style={{color:'hsl(var(--foreground))'}}>Live email preview</h2><span className="text-xs" style={{color:'hsl(var(--muted-foreground))'}}>Mobile-friendly template</span></div><div className="overflow-hidden rounded-xl border" style={{borderColor:'hsl(var(--border))',background:'#f3f5f9'}}><iframe title="Email preview" sandbox="" srcDoc={preview} className="w-full border-0 bg-white" style={{height:760}}/></div><p className="text-xs" style={{color:'hsl(var(--muted-foreground))'}}>The preview updates as you edit. The email is only sent after you press Send email.</p></section>
        </div>
      </main>
    </div>
  );
}
