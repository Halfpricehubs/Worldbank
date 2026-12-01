/**
 * PATCH /api/admin/accounts/:accountId/restriction
 * Admin: toggle transfer restriction on a bank account.
 */
import type { Request, Response } from 'express';
import { db } from '../../../../db/client.js';
import { bankAccounts } from '../../../../db/schema.js';
import { eq } from 'drizzle-orm';
import { requireAdmin } from '../../../../admin-guard.js';

export default async function handler(req: Request, res: Response) {
  const guard = await requireAdmin(req, res);
  if (!guard) return;

  const { accountId } = req.params as { accountId: string };
  const { restricted, restrictionMessage } = req.body as { restricted?: boolean; restrictionMessage?: string };

  if (typeof restricted !== 'boolean') {
    return res.status(400).json({ error: 'restricted (boolean) is required.' });
  }
  if (restrictionMessage !== undefined &&
      (typeof restrictionMessage !== 'string' || restrictionMessage.length > 512)) {
    return res.status(400).json({ error: 'Restriction message must be 512 characters or fewer.' });
  }

  const [account] = await db.update(bankAccounts)
    .set({
      transferRestricted: restricted,
      restrictionMessage: restricted ? (restrictionMessage?.trim() || null) : null,
    })
    .where(eq(bankAccounts.id, accountId))
    .returning({ id: bankAccounts.id, transferRestricted: bankAccounts.transferRestricted });

  if (!account) return res.status(404).json({ error: 'Account not found.' });
  return res.json({ ok: true, restricted: account.transferRestricted ?? false });
}
