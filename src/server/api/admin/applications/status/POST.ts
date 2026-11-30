import type { Request, Response } from 'express';
import { db } from '../../../../db/client.js';
import { applications } from '../../../../db/schema.js';
import { eq } from 'drizzle-orm';
import { requireAdmin } from '../../../../admin-guard.js';

export default async function handler(req: Request, res: Response) {
  const guard = await requireAdmin(req, res);
  if (!guard) return;

  const { applicationId, status } = req.body as { applicationId?: string; status?: string };
  if (!applicationId || !['approved', 'rejected'].includes(status ?? '')) {
    return res.status(400).json({ error: 'applicationId and status (approved|rejected) are required.' });
  }

  await db.update(applications)
    .set({ status: status as 'approved' | 'rejected' })
    .where(eq(applications.applicationId, applicationId));

  res.json({ ok: true });
}
