/**
 * PATCH /api/admin/accounts/:accountId/balance
 * Admin: safely update account balances and interest rate.
 *
 * A direct balance adjustment is also recorded in the account ledger so the
 * customer dashboard and the account balance stay in sync.
 */
import type { Request, Response } from 'express';
import { db } from '../../../../db/client.js';
import { bankAccounts, transactions } from '../../../../db/schema.js';
import { eq } from 'drizzle-orm';
import { requireAdmin } from '../../../../admin-guard.js';
import { randomUUID } from 'node:crypto';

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

    const oldBalanceCents = Math.round(Number(account.balance) * 100);
    const oldAvailableCents = Math.round(Number(account.availableBalance) * 100);
    const nextBalanceCents = balance === undefined ? oldBalanceCents : Math.round(balance * 100);
    const balanceDeltaCents = nextBalanceCents - oldBalanceCents;

    // The admin form sends the existing available balance even when the admin
    // only edits total balance. Treat an unchanged value as "follow the balance
    // adjustment" so deposits/withdrawals affect both figures consistently.
    const suppliedAvailableCents = availableBalance === undefined
      ? oldAvailableCents
      : Math.round(availableBalance * 100);
    const nextAvailableCents = suppliedAvailableCents === oldAvailableCents
      ? oldAvailableCents + balanceDeltaCents
      : suppliedAvailableCents;

    if (nextAvailableCents < 0 || nextAvailableCents > nextBalanceCents) {
      return { error: 'INVALID_AVAILABLE_BALANCE' as const };
    }

    const updates: Record<string, string | null> = {};
    if (balance !== undefined) updates.balance = (nextBalanceCents / 100).toFixed(2);
    if (availableBalance !== undefined || balanceDeltaCents !== 0) {
      updates.availableBalance = (nextAvailableCents / 100).toFixed(2);
    }
    if (interestRate !== undefined) updates.interestRate = interestRate === null ? null : String(interestRate);

    if (Object.keys(updates).length > 0) {
      await tx.update(bankAccounts).set(updates).where(eq(bankAccounts.id, accountId));
    }

    if (balanceDeltaCents !== 0) {
      const credit = balanceDeltaCents > 0;
      await tx.insert(transactions).values({
        txnId: `ADJ-${randomUUID().replace(/-/g, '').slice(0, 20).toUpperCase()}`,
        accountId,
        date: new Date().toISOString().slice(0, 10),
        description: credit ? 'Admin balance increase' : 'Admin balance adjustment',
        amount: (balanceDeltaCents / 100).toFixed(2),
        currency: account.currency ?? 'USD',
        category: credit ? 'Deposit' : 'Withdrawal',
      });
    }

    return {
      ok: true as const,
      balance: nextBalanceCents / 100,
      availableBalance: nextAvailableCents / 100,
    };
  });

  if (result.error === 'NOT_FOUND') return res.status(404).json({ error: 'Account not found.' });
  if (result.error === 'INVALID_AVAILABLE_BALANCE') {
    return res.status(400).json({ error: 'Available balance must be non-negative and cannot exceed the account balance.' });
  }
  return res.json(result);
}
