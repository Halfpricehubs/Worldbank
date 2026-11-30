/** PostgreSQL connection configuration for Railway and local development. */
import { env } from 'node:process';

export function getDatabaseUrl(): string {
  const url = env.DATABASE_URL;
  if (url) {
    if (!url.startsWith('postgres://') && !url.startsWith('postgresql://')) {
      throw new Error('DATABASE_URL must use the postgres:// or postgresql:// protocol');
    }
    return url;
  }

  const host = env.PGHOST;
  const user = env.PGUSER;
  const password = env.PGPASSWORD;
  const database = env.PGDATABASE;
  if (host && user && password && database) {
    const port = env.PGPORT || '5432';
    return `postgresql://${encodeURIComponent(user)}:${encodeURIComponent(password)}@${host}:${port}/${database}`;
  }

  throw new Error('PostgreSQL is not configured. Set DATABASE_URL (recommended) or PGHOST, PGUSER, PGPASSWORD and PGDATABASE.');
}
