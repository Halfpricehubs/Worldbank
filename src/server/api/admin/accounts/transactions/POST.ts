/**
 * POST /api/admin/accounts/:accountId/transactions
 * Admin: add a transaction to a bank account.
 */
import type { Request, Response } from 'express';
import { db } from '../../../../db/client.js';
import { transactions, bankAccounts } from '../../../../db/schema.js';
import { eq } from 'drizzle-orm';
import { requireAdmin } from '../../../../admin-guard.js';
import { randomUUID } from 'crypto';

export default async function handler(req: Request, res: Response) {
  const guard = await requireAdmin(req, res);
  if (!guard) return;

  const { accountId } = req.params as { accountId: string };
  const { description, amount, date, category, updateBalance } = req.body as {
    description?: string;
    amount?: number;
    date?: string;
    category?: string;
    updateBalance?: boolean;
  };

  if (!description || amount === undefined || !date || !category) {
    return res.status(400).json({ error: 'description, amount, date, and category are required.' });
  }

  // Get account to know currency
  const [acct] = await db.select().from(bankAccounts).where(eq(bankAccounts.id, accountId));
  if (!acct) return res.status(404).json({ error: 'Account not found.' });

  const txnId = `ADM-${randomUUID().replace(/-/g, '').slice(0, 12).toUpperCase()}`;

  await db.insert(transactions).values({
    txnId,
    accountId,
    date,
    description,
    amount: String(amount),
    currency: acct.currency ?? 'USD',
    category,
  });

  // Optionally adjust balance
  if (updateBalance) {
    const newBalance = parseFloat(String(acct.balance)) + amount;
    const newAvail = parseFloat(String(acct.availableBalance)) + amount;
    await db.update(bankAccounts)
      .set({ balance: String(newBalance), availableBalance: String(newAvail) })
      .where(eq(bankAccounts.id, accountId));
  }

  res.status(201).json({ ok: true, txnId });
}
