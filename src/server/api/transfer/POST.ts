import type { Request, Response } from 'express';
import { db } from '../../db/client.js';
import { bankAccounts, transactions } from '../../db/schema.js';
import { eq, and, inArray, asc } from 'drizzle-orm';
import { getAuth } from '../../../lib/auth/auth.js';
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

  const { fromAccountId, toAccountId, amount: rawAmount, memo } = req.body as {
    fromAccountId?: string;
    toAccountId?: string;
    amount?: number;
    memo?: string;
  };
  const amount = Number(rawAmount);
  if (!fromAccountId || !toAccountId || !Number.isFinite(amount) || amount <= 0 || !Number.isSafeInteger(Math.round(amount * 100)) || Math.abs(amount * 100 - Math.round(amount * 100)) > 1e-7) {
    return res.status(400).json({ error: 'Provide two accounts and a positive amount with no more than two decimal places.' });
  }
  if (fromAccountId === toAccountId) return res.status(400).json({ error: 'Cannot transfer to the same account.' });

  try {
    const result = await db.transaction(async (tx) => {
      // Lock both rows in a stable order so concurrent/reversed transfers cannot
      // spend the same balance or deadlock each other.
      const rows = await tx.select().from(bankAccounts)
        .where(inArray(bankAccounts.id, [fromAccountId, toAccountId]))
        .orderBy(asc(bankAccounts.id))
        .for('update');
      const fromAcct = rows.find((a) => a.id === fromAccountId && a.customerId === userId);
      const toAcct = rows.find((a) => a.id === toAccountId && a.customerId === userId);
      if (!fromAcct || !toAcct) throw new Error('ACCOUNT_NOT_FOUND');
      if (fromAcct.transferRestricted) throw new Error('TRANSFER_RESTRICTED');
      if (fromAcct.currency !== toAcct.currency) throw new Error('CURRENCY_MISMATCH');

      const debit = Math.round(amount * 100);
      const fromBalance = Math.round(Number(fromAcct.balance) * 100);
      const fromAvailable = Math.round(Number(fromAcct.availableBalance) * 100);
      const toBalance = Math.round(Number(toAcct.balance) * 100);
      const toAvailable = Math.round(Number(toAcct.availableBalance) * 100);
      if (fromAvailable < debit || fromBalance < debit) throw new Error('INSUFFICIENT_FUNDS');

      const nextFromBalance = ((fromBalance - debit) / 100).toFixed(2);
      const nextFromAvailable = ((fromAvailable - debit) / 100).toFixed(2);
      const nextToBalance = ((toBalance + debit) / 100).toFixed(2);
      const nextToAvailable = ((toAvailable + debit) / 100).toFixed(2);
      await tx.update(bankAccounts).set({ balance: nextFromBalance, availableBalance: nextFromAvailable }).where(eq(bankAccounts.id, fromAccountId));
      await tx.update(bankAccounts).set({ balance: nextToBalance, availableBalance: nextToAvailable }).where(eq(bankAccounts.id, toAccountId));

      const txnBase = `TRF-${randomUUID().replace(/-/g, '').toUpperCase()}`;
      const description = memo?.trim() ? `Transfer — ${memo.trim().slice(0, 350)}` : 'Internal Transfer';
      const today = new Date().toISOString().slice(0, 10);
      await tx.insert(transactions).values([
        { txnId: `${txnBase}-D`, accountId: fromAccountId, date: today, description: `${description} to ${toAcct.label}`, amount: (-debit / 100).toFixed(2), currency: fromAcct.currency ?? 'USD', category: 'Transfer' },
        { txnId: `${txnBase}-C`, accountId: toAccountId, date: today, description: `${description} from ${fromAcct.label}`, amount: (debit / 100).toFixed(2), currency: toAcct.currency ?? 'USD', category: 'Transfer' },
      ]);
      return { fromBalance: Number(nextFromBalance), toBalance: Number(nextToBalance), currency: fromAcct.currency ?? 'USD', fromLabel: fromAcct.label, toLabel: toAcct.label };
    });

    return res.json({
      ok: true,
      message: `Successfully transferred ${result.currency} ${amount.toFixed(2)} from ${result.fromLabel} to ${result.toLabel}.`,
      newFromBalance: result.fromBalance,
      newToBalance: result.toBalance,
    });
  } catch (error) {
    const code = error instanceof Error ? error.message : '';
    if (code === 'ACCOUNT_NOT_FOUND') return res.status(403).json({ error: 'Account not found or does not belong to you.' });
    if (code === 'TRANSFER_RESTRICTED') return res.status(403).json({ error: 'Transfers from this account are currently restricted. Please contact support for assistance.', restricted: true });
    if (code === 'CURRENCY_MISMATCH') return res.status(400).json({ error: 'Internal transfers require accounts in the same currency.' });
    if (code === 'INSUFFICIENT_FUNDS') return res.status(400).json({ error: 'Insufficient available funds.' });
    throw error;
  }
}
