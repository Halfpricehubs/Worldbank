/**
 * POST /api/dashboard/change-password
 * Customer: change their own password.
 */
import type { Request, Response } from 'express';
import { db } from '../../../db/client.js';
import { account } from '../../../db/schema.js';
import { eq, and } from 'drizzle-orm';
import { getAuth } from '../../../../lib/auth/auth.js';
import { hashPasswordForAuth } from '../../../auth-helpers.js';

export default async function handler(req: Request, res: Response) {
  let userId: string | null = null;
  try {
    const session = await getAuth().api.getSession({ headers: req.headers as Record<string, string> });
    userId = session?.user?.id ?? null;
  } catch { /* auth not ready */ }

  if (!userId) return res.status(401).json({ error: 'Unauthorized' });

  const { currentPassword, newPassword } = req.body as {
    currentPassword?: string;
    newPassword?: string;
  };

  if (!currentPassword || !newPassword) {
    return res.status(400).json({ error: 'currentPassword and newPassword are required.' });
  }
  if (newPassword.length < 8) {
    return res.status(400).json({ error: 'New password must be at least 8 characters.' });
  }

  // Fetch current hashed password from BetterAuth account table
  const [acct] = await db.select()
    .from(account)
    .where(and(eq(account.userId, userId), eq(account.providerId, 'credential')))
    .limit(1);

  if (!acct?.password) {
    return res.status(400).json({ error: 'No password-based account found.' });
  }

  // Verify current password using BetterAuth context
  const ctx = await getAuth().$context;
  const valid = await ctx.password.verify({ hash: acct.password, password: currentPassword });
  if (!valid) {
    return res.status(400).json({ error: 'Current password is incorrect.' });
  }

  // Hash and save new password
  const newHash = await hashPasswordForAuth(newPassword);
  await db.update(account)
    .set({ password: newHash })
    .where(and(eq(account.userId, userId), eq(account.providerId, 'credential')));

  res.json({ ok: true });
}
