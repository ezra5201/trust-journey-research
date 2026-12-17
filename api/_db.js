import { neon } from '@neondatabase/serverless';

// Accept the variable under any of the names Vercel or the Neon integration may use.
const NAMES = ['DATABASE_URL', 'POSTGRES_URL', 'DATABASE_URL_UNPOOLED', 'POSTGRES_URL_NON_POOLING', 'NEON_DATABASE_URL'];

export function dbUrl() {
  for (const n of NAMES) if (process.env[n]) return process.env[n];
  return null;
}
export function db() { return neon(dbUrl()); }
export const MISSING = 'Database not configured: add DATABASE_URL to the Vercel project (Settings > Environment Variables), then redeploy.';
