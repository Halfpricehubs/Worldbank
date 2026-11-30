/**
 * DELETE /api/admin/transactions/:txnId
 * Admin: delete a transaction.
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
  await db.delete(transactions).where(eq(transactions.txnId, txnId));
  res.json({ ok: true });
}
