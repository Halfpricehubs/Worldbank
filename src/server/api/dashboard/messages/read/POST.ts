import type { Request, Response } from 'express';
import { db } from '../../../../db/client.js';
import { adminMessages } from '../../../../db/schema.js';
import { eq, and } from 'drizzle-orm';
import { getAuth } from '../../../../../lib/auth/auth.js';

export default async function handler(req: Request, res: Response) {
  let userId: string | null = null;
  try {
    const session = await getAuth().api.getSession({ headers: req.headers as Record<string, string> });
    userId = session?.user?.id ?? null;
  } catch {
    // Session lookup failure is treated as unauthenticated.
  }
  if (!userId) return res.status(401).json({ error: 'Unauthorized' });

  const { id } = req.body as { id?: number };
  if (!Number.isSafeInteger(id) || !id || id < 1) return res.status(400).json({ error: 'A valid message ID is required.' });

  const result = await db.update(adminMessages).set({ read: true })
    .where(and(eq(adminMessages.id, id), eq(adminMessages.customerId, userId)));
  return res.json({ ok: true });
}
