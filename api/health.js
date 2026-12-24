import { createClient } from '@supabase/supabase-js';

export default async function handler(req, res) {
  const key = process.env.PUBLISHABLE_KEY || process.env.SUPABASE_ANON_KEY || '';
  const url = process.env.SUPABASE_URL || '';
  const out = {
    env: {
      SUPABASE_URL_set: Boolean(url),
      SUPABASE_URL_ends_with_slash: url.endsWith('/'),
      SUPABASE_URL_has_rest_suffix: url.includes('/rest/v1'),
      PUBLISHABLE_KEY_set: Boolean(process.env.PUBLISHABLE_KEY),
      key_used_from: process.env.PUBLISHABLE_KEY ? 'PUBLISHABLE_KEY' : (process.env.SUPABASE_ANON_KEY ? 'SUPABASE_ANON_KEY' : null),
      key_looks_publishable: key.startsWith('sb_publishable_'),
      key_looks_jwt: key.startsWith('eyJ'),
    },
    tables: {},
  };

  try {
    const pkg = await import('@supabase/supabase-js/package.json', { with: { type: 'json' } });
    out.sdk_version = pkg.default.version;
  } catch {
    out.sdk_version = 'unknown';
  }

  if (!url || !key) return res.status(200).json(out);

  const supabase = createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  for (const table of ['visits', 'notes']) {
    const { error } = await supabase.from(table).select('*', { count: 'exact', head: true });
    out.tables[table] = error
      ? { ok: false, code: error.code, message: error.message }
      : { ok: true };
  }

  return res.status(200).json(out);
}
