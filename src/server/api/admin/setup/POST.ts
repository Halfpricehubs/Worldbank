/**
 * POST /api/admin/setup
 *
 * One-time endpoint to create the first admin account.
 * Locked after the first admin exists — cannot be used again.
 *
 * Bypasses BetterAuth's disableSignUp by inserting directly into the DB
 * using BetterAuth's own password hasher so sign-in works normally.
 */
import type { Request, Response } from 'express';
import { db } from '../../../db/client.js';
import { user as userTable } from '../../../db/schema.js';
import { eq } from 'drizzle-orm';
import { createUserDirect } from '../../../auth-helpers.js';

export default async function handler(req: Request, res: Response) {
  // Lock after first admin exists
  const existing = await db.select({ id: userTable.id })
    .from(userTable)
    .where(eq(userTable.isAdmin, true))
    .limit(1);

  if (existing.length > 0) {
    return res.status(403).json({
      error: 'Admin account already exists. Use /admin/login to sign in.',
    });
  }

  const { email, password, name } = req.body as {
    email?: string;
    password?: string;
    name?: string;
  };

  if (!email || !password || !name) {
    return res.status(400).json({ error: 'email, password and name are required.' });
  }
  if (password.length < 8) {
    return res.status(400).json({ error: 'Password must be at least 8 characters.' });
  }

  try {
    await createUserDirect({ email, password, name, isAdmin: true });
    res.status(201).json({
      ok: true,
      message: `Admin account created for ${email}. You can now sign in at /admin/login.`,
    });
  } catch (err) {
    const msg = String(err);
    if (msg.includes('DUPLICATE_EMAIL')) {
      return res.status(409).json({ error: 'An account with that email already exists.' });
    }
    return res.status(500).json({ error: 'Failed to create admin account.', detail: msg });
  }
}
