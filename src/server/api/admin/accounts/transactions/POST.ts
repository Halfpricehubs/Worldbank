/**
 * POST /api/admin/accounts/:accountId/transactions
 * Admin: add a ledger entry, optionally applying it to balances atomically.
 */
import type { Request, Response } from 'express';
import { db } from '../../../../db/client.js';
import { transactions, bankAccounts } from '../../../../db/schema.js';
import { eq } from 'drizzle-orm';
import { requireAdmin } from '../../../../admin-guard.js';
import { randomUUID } from 'node:crypto';

export default async function handler(req: Request, res: Response) {
  const guard = await requireAdmin(req, res);
  if (!guard) return;

  const { accountId } = req.params as { accountId: string };
  const { description, amount: rawAmount, date, category, updateBalance } = req.body as {
    description?: string; amount?: number; date?: string; category?: string; updateBalance?: boolean;
  };
  const amount = Number(rawAmount);
  if (!accountId || !description?.trim() || !category?.trim() || !date ||
      !/^\d{4}-\d{2}-\d{2}$/.test(date) || !Number.isFinite(amount) ||
      Math.abs(amount * 100 - Math.round(amount * 100)) > 1e-7) {
    return res.status(400).json({ error: 'Provide a description, category, valid date, and amount with no more than two decimal places.' });
  }
  if (description.length > 512 || category.length > 64) return res.status(400).json({ error: 'Description or category is too long.' });

  const txnId = `ADM-${randomUUID().replace(/-/g, '').slice(0, 16).toUpperCase()}`;
  try {
    await db.transaction(async (tx) => {
      const [acct] = await tx.select().from(bankAccounts)
        .where(eq(bankAccounts.id, accountId)).for('update').limit(1);
      if (!acct) throw new Error('ACCOUNT_NOT_FOUND');

      const cents = Math.round(amount * 100);
      if (updateBalance) {
        const balance = Math.round(Number(acct.balance) * 100) + cents;
        const available = Math.round(Number(acct.availableBalance) * 100) + cents;
        if (balance < 0 || available < 0) throw new Error('NEGATIVE_BALANCE');
        await tx.update(bankAccounts).set({
          balance: (balance / 100).toFixed(2),
          availableBalance: (available / 100).toFixed(2),
        }).where(eq(bankAccounts.id, accountId));
      }

      await tx.insert(transactions).values({
        txnId, accountId, date, description: description.trim(),
        amount: (cents / 100).toFixed(2),
        currency: acct.currency ?? 'USD',
        category: category.trim(),
      });
    });
    return res.status(201).json({ ok: true, txnId });
  } catch (error) {
    const code = error instanceof Error ? error.message : '';
    if (code === 'ACCOUNT_NOT_FOUND') return res.status(404).json({ error: 'Account not found.' });
    if (code === 'NEGATIVE_BALANCE') return res.status(409).json({ error: 'This adjustment would make the account balance negative.' });
    throw error;
  }
}
