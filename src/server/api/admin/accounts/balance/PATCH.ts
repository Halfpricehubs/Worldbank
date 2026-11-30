/**
 * PATCH /api/admin/accounts/:accountId/balance
 * Admin: safely update account balances and interest rate.
 */
import type { Request, Response } from 'express';
import { db } from '../../../../db/client.js';
import { bankAccounts } from '../../../../db/schema.js';
import { eq } from 'drizzle-orm';
import { requireAdmin } from '../../../../admin-guard.js';

function validMoney(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value) &&
    value >= 0 && Math.abs(value * 100 - Math.round(value * 100)) < 1e-7;
}

export default async function handler(req: Request, res: Response) {
  const guard = await requireAdmin(req, res);
  if (!guard) return;

  const { accountId } = req.params as { accountId: string };
  const { balance, availableBalance, interestRate } = req.body as {
    balance?: number;
    availableBalance?: number;
    interestRate?: number | null;
  };

  if (balance === undefined && availableBalance === undefined && interestRate === undefined) {
    return res.status(400).json({ error: 'At least one account field is required.' });
  }
  if (balance !== undefined && !validMoney(balance)) {
    return res.status(400).json({ error: 'Balance must be a non-negative amount with at most two decimal places.' });
  }
  if (availableBalance !== undefined && !validMoney(availableBalance)) {
    return res.status(400).json({ error: 'Available balance must be a non-negative amount with at most two decimal places.' });
  }
  if (interestRate !== undefined && interestRate !== null &&
      (typeof interestRate !== 'number' || !Number.isFinite(interestRate) || interestRate < 0 || interestRate > 100)) {
    return res.status(400).json({ error: 'Interest rate must be between 0 and 100.' });
  }

  const result = await db.transaction(async (tx) => {
    const [account] = await tx.select().from(bankAccounts)
      .where(eq(bankAccounts.id, accountId)).for('update').limit(1);
    if (!account) return { error: 'NOT_FOUND' as const };

    const nextBalance = balance ?? Number(account.balance);
    const nextAvailable = availableBalance ?? Number(account.availableBalance);
    if (nextAvailable > nextBalance) return { error: 'AVAILABLE_EXCEEDS_BALANCE' as const };

    const updates: Record<string, string | null> = {};
    if (balance !== undefined) updates.balance = balance.toFixed(2);
    if (availableBalance !== undefined) updates.availableBalance = availableBalance.toFixed(2);
    if (interestRate !== undefined) updates.interestRate = interestRate === null ? null : String(interestRate);

    await tx.update(bankAccounts).set(updates).where(eq(bankAccounts.id, accountId));
    return { ok: true as const, balance: nextBalance, availableBalance: nextAvailable };
  });

  if (result.error === 'NOT_FOUND') return res.status(404).json({ error: 'Account not found.' });
  if (result.error === 'AVAILABLE_EXCEEDS_BALANCE') {
    return res.status(400).json({ error: 'Available balance cannot exceed the account balance.' });
  }
  return res.json(result);
}
