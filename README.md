# countweb

Web penghitung pengunjung per IP + papan pesan publik. Node.js, Vercel, Supabase.

## Deploy

1. Supabase -> SQL Editor -> jalankan `supabase/schema.sql`.
2. Vercel -> import repo ini -> isi Environment Variables:
   - `SUPABASE_URL` = `https://<project-ref>.supabase.co` (tanpa `/rest/v1` dan tanpa slash akhir)
   - `PUBLISHABLE_KEY` = `sb_publishable_...` (Project Settings -> API Keys -> Publishable key)
3. Deploy.

## File

- `api/visit.js`: catat kunjungan (IP dari `x-forwarded-for`), balas statistik 24 jam.
- `api/stats.js`: total kunjungan + pengunjung unik 24 jam.
- `api/notes.js`: `GET` 50 pesan terbaru, `POST` kirim pesan.
- `api/_lib/supabase.js`: koneksi Supabase + helper.
- `public/index.html`: halaman polos (form pesan + daftar pesan).
- `supabase/schema.sql`: tabel `visits`, `notes`, RLS policy.

## Catatan

- IP disimpan mentah di database. Field `ip` tidak dikembalikan oleh API `notes`.
- Pesan publik tanpa moderasi: siapa saja bisa menulis.
- Jangan commit `.env`; `.gitignore` sudah mengecualikan `.env`.
