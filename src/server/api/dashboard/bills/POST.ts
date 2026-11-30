/**
 * POST /api/dashboard/bills
 * Customer: pay a bill — creates a real debit transaction and deducts balance.
 *
 * Body: { accountId, payeeName, amount, date, memo? }
 */
import type { Request, Response } from 'express';
import { db } from '../../../db/client.js';
import { bankAccounts, transactions } from '../../../db/schema.js';
import { eq } from 'drizzle-orm';
import { getAuth } from '../../../../lib/auth/auth.js';
import { randomUUID } from 'node:crypto';

export default async function handler(req: Request, res: Response) {
  // Verify session
  let userId: string | null = null;
  try {
    const session = await getAuth().api.getSession({ headers: req.headers as Record<string, string> });
    userId = session?.user?.id ?? null;
  } catch {
    // auth not ready
  }
  if (!userId) return res.status(401).json({ error: 'Unauthorized' });

  const { accountId, payeeName, amount, date, memo } = req.body as {
    accountId?: string;
    payeeName?: string;
    amount?: number;
    date?: string;
    memo?: string;
  };

  if (!accountId || !payeeName || amount === undefined || !date) {
    return res.status(400).json({ error: 'accountId, payeeName, amount, and date are required.' });
  }
  if (amount <= 0) {
    return res.status(400).json({ error: 'Amount must be greater than zero.' });
  }

  // Verify account belongs to this customer
  const [acct] = await db.select().from(bankAccounts)
    .where(eq(bankAccounts.id, accountId))
    .limit(1);

  if (!acct || acct.customerId !== userId) {
    return res.status(404).json({ error: 'Account not found.' });
  }

  // Check bills restriction
  if (acct.billsRestricted) {
    const msg = acct.billsRestrictionMessage?.trim()
      || 'Bill payments are currently restricted on this account. Please contact support.';
    return res.status(403).json({ error: msg });
  }

  // Check sufficient balance
  const currentBalance = parseFloat(String(acct.availableBalance));
  if (currentBalance < amount) {
    return res.status(400).json({ error: 'Insufficient available balance.' });
  }

  // Create debit transaction (negative amount)
  const txnId = `BILL-${randomUUID().replace(/-/g, '').slice(0, 10).toUpperCase()}`;
  const description = memo?.trim() ? `${payeeName} — ${memo.trim()}` : payeeName;

  await db.insert(transactions).values({
    txnId,
    accountId,
    date,
    description,
    amount: String(-Math.abs(amount)),
    currency: acct.currency ?? 'USD',
    category: 'Bills',
  });

  // Deduct from balance
  const newBalance = parseFloat(String(acct.balance)) - amount;
  const newAvail = currentBalance - amount;
  await db.update(bankAccounts)
    .set({ balance: String(newBalance), availableBalance: String(newAvail) })
    .where(eq(bankAccounts.id, accountId));

  res.status(201).json({ ok: true, txnId, newBalance, newAvailableBalance: newAvail });
}
