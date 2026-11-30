/**
 * POST /api/admin/provision
 *
 * Admin-only endpoint. Creates a BetterAuth user + customer profile + bank accounts
 * for an approved applicant. The temporary password is set here; the customer should
 * change it on first login.
 *
 * Body: { applicationId, email, password, firstName, lastName, accountType, currency }
 * currency: 'USD' | 'EUR' — defaults to 'USD'
 */
import type { Request, Response } from 'express';
import { db } from '../../../db/client.js';
import { applications, customers, bankAccounts } from '../../../db/schema.js';
import { eq } from 'drizzle-orm';
import { requireAdmin } from '../../../admin-guard.js';
import { createUserDirect } from '../../../auth-helpers.js';
import { randomUUID } from 'node:crypto';

export default async function handler(req: Request, res: Response) {
  const guard = await requireAdmin(req, res);
  if (!guard) return;

  const { applicationId, email, password, firstName, lastName, accountType, currency } = req.body as {
    applicationId?: string;
    email?: string;
    password?: string;
    firstName?: string;
    lastName?: string;
    accountType?: string;
    currency?: string;
  };

  if (!applicationId || !email || !password || !firstName || !lastName || !accountType) {
    return res.status(400).json({ error: 'applicationId, email, password, firstName, lastName and accountType are required.' });
  }

  if (password.length < 8) {
    return res.status(400).json({ error: 'Password must be at least 8 characters.' });
  }

  const acctCurrency = currency === 'EUR' ? 'EUR' : 'USD';

  // Check application exists
  const [app] = await db.select().from(applications)
    .where(eq(applications.applicationId, applicationId))
    .limit(1);

  if (!app) {
    return res.status(404).json({ error: 'Application not found.' });
  }
  if (app.customerId) {
    return res.status(409).json({ error: 'This application has already been provisioned.' });
  }

  // Create BetterAuth-compatible user directly (bypasses disableSignUp)
  let userId: string;
  try {
    userId = await createUserDirect({ email, password, name: `${firstName} ${lastName}` });
  } catch (err) {
    const msg = String(err);
    if (msg.includes('DUPLICATE_EMAIL')) {
      return res.status(409).json({ error: 'An account with that email already exists.' });
    }
    return res.status(500).json({ error: 'Failed to create auth account.', detail: msg });
  }
  const today = new Date().toISOString().slice(0, 10);

  // Create customer profile
  await db.insert(customers).values({
    id: userId,
    firstName,
    lastName,
    email,
    memberSince: today,
  });

  // Create bank accounts based on accountType
  const checkingId = randomUUID();
  const last4Checking = Math.floor(1000 + Math.random() * 9000).toString();
  const checkingLabel = acctCurrency === 'EUR' ? 'Primary Current Account' : 'Primary Checking';

  await db.insert(bankAccounts).values({
    id: checkingId,
    customerId: userId,
    type: 'checking',
    label: checkingLabel,
    accountNumber: `****${last4Checking}`,
    currency: acctCurrency,
    balance: '0.00',
    availableBalance: '0.00',
  });

  if (accountType === 'savings' || accountType === 'both') {
    const savingsId = randomUUID();
    const last4Savings = Math.floor(1000 + Math.random() * 9000).toString();
    const savingsLabel = acctCurrency === 'EUR' ? 'High-Yield Savings (EUR)' : 'High-Yield Savings';
    await db.insert(bankAccounts).values({
      id: savingsId,
      customerId: userId,
      type: 'savings',
      label: savingsLabel,
      accountNumber: `****${last4Savings}`,
      currency: acctCurrency,
      balance: '0.00',
      availableBalance: '0.00',
      interestRate: '4.75',
    });
  }

  // Mark application as approved + linked
  await db.update(applications)
    .set({ status: 'approved', customerId: userId })
    .where(eq(applications.applicationId, applicationId));

  const currencyLabel = acctCurrency === 'EUR' ? 'Euro (€)' : 'US Dollar ($)';
  res.status(201).json({
    ok: true,
    userId,
    message: `Login created for ${firstName} ${lastName} with ${currencyLabel} accounts. They can now sign in with ${email}.`,
  });
}
