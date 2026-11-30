/**
 * PATCH /api/admin/accounts/:accountId/balance
 * Admin: set balance and/or availableBalance on a bank account.
 */
import type { Request, Response } from 'express';
import { db } from '../../../../db/client.js';
import { bankAccounts } from '../../../../db/schema.js';
import { eq } from 'drizzle-orm';
import { requireAdmin } from '../../../../admin-guard.js';

export default async function handler(req: Request, res: Response) {
  const guard = await requireAdmin(req, res);
  if (!guard) return;

  const { accountId } = req.params as { accountId: string };
  const { balance, availableBalance, interestRate } = req.body as {
    balance?: number;
    availableBalance?: number;
    interestRate?: number;
  };

  if (balance === undefined && availableBalance === undefined && interestRate === undefined) {
    return res.status(400).json({ error: 'At least one of balance, availableBalance, or interestRate is required.' });
  }

  const updates: Record<string, string | null> = {};
  if (balance !== undefined) updates.balance = String(balance);
  if (availableBalance !== undefined) updates.availableBalance = String(availableBalance);
  if (interestRate !== undefined) updates.interestRate = interestRate === null ? null : String(interestRate);

  await db.update(bankAccounts).set(updates).where(eq(bankAccounts.id, accountId));
  res.json({ ok: true });
}
