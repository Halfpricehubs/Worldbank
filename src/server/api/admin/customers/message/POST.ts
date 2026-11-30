/**
 * POST /api/admin/customers/:customerId/message
 * Admin: send an in-app message to a customer.
 */
import type { Request, Response } from 'express';
import { db } from '../../../../db/client.js';
import { adminMessages } from '../../../../db/schema.js';
import { requireAdmin } from '../../../../admin-guard.js';

export default async function handler(req: Request, res: Response) {
  const guard = await requireAdmin(req, res);
  if (!guard) return;

  const { customerId } = req.params as { customerId: string };
  const { subject, body } = req.body as { subject?: string; body?: string };

  if (!subject || !body) {
    return res.status(400).json({ error: 'subject and body are required.' });
  }

  await db.insert(adminMessages).values({ customerId, subject, body });
  res.status(201).json({ ok: true });
}
