import type { Request, Response } from 'express';
import { db } from '../../../db/client.js';
import { bankAccounts, transactions } from '../../../db/schema.js';
import { eq, and, gte, sql } from 'drizzle-orm';
import { getAuth } from '../../../../lib/auth/auth.js';
import { randomUUID } from 'node:crypto';

export default async function handler(req: Request, res: Response) {
  let userId: string | null = null;
  try {
    const session = await getAuth().api.getSession({ headers: req.headers as Record<string, string> });
    userId = session?.user?.id ?? null;
  } catch {
    // Treat an unavailable auth session as unauthenticated.
  }
  if (!userId) return res.status(401).json({ error: 'Unauthorized' });

  const { accountId, payeeName, amount, date, memo } = req.body as {
    accountId?: string;
    payeeName?: string;
    amount?: number;
    date?: string;
    memo?: string;
  };

  if (!accountId || typeof payeeName !== 'string' || !payeeName.trim() ||
      typeof amount !== 'number' || !Number.isFinite(amount) || amount <= 0 ||
      Math.round(amount * 100) !== amount * 100 ||
      typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return res.status(400).json({ error: 'Provide a valid account, payee, amount and payment date.' });
  }

  try {
    const result = await db.transaction(async (tx) => {
      const [acct] = await tx.select().from(bankAccounts)
        .where(and(eq(bankAccounts.id, accountId), eq(bankAccounts.customerId, userId)))
        .limit(1);
      if (!acct) throw new Error('ACCOUNT_NOT_FOUND');
      if (acct.billsRestricted) throw new Error(acct.billsRestrictionMessage?.trim() || 'BILLS_RESTRICTED');

      const value = amount.toFixed(2);
      const [updated] = await tx.update(bankAccounts)
        .set({
          balance: sql`${bankAccounts.balance} - ${value}::numeric`,
          availableBalance: sql`${bankAccounts.availableBalance} - ${value}::numeric`,
        })
        .where(and(
          eq(bankAccounts.id, accountId),
          eq(bankAccounts.customerId, userId),
          gte(bankAccounts.balance, value),
          gte(bankAccounts.availableBalance, value),
        ))
        .returning({ balance: bankAccounts.balance, availableBalance: bankAccounts.availableBalance });
      if (!updated) throw new Error('INSUFFICIENT_FUNDS');

      const txnId = `BILL-${randomUUID().replace(/-/g, '').slice(0, 16).toUpperCase()}`;
      const cleanPayee = payeeName.trim().slice(0, 160);
      const cleanMemo = typeof memo === 'string' ? memo.trim().slice(0, 200) : '';
      await tx.insert(transactions).values({
        txnId,
        accountId,
        date,
        description: cleanMemo ? `${cleanPayee} — ${cleanMemo}` : cleanPayee,
        amount: `-${value}`,
        currency: acct.currency ?? 'USD',
        category: 'Bills',
      });

      return {
        txnId,
        newBalance: Number(updated.balance),
        newAvailableBalance: Number(updated.availableBalance),
        currency: acct.currency ?? 'USD',
      };
    });

    return res.status(201).json({ ok: true, ...result });
  } catch (error) {
    const reason = error instanceof Error ? error.message : '';
    if (reason === 'ACCOUNT_NOT_FOUND') return res.status(404).json({ error: 'Account not found.' });
    if (reason === 'INSUFFICIENT_FUNDS') return res.status(400).json({ error: 'Insufficient available balance.' });
    if (reason === 'BILLS_RESTRICTED' || (reason && reason !== 'ACCOUNT_NOT_FOUND' && reason !== 'INSUFFICIENT_FUNDS')) {
      return res.status(403).json({ error: reason === 'BILLS_RESTRICTED' ? 'Bill payments are currently restricted on this account.' : reason });
    }
    console.error('Bill payment ledger operation failed.');
    return res.status(500).json({ error: 'Payment could not be recorded. No changes were saved.' });
  }
}
