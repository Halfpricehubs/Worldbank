import type { Request, Response } from 'express';
import { db } from '../../../../db/client.js';
import { transactions, bankAccounts } from '../../../../db/schema.js';
import { eq, desc } from 'drizzle-orm';
import { requireAdmin } from '../../../../admin-guard.js';

export default async function handler(req: Request, res: Response) {
  const guard = await requireAdmin(req, res);
  if (!guard) return;

  const customerId = req.params.customerId as string;
  if (!customerId) return res.status(400).json({ error: 'Customer ID is required.' });

  const accts = await db.select().from(bankAccounts).where(eq(bankAccounts.customerId, customerId));
  const allTxns: typeof transactions.$inferSelect[] = [];
  for (const acct of accts) {
    const rows = await db.select().from(transactions)
      .where(eq(transactions.accountId, acct.id))
      .orderBy(desc(transactions.createdAt))
      .limit(100);
    allTxns.push(...rows);
  }
  allTxns.sort((a, b) => b.date.localeCompare(a.date));

  res.json({ ok: true, transactions: allTxns.map((t) => ({
    id: t.txnId,
    date: t.date,
    description: t.description,
    amount: parseFloat(String(t.amount)),
    category: t.category,
    currency: t.currency ?? 'USD',
    accountId: t.accountId,
  })) });
}
