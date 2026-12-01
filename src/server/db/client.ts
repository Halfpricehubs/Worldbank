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

// Safe, additive, idempotent schema initialization. Deferred until the first
// transfer request API call so the production build never needs top-level await.
let transferRequestsReady: Promise<void> | null = null;
export function ensureTransferRequestsTable(): Promise<void> {
  if (!transferRequestsReady) {
    transferRequestsReady = poolConnection.query(`
      CREATE TABLE IF NOT EXISTS transfer_requests (
        id varchar(36) PRIMARY KEY,
        customer_id varchar(36) NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
        from_account_id varchar(36) NOT NULL REFERENCES bank_accounts(id) ON DELETE CASCADE,
        to_account_id varchar(36) REFERENCES bank_accounts(id) ON DELETE SET NULL,
        type varchar(16) NOT NULL,
        recipient_name varchar(255),
        bank_name varchar(255),
        account_number varchar(64),
        routing_or_iban varchar(64),
        amount numeric(15,2) NOT NULL,
        currency varchar(8) NOT NULL,
        memo varchar(512),
        status varchar(16) NOT NULL DEFAULT 'pending',
        admin_message text,
        reviewed_by varchar(36),
        created_at timestamp DEFAULT now(),
        reviewed_at timestamp
      );
      CREATE INDEX IF NOT EXISTS transfer_requests_status_created_idx
      ON transfer_requests(status, created_at DESC);
    `).then(() => undefined).catch((error) => {
      transferRequestsReady = null;
      throw error;
    });
  }
  return transferRequestsReady;
}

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
