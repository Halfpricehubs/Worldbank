import { defineConfig } from 'drizzle-kit';

const url = process.env.DATABASE_URL;
if (!url) {
  throw new Error('DATABASE_URL is required to run Drizzle migrations');
}
if (!url.startsWith('postgres://') && !url.startsWith('postgresql://')) {
  throw new Error('DATABASE_URL must be a PostgreSQL connection string');
}

export default defineConfig({
  schema: './src/server/db/schema.ts',
  out: './drizzle',
  dialect: 'postgresql',
  dbCredentials: { url },
  // This application owns tables in public. Excluding other schemas avoids
  // Drizzle's interactive duplicate-table/schema selection during Railway deploys.
  schemaFilter: ['public'],
  verbose: true,
  // Do not force interactive confirmations in Railway's non-TTY pre-deploy shell.
  strict: false,
});
