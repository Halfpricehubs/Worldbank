/**
 * POST /api/dashboard/bills
 * Customer bill payment. The balance update and debit record are committed atomically.
 */
import type { Request, Response } from 'express';
import { db } from '../../../db/client.js';
import { bankAccounts, transactions } from '../../../db/schema.js';
import { eq } from 'drizzle-orm';
import { getAuth } from '../../../../lib/auth/auth.js';
import { randomUUID } from 'node:crypto';

export default async function handler(req: Request, res: Response) {
  let userId: string | null = null;
  try {
    const session = await getAuth().api.getSession({ headers: req.headers as Record<string, string> });
    userId = session?.user?.id ?? null;
  } catch {
    // The request is unauthenticated when the auth session cannot be resolved.
  }
  if (!userId) return res.status(401).json({ error: 'Unauthorized' });

  const { accountId, payeeName, amount: rawAmount, date, memo } = req.body as {
    accountId?: string;
    payeeName?: string;
    amount?: number;
    date?: string;
    memo?: string;
  };
  const amount = Number(rawAmount);
  if (!accountId || !payeeName?.trim() || !Number.isFinite(amount) || amount <= 0 || Math.abs(amount * 100 - Math.round(amount * 100)) > 1e-7 || !date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return res.status(400).json({ error: 'Provide an account, payee, valid date, and positive amount with no more than two decimal places.' });
  }

  try {
    const result = await db.transaction(async (tx) => {
      const [acct] = await tx.select().from(bankAccounts)
        .where(eq(bankAccounts.id, accountId))
        .for('update')
        .limit(1);
      if (!acct || acct.customerId !== userId) throw new Error('ACCOUNT_NOT_FOUND');
      if (acct.billsRestricted) throw new Error('BILLS_RESTRICTED');
      const cents = Math.round(amount * 100);
      const balanceCents = Math.round(Number(acct.balance) * 100);
      const availableCents = Math.round(Number(acct.availableBalance) * 100);
      if (availableCents < cents || balanceCents < cents) throw new Error('INSUFFICIENT_FUNDS');

      const newBalance = ((balanceCents - cents) / 100).toFixed(2);
      const newAvailable = ((availableCents - cents) / 100).toFixed(2);
      const txnId = `BILL-${randomUUID().replace(/-/g, '').slice(0, 12).toUpperCase()}`;
      const description = memo?.trim() ? `${payeeName.trim().slice(0, 180)} — ${memo.trim().slice(0, 250)}` : payeeName.trim().slice(0, 512);
      await tx.update(bankAccounts).set({ balance: newBalance, availableBalance: newAvailable }).where(eq(bankAccounts.id, accountId));
      await tx.insert(transactions).values({
        txnId, accountId, date, description,
        amount: (-cents / 100).toFixed(2),
        currency: acct.currency ?? 'USD',
        category: 'Bills',
      });
      return { txnId, newBalance: Number(newBalance), newAvailable: Number(newAvailable) };
    });
    return res.status(201).json({ ok: true, ...result });
  } catch (error) {
    const code = error instanceof Error ? error.message : '';
    if (code === 'ACCOUNT_NOT_FOUND') return res.status(404).json({ error: 'Account not found.' });
    if (code === 'BILLS_RESTRICTED') return res.status(403).json({ error: 'Bill payments are currently restricted on this account. Please contact support.' });
    if (code === 'INSUFFICIENT_FUNDS') return res.status(400).json({ error: 'Insufficient available balance.' });
    throw error;
  }
}
