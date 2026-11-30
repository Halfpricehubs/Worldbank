import type { Request, Response } from 'express';
import { db } from '../../db/client.js';
import { bankAccounts, transactions } from '../../db/schema.js';
import { eq, and } from 'drizzle-orm';
import { getAuth } from '../../../lib/auth/auth.js';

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

  const { fromAccountId, toAccountId, amount, memo } = req.body as {
    fromAccountId?: string;
    toAccountId?: string;
    amount?: number;
    memo?: string;
  };

  if (!fromAccountId || !toAccountId || !amount || amount <= 0) {
    return res.status(400).json({ error: 'fromAccountId, toAccountId, and a positive amount are required.' });
  }

  if (fromAccountId === toAccountId) {
    return res.status(400).json({ error: 'Cannot transfer to the same account.' });
  }

  // Verify both accounts belong to this customer
  const [fromAcct] = await db.select().from(bankAccounts)
    .where(and(eq(bankAccounts.id, fromAccountId), eq(bankAccounts.customerId, userId)))
    .limit(1);

  const [toAcct] = await db.select().from(bankAccounts)
    .where(and(eq(bankAccounts.id, toAccountId), eq(bankAccounts.customerId, userId)))
    .limit(1);

  if (!fromAcct || !toAcct) {
    return res.status(403).json({ error: 'Account not found or does not belong to you.' });
  }

  // Check transfer restriction on source account
  if (fromAcct.transferRestricted) {
    return res.status(403).json({
      error: fromAcct.restrictionMessage ?? 'Transfers from this account are currently restricted. Please contact support for assistance.',
      restricted: true,
    });
  }

  const fromBalance = parseFloat(String(fromAcct.balance));
  if (fromBalance < amount) {
    return res.status(400).json({ error: 'Insufficient funds.' });
  }

  const today = new Date().toISOString().slice(0, 10);
  const txnBase = `TXN-${Date.now().toString(36).toUpperCase()}`;
  const desc = memo ? `Transfer — ${memo}` : 'Internal Transfer';

  // Deduct from source
  await db.update(bankAccounts)
    .set({
      balance: String(fromBalance - amount),
      availableBalance: String(fromBalance - amount),
    })
    .where(eq(bankAccounts.id, fromAccountId));

  // Credit destination
  const toBalance = parseFloat(String(toAcct.balance));
  await db.update(bankAccounts)
    .set({
      balance: String(toBalance + amount),
      availableBalance: String(toBalance + amount),
    })
    .where(eq(bankAccounts.id, toAccountId));

  // Write debit transaction
  await db.insert(transactions).values({
    txnId: `${txnBase}-D`,
    accountId: fromAccountId,
    date: today,
    description: `${desc} to ${toAcct.label}`,
    amount: String(-amount),
    category: 'Transfer',
  });

  // Write credit transaction
  await db.insert(transactions).values({
    txnId: `${txnBase}-C`,
    accountId: toAccountId,
    date: today,
    description: `${desc} from ${fromAcct.label}`,
    amount: String(amount),
    category: 'Transfer',
  });

  res.json({
    ok: true,
    message: `Successfully transferred $${amount.toFixed(2)} from ${fromAcct.label} to ${toAcct.label}.`,
    newFromBalance: fromBalance - amount,
    newToBalance: toBalance + amount,
  });
}
