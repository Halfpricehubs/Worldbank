/**
 * DELETE /api/admin/transactions/:txnId
 * Delete a ledger entry and atomically reverse its effect on the account.
 */
import type { Request, Response } from 'express';
import { db } from '../../../db/client.js';
import { transactions, bankAccounts } from '../../../db/schema.js';
import { eq } from 'drizzle-orm';
import { requireAdmin } from '../../../admin-guard.js';

export default async function handler(req: Request, res: Response) {
  const guard = await requireAdmin(req, res);
  if (!guard) return;

  const { txnId } = req.params as { txnId: string };
  const result = await db.transaction(async (tx) => {
    const [current] = await tx.select().from(transactions)
      .where(eq(transactions.txnId, txnId)).for('update').limit(1);
    if (!current) return { error: 'NOT_FOUND' as const };

    const [account] = await tx.select().from(bankAccounts)
      .where(eq(bankAccounts.id, current.accountId)).for('update').limit(1);
    if (!account) return { error: 'ACCOUNT_NOT_FOUND' as const };

    const amountCents = Math.round(Number(current.amount) * 100);
    const nextBalance = Math.round(Number(account.balance) * 100) - amountCents;
    const nextAvailable = Math.round(Number(account.availableBalance) * 100) - amountCents;
    if (nextBalance < 0 || nextAvailable < 0) return { error: 'NEGATIVE_BALANCE' as const };

    await tx.update(bankAccounts).set({
      balance: (nextBalance / 100).toFixed(2),
      availableBalance: (nextAvailable / 100).toFixed(2),
    }).where(eq(bankAccounts.id, account.id));
    await tx.delete(transactions).where(eq(transactions.txnId, txnId));
    return { ok: true as const };
  });

  if (result.error === 'NOT_FOUND') return res.status(404).json({ error: 'Transaction not found.' });
  if (result.error === 'ACCOUNT_NOT_FOUND') return res.status(404).json({ error: 'Transaction account not found.' });
  if (result.error === 'NEGATIVE_BALANCE') {
    return res.status(409).json({ error: 'Deleting this credit would make the account balance negative.' });
  }
  return res.json(result);
}
