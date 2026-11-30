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
  verbose: true,
  strict: true,
});
