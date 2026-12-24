# CountWeb 🌐

Web penghitung pengunjung per IP + Papan Pesan Publik. Dibangun dengan Node.js, Vercel, dan Supabase.

## 🚀 Cara Deploy

### 1. Setup Database (Supabase)
1. Buka project Supabase kamu.
2. Masuk ke menu **SQL Editor**.
3. Copy isi file `supabase/schema.sql` dan jalankan (Run).
   - Ini akan membuat tabel `visits` dan `notes` serta mengaktifkan akses publik.

### 2. Ambil Kredensial
Masuk ke **Project Settings > API** di Supabase, lalu catat:
- **Project URL**
- **anon / public key**

### 3. Deploy ke Vercel
1. Install Vercel CLI (opsional, bisa juga via dashboard):
   ```bash
   npm i -g vercel
   ```
2. Login dan deploy dari folder project ini:
   ```bash
   vercel login
   vercel
   ```
3. Saat ditanya, masukkan kredensial Supabase sebagai **Environment Variables**:
   - `SUPABASE_URL`: (tempel Project URL)
   - `SUPABASE_ANON_KEY`: (tempel anon key)

### 4. Selesai!
Setelah deploy selesai, buka URL yang diberikan Vercel. Web siap digunakan.

## 📂 Struktur File
- `api/visit.js`: Endpoint untuk mencatat kunjungan.
- `api/stats.js`: Endpoint untuk mengambil statistik total/unik.
- `api/notes.js`: Endpoint CRUD untuk papan pesan.
- `public/index.html`: Halaman depan.
- `supabase/schema.sql`: Script database.

## ⚠️ Keamanan & Privasi
- **IP Address**: Disimpan mentah di database. Karena repo ini public, pastikan kamu tidak commit file `.env`.
- **Pesan Publik**: Siapa saja bisa menulis. Jika ada spam, kamu perlu menambahkan filter atau moderasi manual di dashboard Supabase.
- **Token**: Jangan pernah push token Supabase ke GitHub. Gunakan Environment Variables di Vercel.

## 🛠️ Development Lokal
```bash
npm install
# Buat file .env lokal berisi SUPABASE_URL dan SUPABASE_ANON_KEY
npm run dev
```
