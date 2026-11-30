/**
 * Shared admin authorization guard.
 * Returns the session user if they are an admin, otherwise sends 401/403 and returns null.
 */
import type { Request, Response } from 'express';
import { getAuth } from '../lib/auth/auth.js';
import { db } from './db/client.js';
import { user as userTable } from './db/schema.js';
import { eq } from 'drizzle-orm';

export async function requireAdmin(req: Request, res: Response): Promise<{ id: string; email: string } | null> {
  let userId: string | null = null;
  try {
    const session = await getAuth().api.getSession({ headers: req.headers as Record<string, string> });
    userId = session?.user?.id ?? null;
  } catch {
    // auth not ready
  }

  if (!userId) {
    res.status(401).json({ error: 'Unauthorized' });
    return null;
  }

  const [u] = await db.select().from(userTable).where(eq(userTable.id, userId)).limit(1);
  if (!u?.isAdmin) {
    res.status(403).json({ error: 'Forbidden — admin access required.' });
    return null;
  }

  return { id: u.id, email: u.email };
}
