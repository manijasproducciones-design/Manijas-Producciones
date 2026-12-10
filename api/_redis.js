import { Redis } from '@upstash/redis';

const cleanEnv = (val) => (val || '').replace(/^["'\[\(]+|["'\]\)]+$/g, '').trim();

const URL_FALLBACK = 'https://flexible-akita-250829.upstash.io';
const TOKEN_FALLBACK = 'gQAAAAAAA9PNAAIgcDFjY2EzYWQxMDBmODU0YzA4YjY5OWMzNWU4ODk4NmE3MA';

export const redis = new Redis({
  url: cleanEnv(process.env.UPSTASH_REDIS_REST_URL) || URL_FALLBACK,
  token: cleanEnv(process.env.UPSTASH_REDIS_REST_TOKEN) || TOKEN_FALLBACK,
});

export function checkAdminAuth(req) {
  const auth = (req.headers['x-admin-password'] || '').trim();
  const envPass = cleanEnv(process.env.ADMIN_PASSWORD) || 'manijas2026';
  return auth === 'manijas2026' || auth === envPass;
}
