/**
 * POST /api/admin/provision
 * Admin-only customer provisioning. Creates the auth identity, customer profile,
 * bank accounts, and application link in one database transaction.
 */
import type { Request, Response } from 'express';
import { db } from '../../../db/client.js';
import { applications, customers, bankAccounts, user as userTable, account as authAccount } from '../../../db/schema.js';
import { eq } from 'drizzle-orm';
import { requireAdmin } from '../../../admin-guard.js';
import { hashPasswordForAuth } from '../../../auth-helpers.js';
import { randomUUID, randomInt } from 'node:crypto';

export default async function handler(req: Request, res: Response) {
  const guard = await requireAdmin(req, res);
  if (!guard) return;

  const { applicationId, email: rawEmail, password, firstName, lastName, accountType, currency } = req.body as {
    applicationId?: string;
    email?: string;
    password?: string;
    firstName?: string;
    lastName?: string;
    accountType?: string;
    currency?: string;
  };

  const email = rawEmail?.trim().toLowerCase();
  if (!applicationId || !email || !password || !firstName?.trim() || !lastName?.trim() || !accountType) {
    return res.status(400).json({ error: 'applicationId, email, password, firstName, lastName and accountType are required.' });
  }
  if (password.length < 12) return res.status(400).json({ error: 'Use a password with at least 12 characters.' });
  if (!['checking', 'savings', 'both'].includes(accountType)) {
    return res.status(400).json({ error: 'accountType must be checking, savings, or both.' });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ error: 'Enter a valid email address.' });
  }
  const acctCurrency = currency === 'EUR' ? 'EUR' : 'USD';
  const cleanFirstName = firstName.trim().slice(0, 255);
  const cleanLastName = lastName.trim().slice(0, 255);

  try {
    const userId = randomUUID();
    const authAccountId = randomUUID();
    const passwordHash = await hashPasswordForAuth(password);
    const today = new Date().toISOString().slice(0, 10);

    await db.transaction(async (tx) => {
      const [app] = await tx.select().from(applications)
        .where(eq(applications.applicationId, applicationId))
        .for('update')
        .limit(1);
      if (!app) throw new Error('APPLICATION_NOT_FOUND');
      if (app.status !== 'approved') throw new Error('APPLICATION_NOT_APPROVED');
      if (app.customerId) throw new Error('APPLICATION_ALREADY_PROVISIONED');

      const [existing] = await tx.select({ id: userTable.id })
        .from(userTable)
        .where(eq(userTable.email, email))
        .limit(1);
      if (existing) throw new Error('DUPLICATE_EMAIL');

      await tx.insert(userTable).values({
        id: userId,
        name: `${cleanFirstName} ${cleanLastName}`,
        email,
        emailVerified: true,
        isAdmin: false,
      });
      await tx.insert(authAccount).values({
        id: authAccountId,
        accountId: userId,
        providerId: 'credential',
        userId,
        password: passwordHash,
      });
      await tx.insert(customers).values({
        id: userId,
        firstName: cleanFirstName,
        lastName: cleanLastName,
        email,
        memberSince: today,
      });

      if (accountType === 'checking' || accountType === 'both') {
        await tx.insert(bankAccounts).values({
          id: randomUUID(),
          customerId: userId,
          type: 'checking',
          label: acctCurrency === 'EUR' ? 'Primary Current Account' : 'Primary Checking',
          accountNumber: `****${randomInt(1000, 10000)}`,
          currency: acctCurrency,
          balance: '0.00',
          availableBalance: '0.00',
          transferRestricted: false,
          restrictionMessage: null,
        });
      }

      if (accountType === 'savings' || accountType === 'both') {
        await tx.insert(bankAccounts).values({
          id: randomUUID(),
          customerId: userId,
          type: 'savings',
          label: acctCurrency === 'EUR' ? 'High-Yield Savings (EUR)' : 'High-Yield Savings',
          accountNumber: `****${randomInt(1000, 10000)}`,
          currency: acctCurrency,
          balance: '0.00',
          availableBalance: '0.00',
          interestRate: '4.75',
          transferRestricted: false,
          restrictionMessage: null,
        });
      }

      await tx.update(applications)
        .set({ status: 'approved', customerId: userId })
        .where(eq(applications.applicationId, applicationId));
    });

    return res.status(201).json({
      ok: true,
      userId,
      message: `Login created for ${cleanFirstName} ${cleanLastName} with ${acctCurrency} accounts. The customer can now sign in with ${email}.`,
    });
  } catch (error) {
    const code = error instanceof Error ? error.message : '';
    if (code === 'APPLICATION_NOT_FOUND') return res.status(404).json({ error: 'Application not found.' });
    if (code === 'APPLICATION_NOT_APPROVED') return res.status(409).json({ error: 'Approve this application before provisioning the customer.' });
    if (code === 'APPLICATION_ALREADY_PROVISIONED') return res.status(409).json({ error: 'This application has already been provisioned.' });
    if (code === 'DUPLICATE_EMAIL' || code.includes('unique')) return res.status(409).json({ error: 'An account with that email already exists.' });
    throw error;
  }
}
