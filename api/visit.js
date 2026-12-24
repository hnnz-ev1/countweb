import { getClient, getIp, sendError } from './_lib/supabase.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Gunakan POST.' });
  }
  try {
    const supabase = getClient();
    const ip = getIp(req);
    const userAgent = String(req.headers['user-agent'] || '').slice(0, 500);
    const path = String(req.headers['x-forwarded-uri'] || req.headers.referer || '/').slice(0, 300);

    const { error: insertError } = await supabase
      .from('visits')
      .insert({ ip, user_agent: userAgent, path });
    if (insertError) throw insertError;

    const since = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
    const { data, error } = await supabase
      .from('visits')
      .select('ip, created_at')
      .gte('created_at', since);
    if (error) throw error;

    const rows = data || [];
    const uniqueIps = new Set(rows.map((r) => r.ip));

    return res.status(200).json({
      ip,
      total_visits: rows.length,
      unique_visitors_24h: uniqueIps.size,
      your_ip_visits_24h: rows.filter((r) => r.ip === ip).length,
    });
  } catch (err) {
    return sendError(res, err);
  }
}
