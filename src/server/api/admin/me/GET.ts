import type { Request, Response } from 'express';
import { requireAdmin } from '../../../admin-guard.js';

export default async function handler(req: Request, res: Response) {
  const admin = await requireAdmin(req, res);
  if (!admin) return;
  res.json({ ok: true, id: admin.id, email: admin.email });
}
