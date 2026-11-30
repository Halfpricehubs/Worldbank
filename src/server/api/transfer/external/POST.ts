/**
 * External wire/ACH settlement is not connected to a licensed banking/payment
 * provider in this deployment. Never debit a customer's ledger for a transfer
 * that cannot actually be submitted to and confirmed by a provider.
 */
import type { Request, Response } from 'express';
import { getAuth } from '../../../../lib/auth/auth.js';

export default async function handler(req: Request, res: Response) {
  try {
    const session = await getAuth().api.getSession({ headers: req.headers as Record<string, string> });
    if (!session?.user?.id) return res.status(401).json({ error: 'Unauthorized' });
  } catch {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  return res.status(503).json({
    ok: false,
    code: 'EXTERNAL_TRANSFER_PROVIDER_NOT_CONFIGURED',
    error: 'External bank transfers are not available yet. No money has been deducted. A verified banking/payment provider must be connected before this service can send wire or ACH payments.',
  });
}
