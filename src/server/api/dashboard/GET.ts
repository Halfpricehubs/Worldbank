import type { Request, Response } from 'express';
import { db } from '../../db/client.js';
import { customers, bankAccounts, transactions, adminMessages } from '../../db/schema.js';
import { eq, desc } from 'drizzle-orm';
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

  const [customer] = await db.select().from(customers).where(eq(customers.id, userId)).limit(1);
  if (!customer) {
    return res.status(404).json({ error: 'Customer profile not found.' });
  }

  const accts = await db.select().from(bankAccounts).where(eq(bankAccounts.customerId, userId));

  const messages = await db.select().from(adminMessages)
    .where(eq(adminMessages.customerId, userId))
    .orderBy(desc(adminMessages.createdAt)).limit(50);

  // Fetch transactions for all accounts
  const txnsByAccount: typeof transactions.$inferSelect[] = [];
  for (const acct of accts) {
    const rows = await db.select().from(transactions)
      .where(eq(transactions.accountId, acct.id))
      .orderBy(desc(transactions.createdAt))
      .limit(1000);
    txnsByAccount.push(...rows);
  }

  // Sort by date desc
  txnsByAccount.sort((a, b) => {
    const createdA = a.createdAt?.getTime() ?? new Date(`${a.date}T00:00:00Z`).getTime();
    const createdB = b.createdAt?.getTime() ?? new Date(`${b.date}T00:00:00Z`).getTime();
    return createdB - createdA;
  });

  res.json({
    ok: true,
    customer: {
      id: customer.id,
      firstName: customer.firstName,
      lastName: customer.lastName,
      email: customer.email,
      memberSince: customer.memberSince,
      accounts: accts.map((a) => ({
        id: a.id,
        type: a.type,
        label: a.label,
        accountNumber: a.accountNumber,
        currency: a.currency ?? 'USD',
        balance: parseFloat(String(a.balance)),
        availableBalance: parseFloat(String(a.availableBalance)),
        interestRate: a.interestRate ? parseFloat(String(a.interestRate)) : undefined,
      })),
      messages: messages.map((message) => ({
        id: message.id,
        subject: message.subject,
        body: message.body,
        read: message.read ?? false,
        createdAt: message.createdAt ? message.createdAt.toISOString() : new Date().toISOString(),
      })),
      transactions: txnsByAccount.map((t) => ({
        id: t.txnId,
        date: t.date,
        description: t.description,
        amount: parseFloat(String(t.amount)),
        currency: t.currency ?? 'USD',
        category: t.category,
        accountId: t.accountId,
      })),
    },
  });
}
