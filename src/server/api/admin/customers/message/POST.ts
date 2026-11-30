/**
 * POST /api/admin/customers/:customerId/message
 * Admin: send an in-app message to a customer.
 */
import type { Request, Response } from 'express';
import { db } from '../../../../db/client.js';
import { adminMessages, customers } from '../../../../db/schema.js';
import { eq } from 'drizzle-orm';
import { requireAdmin } from '../../../../admin-guard.js';

export default async function handler(req: Request, res: Response) {
  const guard = await requireAdmin(req, res);
  if (!guard) return;

  const { customerId } = req.params as { customerId: string };
  const { subject, body } = req.body as { subject?: string; body?: string };

  if (typeof subject !== 'string' || !subject.trim() || subject.length > 512 ||
      typeof body !== 'string' || !body.trim() || body.length > 20000) {
    return res.status(400).json({ error: 'Provide a subject (1–512 characters) and message (1–20,000 characters).' });
  }

  const [customer] = await db.select({ id: customers.id })
    .from(customers).where(eq(customers.id, customerId)).limit(1);
  if (!customer) return res.status(404).json({ error: 'Customer not found.' });

  await db.insert(adminMessages).values({
    customerId,
    subject: subject.trim(),
    body: body.trim(),
  });
  return res.status(201).json({ ok: true });
}
