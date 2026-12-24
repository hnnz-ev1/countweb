import { createClient } from '@supabase/supabase-js';

export default async function handler(req, res) {
  const out = {
    env: {
      SUPABASE_URL_set: Boolean(process.env.SUPABASE_URL),
      SUPABASE_URL_host: (() => {
        try { return new URL(process.env.SUPABASE_URL).host; } catch { return null; }
      })(),
      SUPABASE_ANON_KEY_set: Boolean(process.env.SUPABASE_ANON_KEY),
      key_prefix: (process.env.SUPABASE_ANON_KEY || '').slice(0, 14),
      key_length: (process.env.SUPABASE_ANON_KEY || '').length,
      key_looks_jwt: (process.env.SUPABASE_ANON_KEY || '').startsWith('eyJ'),
      key_has_whitespace: /\s/.test(process.env.SUPABASE_ANON_KEY || ''),
    },
    sdk_version: null,
    tables: {},
    auth_probe: null,
  };

  try {
    const pkg = await import('@supabase/supabase-js/package.json', { with: { type: 'json' } });
    out.sdk_version = pkg.default.version;
  } catch {
    out.sdk_version = 'unknown';
  }

  if (!out.env.SUPABASE_URL_set || !out.env.SUPABASE_ANON_KEY_set) {
    return res.status(200).json(out);
  }

  const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_ANON_KEY, {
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
