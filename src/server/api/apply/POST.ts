import type { Request, Response } from 'express';
import { db } from '../../db/client.js';
import { applications } from '../../db/schema.js';
import { randomUUID } from 'node:crypto';

export default async function handler(req: Request, res: Response) {
  const { firstName, lastName, email: rawEmail, phone, accountType } = req.body as {
    firstName?: string; lastName?: string; email?: string; phone?: string; accountType?: string;
  };
  const email = rawEmail?.trim().toLowerCase();
  if (!firstName?.trim() || !lastName?.trim() || !email || !accountType) {
    return res.status(400).json({ error: 'First name, last name, email and account type are required.' });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return res.status(400).json({ error: 'Enter a valid email address.' });
  const accountTypeMap: Record<string, string> = { checking: 'checking', savings: 'savings', both: 'both', 'personal-checking': 'checking', 'personal-savings': 'savings', 'business-checking': 'checking', 'business-savings': 'savings' };\n  const normalizedAccountType = accountTypeMap[accountType];\n  if (!normalizedAccountType) return res.status(400).json({ error: 'Choose a valid account type.' });
  if (phone && phone.length > 32) return res.status(400).json({ error: 'Phone number is too long.' });

  const applicationId = `BOW-${randomUUID().replace(/-/g, '').slice(0, 16).toUpperCase()}`;
  await db.insert(applications).values({
    applicationId,
    firstName: firstName.trim().slice(0, 255),
    lastName: lastName.trim().slice(0, 255),
    email,
    phone: phone?.trim() || null,
    accountType: normalizedAccountType,
    status: 'pending',
  });

  return res.status(201).json({
    ok: true, applicationId,
    message: 'Your application has been submitted successfully.',
  });
}
