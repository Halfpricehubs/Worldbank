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

  const [application] = await db.select().from(applications)
    .where(eq(applications.applicationId, applicationId)).limit(1);
  if (!application) return res.status(404).json({ error: 'Application not found.' });
  if (application.customerId) return res.status(409).json({ error: 'A provisioned application cannot be changed.' });
  if (application.status !== 'pending') return res.status(409).json({ error: 'Only pending applications can be reviewed.' });

  await db.update(applications)
    .set({ status: status as 'approved' | 'rejected' })
    .where(eq(applications.applicationId, applicationId));

  return res.json({ ok: true, applicationId, status });
}
