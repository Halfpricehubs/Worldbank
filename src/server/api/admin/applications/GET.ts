import type { Request, Response } from 'express';
import { db } from '../../../db/client.js';
import { applications } from '../../../db/schema.js';
import { desc } from 'drizzle-orm';
import { requireAdmin } from '../../../admin-guard.js';

export default async function handler(req: Request, res: Response) {
  const guard = await requireAdmin(req, res);
  if (!guard) return;

  const rows = await db.select().from(applications).orderBy(desc(applications.createdAt));
  res.json({ ok: true, applications: rows });
}
