import type { Request, Response } from 'express';
import { db } from '../../db/client.js';
import { applications } from '../../db/schema.js';

export default async function handler(req: Request, res: Response) {
  const { firstName, lastName, email, phone, accountType } = req.body as {
    firstName?: string;
    lastName?: string;
    email?: string;
    phone?: string;
    accountType?: string;
  };

  if (!firstName || !lastName || !email || !accountType) {
    return res.status(400).json({ error: 'First name, last name, email and account type are required.' });
  }

  const applicationId = `BOW-${Date.now().toString(36).toUpperCase()}`;

  await db.insert(applications).values({
    applicationId,
    firstName,
    lastName,
    email,
    phone: phone ?? null,
    accountType,
    status: 'pending',
  });

  res.status(201).json({
    ok: true,
    applicationId,
    message: 'Your application has been submitted. You will receive a confirmation email within 24 hours.',
  });
}
