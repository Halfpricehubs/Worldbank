/**
 * GET /api/admin/stats
 * Returns live counts for the admin overview dashboard.
 */
import type { Request, Response } from 'express';
import { db } from '../../../db/client.js';
import { customers, applications, contactMessages, bankAccounts } from '../../../db/schema.js';
import { eq, sql } from 'drizzle-orm';
import { requireAdmin } from '../../../admin-guard.js';

export default async function handler(req: Request, res: Response) {
  const guard = await requireAdmin(req, res);
  if (!guard) return;

  const [
    [{ count: totalCustomers }],
    [{ count: totalApplications }],
    [{ count: pendingApplications }],
    [{ count: unreadMessages }],
    allAccounts,
  ] = await Promise.all([
    db.select({ count: sql<number>`count(*)` }).from(customers),
    db.select({ count: sql<number>`count(*)` }).from(applications),
    db.select({ count: sql<number>`count(*)` }).from(applications).where(eq(applications.status, 'pending')),
    db.select({ count: sql<number>`count(*)` }).from(contactMessages).where(eq(contactMessages.read, false)),
    db.select({ balance: bankAccounts.balance, currency: bankAccounts.currency }).from(bankAccounts),
  ]);

  // Sum USD balances only (don't mix currencies)
  const totalUsdAum = allAccounts
    .filter((a) => !a.currency || a.currency === 'USD')
    .reduce((s, a) => s + parseFloat(String(a.balance)), 0);

  res.json({
    ok: true,
    totalCustomers: Number(totalCustomers),
    totalApplications: Number(totalApplications),
    pendingApplications: Number(pendingApplications),
    unreadMessages: Number(unreadMessages),
    totalUsdAum,
  });
}
