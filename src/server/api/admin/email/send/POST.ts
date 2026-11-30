import type { Request, Response } from 'express';
import { requireAdmin } from '../../../../admin-guard.js';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const escapeHtml = (value: string) => value.replace(/[&<>"']/g, (char) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
}[char] ?? char));

function buildHtml(input: { heading: string; body: string; buttonLabel?: string; buttonUrl?: string; preheader?: string }) {
  const paragraphs = input.body.split(/\r?\n/).map((line) => line.trim()).filter(Boolean)
    .map((line) => '<p style="margin:0 0 16px;color:#344054;font-size:16px;line-height:1.7;">' + escapeHtml(line) + '</p>').join('');
  const button = input.buttonLabel && input.buttonUrl
    ? '<p style="margin:28px 0;"><a href="' + escapeHtml(input.buttonUrl) + '" style="display:inline-block;background:#102b5b;color:#fff;text-decoration:none;padding:14px 24px;border-radius:7px;font-weight:700;">' + escapeHtml(input.buttonLabel) + '</a></p>'
    : '';
  return '<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>' + escapeHtml(input.heading) + '</title></head><body style="margin:0;background:#f3f5f9;font-family:Arial,Helvetica,sans-serif;"><span style="display:none!important;opacity:0;color:transparent;height:0;width:0;overflow:hidden;">' + escapeHtml(input.preheader ?? '') + '</span><table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#f3f5f9;padding:32px 12px;"><tr><td align="center"><table role="presentation" width="600" cellspacing="0" cellpadding="0" style="max-width:600px;width:100%;background:#fff;border:1px solid #e5e9f0;border-radius:12px;overflow:hidden;"><tr><td style="background:#102b5b;padding:25px 32px;color:#fff;font-size:18px;font-weight:700;letter-spacing:1px;">BANK OF WORLD</td></tr><tr><td style="padding:36px 32px;"><h1 style="margin:0 0 22px;color:#102b5b;font-size:26px;line-height:1.25;">' + escapeHtml(input.heading) + '</h1>' + paragraphs + button + '<p style="margin:28px 0 0;color:#667085;font-size:14px;line-height:1.6;">If you have questions, reply to this email or contact our support team at <a href="mailto:Support@bowofficial.sbs" style="color:#102b5b;">Support@bowofficial.sbs</a>.</p></td></tr><tr><td style="padding:20px 32px;background:#f8f9fb;color:#667085;font-size:12px;line-height:1.6;">Bank of World · Banking Without Boundaries<br>669-247-7696</td></tr></table></td></tr></table></body></html>';
}

export default async function handler(req: Request, res: Response) {
  const admin = await requireAdmin(req, res);
  if (!admin) return;

  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.RESEND_FROM_EMAIL || 'Bank of World <Support@bowofficial.sbs>';
  if (!apiKey) return res.status(503).json({ error: 'Email sending is not configured. Add RESEND_API_KEY to the Railway service variables.' });

  const { to, subject, heading, body, buttonLabel, buttonUrl, preheader, requestId } = req.body as {
    to?: unknown; subject?: unknown; heading?: unknown; body?: unknown;
    buttonLabel?: unknown; buttonUrl?: unknown; preheader?: unknown; requestId?: unknown;
  };
  const recipients = typeof to === 'string' ? to.split(/[;,\n]/).map((v) => v.trim().toLowerCase()).filter(Boolean) : [];
  if (!recipients.length || recipients.length > 50 || recipients.some((email) => !EMAIL_RE.test(email))) {
    return res.status(400).json({ error: 'Enter between 1 and 50 valid recipient email addresses.' });
  }
  if (typeof subject !== 'string' || !subject.trim() || subject.length > 200 ||
      typeof heading !== 'string' || !heading.trim() || heading.length > 160 ||
      typeof body !== 'string' || !body.trim() || body.length > 15000) {
    return res.status(400).json({ error: 'A subject, heading, and message are required. Please check their length.' });
  }
  const safeButtonLabel = typeof buttonLabel === 'string' ? buttonLabel.trim().slice(0, 50) : '';
  const safeButtonUrl = typeof buttonUrl === 'string' ? buttonUrl.trim() : '';
  if (safeButtonLabel && (!safeButtonUrl || !/^https:\/\//i.test(safeButtonUrl))) {
    return res.status(400).json({ error: 'The action button needs a valid HTTPS link.' });
  }
  if (safeButtonUrl && !safeButtonLabel) return res.status(400).json({ error: 'Add a button label or remove the button link.' });

  const html = buildHtml({
    heading: heading.trim(), body, buttonLabel: safeButtonLabel, buttonUrl: safeButtonUrl,
    preheader: typeof preheader === 'string' ? preheader.slice(0, 90) : '',
  });
  const textBody = [heading.trim(), '', body.trim(), safeButtonLabel && safeButtonUrl ? `${safeButtonLabel}: ${safeButtonUrl}` : '',
    '', 'Bank of World Support: Support@bowofficial.sbs · 669-247-7696'].filter(Boolean).join('\n');
  const keyBase = typeof requestId === 'string' && /^[a-zA-Z0-9_-]{8,100}$/.test(requestId) ? requestId : crypto.randomUUID();
  const results: Array<{ email: string; id?: string; error?: string }> = [];
  for (let index = 0; index < recipients.length; index++) {
    const email = recipients[index];
    try {
      const response = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json', 'Idempotency-Key': `${keyBase}-${index}` },
        body: JSON.stringify({ from, to: [email], reply_to: ['Support@bowofficial.sbs'], subject: subject.trim(), html, text: textBody }),
      });
      const data = await response.json() as { id?: string; message?: string; name?: string };
      if (!response.ok) results.push({ email, error: data.message || data.name || 'Provider rejected this email.' });
      else results.push({ email, id: data.id });
    } catch {
      results.push({ email, error: 'Could not reach the email provider.' });
    }
  }
  const sent = results.filter((result) => result.id).length;
  return res.status(sent === recipients.length ? 200 : sent > 0 ? 207 : 502).json({
    ok: sent === recipients.length, sent, failed: recipients.length - sent, results,
  });
}
