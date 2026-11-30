/**
 * Server-side auth helpers.
 *
 * Provides direct user creation that bypasses BetterAuth's disableSignUp flag.
 * Used by admin setup and provision endpoints.
 */
import { randomUUID } from 'node:crypto';
import { db } from './db/client.js';
import { user as userTable, account as accountTable } from './db/schema.js';
import { eq } from 'drizzle-orm';
import { getAuth } from '../lib/auth/auth.js';

/**
 * Hash a plain-text password using BetterAuth's internal scrypt hasher
 * so the stored hash is compatible with BetterAuth's sign-in flow.
 */
export async function hashPasswordForAuth(password: string): Promise<string> {
  const auth = getAuth();
  const ctx = await auth.$context;
  return ctx.password.hash(password);
}

/**
 * Create a BetterAuth-compatible user + credential account directly in the DB.
 * Works even when disableSignUp is true.
 *
 * Returns the new user id, or throws on duplicate email.
 */
export async function createUserDirect(opts: {
  email: string;
  password: string;
  name: string;
  isAdmin?: boolean;
}): Promise<string> {
  const { email, password, name, isAdmin = false } = opts;

  // Check for existing user
  const existing = await db.select({ id: userTable.id })
    .from(userTable)
    .where(eq(userTable.email, email))
    .limit(1);

  if (existing.length > 0) {
    throw new Error('DUPLICATE_EMAIL');
  }

  const userId = randomUUID();
  const accountId = randomUUID();
  const hashedPassword = await hashPasswordForAuth(password);

  await db.insert(userTable).values({
    id: userId,
    name,
    email,
    emailVerified: true,
    isAdmin,
  });

  await db.insert(accountTable).values({
    id: accountId,
    accountId: userId,
    providerId: 'credential',
    userId,
    password: hashedPassword,
  });

  return userId;
}
