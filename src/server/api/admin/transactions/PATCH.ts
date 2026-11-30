/**
 * PATCH /api/admin/transactions/:txnId
 * Admin: edit a transaction's description, amount, date, or category.
 */
import type { Request, Response } from 'express';
import { db } from '../../../db/client.js';
import { transactions } from '../../../db/schema.js';
import { eq } from 'drizzle-orm';
import { requireAdmin } from '../../../admin-guard.js';

export default async function handler(req: Request, res: Response) {
  const guard = await requireAdmin(req, res);
  if (!guard) return;

  const { txnId } = req.params as { txnId: string };
  const { description, amount, date, category } = req.body as {
    description?: string;
    amount?: number;
    date?: string;
    category?: string;
  };

  const updates: Record<string, string> = {};
  if (description !== undefined) updates.description = description;
  if (amount !== undefined) updates.amount = String(amount);
  if (date !== undefined) updates.date = date;
  if (category !== undefined) updates.category = category;

  if (Object.keys(updates).length === 0) {
    return res.status(400).json({ error: 'At least one field to update is required.' });
  }

  await db.update(transactions).set(updates).where(eq(transactions.txnId, txnId));
  res.json({ ok: true });
}
