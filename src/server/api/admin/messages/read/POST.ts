/**
 * POST /api/admin/messages/read
 * Marks a message as read.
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
  if (!id) return res.status(400).json({ error: 'id is required.' });

  await db.update(contactMessages).set({ read: true }).where(eq(contactMessages.id, id));
  res.json({ ok: true });
}
