/**
 * POST /api/transfer/external
 *
 * Initiates an outgoing wire/ACH transfer to an external bank account.
 * Deducts from the customer's source account and records the transaction.
 *
 * Body: {
 *   fromAccountId, amount, recipientName, bankName,
 *   accountNumber, routingOrIban, memo?
 * }
 */
import type { Request, Response } from 'express';
import { db } from '../../../db/client.js';
import { bankAccounts, transactions } from '../../../db/schema.js';
import { eq, and } from 'drizzle-orm';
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

  if (!userId) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  const { fromAccountId, amount, recipientName, bankName, accountNumber, routingOrIban, memo } = req.body as {
    fromAccountId?: string;
    amount?: number;
    recipientName?: string;
    bankName?: string;
    accountNumber?: string;
    routingOrIban?: string;
    memo?: string;
  };

  if (!fromAccountId || !amount || amount <= 0 || !recipientName || !bankName || !accountNumber || !routingOrIban) {
    return res.status(400).json({ error: 'fromAccountId, amount, recipientName, bankName, accountNumber, and routingOrIban are required.' });
  }

  // Verify account belongs to this customer
  const [fromAcct] = await db.select().from(bankAccounts)
    .where(and(eq(bankAccounts.id, fromAccountId), eq(bankAccounts.customerId, userId)))
    .limit(1);

  if (!fromAcct) {
    return res.status(404).json({ error: 'Source account not found.' });
  }

  // Check transfer restriction
  if (fromAcct.transferRestricted) {
    return res.status(403).json({
      error: fromAcct.restrictionMessage ?? 'Transfers from this account are currently restricted. Please contact support for assistance.',
      restricted: true,
    });
  }

  const currentBalance = parseFloat(String(fromAcct.balance));
  if (currentBalance < amount) {
    return res.status(400).json({ error: 'Insufficient funds.' });
  }

  const newBalance = (currentBalance - amount).toFixed(2);
  const today = new Date().toISOString().slice(0, 10);
  const txnId = `EXT-${randomUUID().slice(0, 8).toUpperCase()}`;
  const description = memo
    ? `Wire to ${recipientName} — ${memo}`
    : `Wire to ${recipientName} at ${bankName}`;

  // Deduct balance
  await db.update(bankAccounts)
    .set({ balance: newBalance, availableBalance: newBalance })
    .where(eq(bankAccounts.id, fromAccountId));

  // Record outgoing transaction
  await db.insert(transactions).values({
    txnId,
    accountId: fromAccountId,
    date: today,
    description,
    amount: (-amount).toFixed(2),
    currency: fromAcct.currency ?? 'USD',
    category: 'Transfer',
  });

  res.status(201).json({
    ok: true,
    txnId,
    newBalance: parseFloat(newBalance),
    message: `Transfer of ${amount} ${fromAcct.currency ?? 'USD'} to ${recipientName} submitted successfully.`,
  });
}
