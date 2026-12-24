import { createClient } from '@supabase/supabase-js';

export default async function handler(req, res) {
  const key = process.env.PUBLISHABLE_KEY || process.env.SUPABASE_ANON_KEY || '';
  const out = {
    env: {
      SUPABASE_URL_set: Boolean(process.env.SUPABASE_URL),
      SUPABASE_URL_host: (() => {
        try { return new URL(process.env.SUPABASE_URL).host; } catch { return null; }
      })(),
      PUBLISHABLE_KEY_set: Boolean(process.env.PUBLISHABLE_KEY),
      SUPABASE_ANON_KEY_set: Boolean(process.env.SUPABASE_ANON_KEY),
      key_used_from: process.env.PUBLISHABLE_KEY ? 'PUBLISHABLE_KEY' : (process.env.SUPABASE_ANON_KEY ? 'SUPABASE_ANON_KEY' : null),
      key_prefix: key.slice(0, 18),
      key_length: key.length,
      key_looks_publishable: key.startsWith('sb_publishable_'),
      key_looks_jwt: key.startsWith('eyJ'),
      key_has_whitespace: /\s/.test(key),
    },
    sdk_version: null,
    tables: {},
  };

  try {
    const pkg = await import('@supabase/supabase-js/package.json', { with: { type: 'json' } });
    out.sdk_version = pkg.default.version;
  } catch {
    out.sdk_version = 'unknown';
  }

  if (!out.env.SUPABASE_URL_set || !key) {
    return res.status(200).json(out);
  }

  const supabase = createClient(process.env.SUPABASE_URL, key, {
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
