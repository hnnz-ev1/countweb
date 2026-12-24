import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_ANON_KEY = process.env.SUPABASE_ANON_KEY;

export function getClient() {
  if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
    const err = new Error(
      'SUPABASE_URL dan SUPABASE_ANON_KEY belum diset. Isi dulu di Environment Variables Vercel.'
    );
    err.statusCode = 500;
    err.public = true;
    throw err;
  }
  return createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

export function getIp(req) {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.length > 0) {
    return forwarded.split(',')[0].trim();
  }
  if (Array.isArray(forwarded) && forwarded.length > 0) {
    return String(forwarded[0]).split(',')[0].trim();
  }
  return req.socket?.remoteAddress || 'unknown';
}

export function sendError(res, err) {
  const status = err?.statusCode || 500;
  const message = err?.public ? err.message : 'Terjadi kesalahan di server.';
  if (!err?.public) console.error(err);
  return res.status(status).json({ error: message });
}
