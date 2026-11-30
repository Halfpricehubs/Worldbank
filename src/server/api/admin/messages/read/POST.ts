/**
 * POST /api/admin/messages/read
 * Marks a contact message as read.
 * Body: { id: number }
 */
import type { Request, Response } from 'express';
import { db } from '../../../../db/client.js';
import { contactMessages } from '../../../../db/schema.js';
import { eq } from 'drizzle-orm';
import { requireAdmin } from '../../../../admin-guard.js';

export default async function handler(req: Request, res: Response) {
  const guard = await requireAdmin(req, res);
  if (!guard) return;

  const { id } = req.body as { id?: number };
  if (!Number.isSafeInteger(id) || (id ?? 0) < 1) {
    return res.status(400).json({ error: 'A valid positive message id is required.' });
  }

  const [message] = await db.update(contactMessages)
    .set({ read: true })
    .where(eq(contactMessages.id, id!))
    .returning({ id: contactMessages.id });
  if (!message) return res.status(404).json({ error: 'Contact message not found.' });
  return res.json({ ok: true });
}
