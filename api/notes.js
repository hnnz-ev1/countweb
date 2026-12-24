import { getClient, getIp, sendError } from './_lib/supabase.js';

const MAX_NAME = 40;
const MAX_MESSAGE = 500;

export default async function handler(req, res) {
  try {
    const supabase = getClient();

    if (req.method === 'GET') {
      const { data, error } = await supabase
        .from('notes')
        .select('id, name, message, ip, created_at')
        .order('created_at', { ascending: false })
        .limit(50);
      if (error) throw error;
      return res.status(200).json({ notes: data || [] });
    }

    if (req.method === 'POST') {
      const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body || {};
      const name = String(body.name ?? '').trim().slice(0, MAX_NAME) || 'Anonim';
      const message = String(body.message ?? '').trim();

      if (!message) {
        return res.status(400).json({ error: 'Pesan tidak boleh kosong.' });
      }
      if (message.length > MAX_MESSAGE) {
        return res.status(400).json({ error: `Pesan maksimal ${MAX_MESSAGE} karakter.` });
      }

      const ip = getIp(req);
      const { data, error } = await supabase
        .from('notes')
        .insert({ name, message, ip })
        .select('id, name, message, ip, created_at')
        .single();
      if (error) throw error;

      return res.status(201).json({ note: data });
    }

    res.setHeader('Allow', 'GET, POST');
    return res.status(405).json({ error: 'Gunakan GET atau POST.' });
  } catch (err) {
    return sendError(res, err);
  }
}
