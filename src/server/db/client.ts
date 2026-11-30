/** PostgreSQL database connection using Drizzle ORM and node-postgres. */
import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import { getDatabaseUrl } from './config';
import * as schema from './schema';

const connectionString = getDatabaseUrl();
const poolConnection = new Pool({
  connectionString,
  ssl: process.env.PGSSLMODE === 'disable' ? false : { rejectUnauthorized: false },
  max: 10,
  idleTimeoutMillis: 30_000,
  connectionTimeoutMillis: 10_000,
});

export const db = drizzle(poolConnection, { schema });

export async function testConnection(): Promise<boolean> {
  try {
    await poolConnection.query('SELECT 1');
    return true;
  } catch {
    return false;
  }
}

export async function closeConnection(): Promise<void> {
  await poolConnection.end();
}
