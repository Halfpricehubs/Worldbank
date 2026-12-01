import type { Request, Response } from 'express';
import { db, ensureTransferRequestsTable } from '../../db/client.js';
import { bankAccounts, transferRequests } from '../../db/schema.js';
import { eq, inArray, asc } from 'drizzle-orm';
import { getAuth } from '../../../lib/auth/auth.js';
import { randomUUID } from 'node:crypto';

export default async function handler(req: Request, res: Response) {
  await ensureTransferRequestsTable();
  let userId: string | null = null;
  try {
    const session = await getAuth().api.getSession({ headers: req.headers as Record<string, string> });
    userId = session?.user?.id ?? null;
  } catch {}
  if (!userId) return res.status(401).json({ error: 'Unauthorized' });

  const { fromAccountId, toAccountId, amount: rawAmount, memo } = req.body as {
    fromAccountId?: string; toAccountId?: string; amount?: number; memo?: string;
  };
  const amount = Number(rawAmount);
  if (!fromAccountId || !toAccountId || fromAccountId === toAccountId || !Number.isFinite(amount) ||
      amount <= 0 || Math.abs(amount * 100 - Math.round(amount * 100)) > 1e-7) {
    return res.status(400).json({ error: 'Choose two different accounts and enter a valid amount.' });
  }

  try {
    const created = await db.transaction(async tx => {
      const rows = await tx.select().from(bankAccounts)
        .where(inArray(bankAccounts.id, [fromAccountId, toAccountId]))
        .orderBy(asc(bankAccounts.id)).for('update');
      const from = rows.find(a => a.id === fromAccountId && a.customerId === userId);
      const to = rows.find(a => a.id === toAccountId && a.customerId === userId);
      if (!from || !to) throw new Error('ACCOUNT_NOT_FOUND');
      if (from.transferRestricted) throw new Error('TRANSFER_RESTRICTED|' + (from.restrictionMessage?.trim() || 'Transfers from this account are currently restricted. Please contact support.'));
      if (from.currency !== to.currency) throw new Error('CURRENCY_MISMATCH');
      if (Number(from.balance) < amount || Number(from.availableBalance) < amount) throw new Error('INSUFFICIENT_FUNDS');

      const [request] = await tx.insert(transferRequests).values({
        id: randomUUID(), customerId: userId, fromAccountId, toAccountId, type: 'internal',
        amount: amount.toFixed(2), currency: from.currency ?? 'USD',
        memo: memo?.trim().slice(0, 512) || null, status: 'pending',
      }).returning({ id: transferRequests.id });
      return request;
    });
    return res.status(201).json({
      ok: true, requestId: created.id, status: 'pending',
      message: 'Transfer request submitted for administrator approval. No funds have been deducted.',
    });
  } catch (error) {
    const code = error instanceof Error ? error.message : '';
    if (code === 'ACCOUNT_NOT_FOUND') return res.status(403).json({ error: 'Account not found or does not belong to you.' });
    if (code.startsWith('TRANSFER_RESTRICTED|')) return res.status(403).json({ error: code.slice('TRANSFER_RESTRICTED|'.length) });
    if (code === 'CURRENCY_MISMATCH') return res.status(400).json({ error: 'Internal transfers require accounts in the same currency.' });
    if (code === 'INSUFFICIENT_FUNDS') return res.status(400).json({ error: 'Insufficient available funds.' });
    throw error;
  }
}
