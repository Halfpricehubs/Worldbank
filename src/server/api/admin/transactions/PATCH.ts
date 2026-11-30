/**
 * PATCH /api/admin/transactions/:txnId
 * Edit a ledger entry and atomically apply the amount difference to its account.
 */
import type { Request, Response } from 'express';
import { db } from '../../../db/client.js';
import { transactions, bankAccounts } from '../../../db/schema.js';
import { eq } from 'drizzle-orm';
import { requireAdmin } from '../../../admin-guard.js';

function validDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

export default async function handler(req: Request, res: Response) {
  const guard = await requireAdmin(req, res);
  if (!guard) return;

  const { txnId } = req.params as { txnId: string };
  const { description, amount, date, category } = req.body as {
    description?: string;
    amount?: number;
    date?: string;
    category?: string;
  };

  if (description !== undefined && (!description.trim() || description.length > 512)) {
    return res.status(400).json({ error: 'Description must contain 1–512 characters.' });
  }
  if (amount !== undefined && (typeof amount !== 'number' || !Number.isFinite(amount) ||
      Math.abs(amount * 100 - Math.round(amount * 100)) > 1e-7)) {
    return res.status(400).json({ error: 'Amount must be a valid number with at most two decimal places.' });
  }
  if (date !== undefined && !validDate(date)) {
    return res.status(400).json({ error: 'Date must be a valid YYYY-MM-DD date.' });
  }
  if (category !== undefined && (!category.trim() || category.length > 64)) {
    return res.status(400).json({ error: 'Category must contain 1–64 characters.' });
  }
  if (description === undefined && amount === undefined && date === undefined && category === undefined) {
    return res.status(400).json({ error: 'At least one field to update is required.' });
  }

  const result = await db.transaction(async (tx) => {
    const [current] = await tx.select().from(transactions)
      .where(eq(transactions.txnId, txnId)).for('update').limit(1);
    if (!current) return { error: 'NOT_FOUND' as const };

    const [account] = await tx.select().from(bankAccounts)
      .where(eq(bankAccounts.id, current.accountId)).for('update').limit(1);
    if (!account) return { error: 'ACCOUNT_NOT_FOUND' as const };

    const oldCents = Math.round(Number(current.amount) * 100);
    const newCents = amount === undefined ? oldCents : Math.round(amount * 100);
    const delta = newCents - oldCents;
    const nextBalance = Math.round(Number(account.balance) * 100) + delta;
    const nextAvailable = Math.round(Number(account.availableBalance) * 100) + delta;
    if (nextBalance < 0 || nextAvailable < 0) return { error: 'NEGATIVE_BALANCE' as const };

    if (delta !== 0) {
      await tx.update(bankAccounts).set({
        balance: (nextBalance / 100).toFixed(2),
        availableBalance: (nextAvailable / 100).toFixed(2),
      }).where(eq(bankAccounts.id, account.id));
    }

    const updates: Record<string, string> = {};
    if (description !== undefined) updates.description = description.trim();
    if (amount !== undefined) updates.amount = (newCents / 100).toFixed(2);
    if (date !== undefined) updates.date = date;
    if (category !== undefined) updates.category = category.trim();
    await tx.update(transactions).set(updates).where(eq(transactions.txnId, txnId));
    return { ok: true as const };
  });

  if (result.error === 'NOT_FOUND') return res.status(404).json({ error: 'Transaction not found.' });
  if (result.error === 'ACCOUNT_NOT_FOUND') return res.status(404).json({ error: 'Transaction account not found.' });
  if (result.error === 'NEGATIVE_BALANCE') {
    return res.status(409).json({ error: 'This edit would make the account balance negative.' });
  }
  return res.json(result);
}
