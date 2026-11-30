/**
 * External transfers must be submitted through a configured, regulated banking
 * partner. This application currently has no provider adapter or settlement
 * credentials, so it must never debit a customer's ledger and pretend a wire
 * was sent. Keep this endpoint explicit until a provider is integrated.
 */
import type { Request, Response } from 'express';
import { getAuth } from '../../../../lib/auth/auth.js';

export default async function handler(req: Request, res: Response) {
  let userId: string | null = null;
  try {
    const session = await getAuth().api.getSession({ headers: req.headers as Record<string, string> });
    userId = session?.user?.id ?? null;
  } catch {
    // Treat an unavailable auth session as unauthenticated.
  }

  if (!userId) return res.status(401).json({ error: 'Unauthorized' });

  return res.status(503).json({
    ok: false,
    code: 'EXTERNAL_TRANSFER_PROVIDER_NOT_CONFIGURED',
    error: 'External bank transfers are not available yet. No money was deducted. Please contact support.',
  });
}
