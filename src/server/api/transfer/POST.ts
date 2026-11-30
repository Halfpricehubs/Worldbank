import type { Request, Response } from 'express';
import { db } from '../../db/client.js';
import { bankAccounts, transactions } from '../../db/schema.js';
import { eq, and, gte, sql } from 'drizzle-orm';
import { getAuth } from '../../../lib/auth/auth.js';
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

  const { fromAccountId, toAccountId, amount, memo } = req.body as {
    fromAccountId?: string;
    toAccountId?: string;
    amount?: number;
    memo?: string;
  };

  if (!fromAccountId || !toAccountId || typeof amount !== 'number' ||
      !Number.isFinite(amount) || amount <= 0 || Math.round(amount * 100) !== amount * 100) {
    return res.status(400).json({ error: 'Select both accounts and enter a positive amount with no more than two decimal places.' });
  }
  if (fromAccountId === toAccountId) {
    return res.status(400).json({ error: 'Cannot transfer to the same account.' });
  }

  try {
    const result = await db.transaction(async (tx) => {
      const [fromAcct] = await tx.select().from(bankAccounts)
        .where(and(eq(bankAccounts.id, fromAccountId), eq(bankAccounts.customerId, userId)))
        .limit(1);
      const [toAcct] = await tx.select().from(bankAccounts)
        .where(and(eq(bankAccounts.id, toAccountId), eq(bankAccounts.customerId, userId)))
        .limit(1);

      if (!fromAcct || !toAcct) throw new Error('ACCOUNT_NOT_FOUND');
      if (fromAcct.transferRestricted) throw new Error(fromAcct.restrictionMessage || 'TRANSFERS_RESTRICTED');
      if ((fromAcct.currency ?? 'USD') !== (toAcct.currency ?? 'USD')) throw new Error('CURRENCY_MISMATCH');

      const value = amount.toFixed(2);
      const [debited] = await tx.update(bankAccounts)
        .set({
          balance: sql`${bankAccounts.balance} - ${value}::numeric`,
          availableBalance: sql`${bankAccounts.availableBalance} - ${value}::numeric`,
        })
        .where(and(
          eq(bankAccounts.id, fromAccountId),
          eq(bankAccounts.customerId, userId),
          gte(bankAccounts.availableBalance, value),
        ))
        .returning({ balance: bankAccounts.balance, availableBalance: bankAccounts.availableBalance });

      if (!debited) throw new Error('INSUFFICIENT_FUNDS');

      const [credited] = await tx.update(bankAccounts)
        .set({
          balance: sql`${bankAccounts.balance} + ${value}::numeric`,
          availableBalance: sql`${bankAccounts.availableBalance} + ${value}::numeric`,
        })
        .where(and(eq(bankAccounts.id, toAccountId), eq(bankAccounts.customerId, userId)))
        .returning({ balance: bankAccounts.balance });

      if (!credited) throw new Error('ACCOUNT_NOT_FOUND');

      const txnBase = `TXN-${randomUUID().replace(/-/g, '').slice(0, 16).toUpperCase()}`;
      const today = new Date().toISOString().slice(0, 10);
      const safeMemo = typeof memo === 'string' ? memo.trim().slice(0, 200) : '';
      const desc = safeMemo ? `Transfer — ${safeMemo}` : 'Internal Transfer';

      await tx.insert(transactions).values([
        {
          txnId: `${txnBase}-D`, accountId: fromAccountId, date: today,
          description: `${desc} to ${toAcct.label}`, amount: `-${value}`,
          currency: fromAcct.currency ?? 'USD', category: 'Transfer',
        },
        {
          txnId: `${txnBase}-C`, accountId: toAccountId, date: today,
          description: `${desc} from ${fromAcct.label}`, amount: value,
          currency: toAcct.currency ?? 'USD', category: 'Transfer',
        },
      ]);

      return {
        newFromBalance: Number(debited.balance),
        newToBalance: Number(credited.balance),
        currency: fromAcct.currency ?? 'USD',
        fromLabel: fromAcct.label,
        toLabel: toAcct.label,
      };
    });

    return res.json({
      ok: true,
      message: `Successfully transferred ${result.currency} ${amount.toFixed(2)} from ${result.fromLabel} to ${result.toLabel}.`,
      newFromBalance: result.newFromBalance,
      newToBalance: result.newToBalance,
    });
  } catch (error) {
    const reason = error instanceof Error ? error.message : '';
    if (reason === 'ACCOUNT_NOT_FOUND') return res.status(404).json({ error: 'One or both accounts could not be found.' });
    if (reason === 'INSUFFICIENT_FUNDS') return res.status(400).json({ error: 'Insufficient available balance.' });
    if (reason === 'CURRENCY_MISMATCH') return res.status(400).json({ error: 'Transfers between different currencies are not supported.' });
    if (reason === 'TRANSFERS_RESTRICTED' || reason.length > 0 && reason !== 'ACCOUNT_NOT_FOUND') {
      if (reason !== 'INSUFFICIENT_FUNDS' && reason !== 'CURRENCY_MISMATCH') {
        return res.status(403).json({ error: reason === 'TRANSFERS_RESTRICTED' ? 'Transfers from this account are currently restricted.' : reason, restricted: true });
      }
    }
    console.error('Internal transfer failed.');
    return res.status(500).json({ error: 'Transfer could not be completed. No changes were saved.' });
  }
}
