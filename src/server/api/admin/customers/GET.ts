/**
 * GET /api/admin/customers
 * Returns all customers with their bank accounts and recent transactions.
 */
import type { Request, Response } from 'express';
import { db } from '../../../db/client.js';
import { customers, bankAccounts, transactions } from '../../../db/schema.js';
import { eq } from 'drizzle-orm';
import { requireAdmin } from '../../../admin-guard.js';

export default async function handler(req: Request, res: Response) {
  const guard = await requireAdmin(req, res);
  if (!guard) return;

  const allCustomers = await db.select().from(customers);
  const result = [];

  for (const c of allCustomers) {
    const accts = await db.select().from(bankAccounts).where(eq(bankAccounts.customerId, c.id));
    const txns: typeof transactions.$inferSelect[] = [];
    for (const a of accts) {
      const rows = await db.select().from(transactions)
        .where(eq(transactions.accountId, a.id))
        .limit(50);
      txns.push(...rows);
    }
    txns.sort((a, b) => b.date.localeCompare(a.date));

    result.push({
      id: c.id,
      firstName: c.firstName,
      lastName: c.lastName,
      email: c.email,
      memberSince: c.memberSince,
      accounts: accts.map((a) => ({
        id: a.id,
        type: a.type,
        label: a.label,
        accountNumber: a.accountNumber,
        currency: a.currency ?? 'USD',
        balance: parseFloat(String(a.balance)),
        availableBalance: parseFloat(String(a.availableBalance)),
        interestRate: a.interestRate ? parseFloat(String(a.interestRate)) : undefined,
        transferRestricted: a.transferRestricted ?? false,
        billsRestricted: a.billsRestricted ?? false,
      })),
      transactions: txns.map((t) => ({
        id: t.txnId,
        date: t.date,
        description: t.description,
        amount: parseFloat(String(t.amount)),
        currency: t.currency ?? 'USD',
        category: t.category ?? 'Other',
        accountId: t.accountId,
      })),
    });
  }

  res.json({ ok: true, customers: result });
}
