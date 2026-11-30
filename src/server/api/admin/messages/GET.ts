/**
 * GET /api/admin/messages
 * Returns all contact form submissions ordered newest first.
 */
import type { Request, Response } from 'express';
import { db } from '../../../db/client.js';
import { contactMessages } from '../../../db/schema.js';
import { requireAdmin } from '../../../admin-guard.js';
import { desc } from 'drizzle-orm';

export default async function handler(req: Request, res: Response) {
  const guard = await requireAdmin(req, res);
  if (!guard) return;

  const msgs = await db.select().from(contactMessages).orderBy(desc(contactMessages.createdAt));

  res.json({
    ok: true,
    messages: msgs.map((m) => ({
      id: String(m.id),
      name: m.name,
      email: m.email,
      subject: m.subject ?? '(no subject)',
      message: m.message,
      receivedAt: m.createdAt ? m.createdAt.toISOString() : new Date().toISOString(),
      read: m.read ?? false,
    })),
  });
}
