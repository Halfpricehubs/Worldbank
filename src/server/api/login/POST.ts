/**
 * POST /api/login — thin wrapper kept for backward compat with the sign-in page.
 * The real auth is handled by BetterAuth at /api/auth/sign-in/email.
 * This endpoint is no longer used by the frontend; kept so old bookmarks don't 404.
 */
import type { Request, Response } from 'express';

export default function handler(_req: Request, res: Response): void {
  res.status(410).json({ error: 'Use POST /api/auth/sign-in/email instead.' });
}
