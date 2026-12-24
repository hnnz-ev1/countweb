import { createClient } from '@supabase/supabase-js';

export default async function handler(req, res) {
  const key = process.env.PUBLISHABLE_KEY || process.env.SUPABASE_ANON_KEY || '';
  const url = process.env.SUPABASE_URL || '';
  const out = {
    env: {
      SUPABASE_URL_set: Boolean(url),
      SUPABASE_URL_raw_tail: url.slice(-20),
      SUPABASE_URL_ends_with_slash: url.endsWith('/'),
      PUBLISHABLE_KEY_set: Boolean(process.env.PUBLISHABLE_KEY),
      key_used_from: process.env.PUBLISHABLE_KEY ? 'PUBLISHABLE_KEY' : (process.env.SUPABASE_ANON_KEY ? 'SUPABASE_ANON_KEY' : null),
      key_prefix: key.slice(0, 18),
      key_looks_publishable: key.startsWith('sb_publishable_'),
    },
    probes: {},
    rest: {},
  };

  if (!url || !key) return res.status(200).json(out);

  const supabase = createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const run = async (name, build) => {
    try {
      const q = build(supabase);
      const builtUrl = q.url ? q.url.toString() : null;
      const { data, error } = await q;
      out.probes[name] = {
        url: builtUrl,
        ok: !error,
        code: error?.code ?? null,
        message: error?.message ?? null,
        rows: Array.isArray(data) ? data.length : (data ? 1 : 0),
      };
    } catch (e) {
      out.probes[name] = { thrown: String(e) };
    }
  };

  await run('visits_all', (s) => s.from('visits').select('*').limit(1));
  await run('visits_id', (s) => s.from('visits').select('id').limit(1));
  await run('visits_ip_created_at', (s) => s.from('visits').select('ip, created_at').limit(1));
  await run('visits_gte', (s) => s.from('visits').select('ip').gte('created_at', new Date(Date.now() - 864e5).toISOString()).limit(1));
  await run('notes_all', (s) => s.from('notes').select('*').limit(1));
  await run('notes_by_id', (s) => s.from('notes').select('id, name, message, ip, created_at').limit(1));

  return res.status(200).json(out);
}
