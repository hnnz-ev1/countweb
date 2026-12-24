import { getClient, sendError } from './_lib/supabase.js';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ error: 'Gunakan GET.' });
  }
  try {
    const supabase = getClient();
    const since = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();

    const totalRes = await supabase.from('visits').select('*', { count: 'exact', head: true });
    if (totalRes.error) throw totalRes.error;

    const recentRes = await supabase
      .from('visits')
      .select('ip')
      .gte('created_at', since);
    if (recentRes.error) throw recentRes.error;

    const rows = recentRes.data || [];
    const uniqueIps = new Set(rows.map((r) => r.ip));

    return res.status(200).json({
      total_visits: totalRes.count ?? 0,
      unique_visitors_24h: uniqueIps.size,
    });
  } catch (err) {
    if (req.headers['x-debug'] === 'countweb-debug') {
      return res.status(err?.statusCode || 500).json({
        error: err?.message || 'unknown',
        code: err?.code,
        details: err?.details,
        hint: err?.hint,
      });
    }
    return sendError(res, err);
  }
}
