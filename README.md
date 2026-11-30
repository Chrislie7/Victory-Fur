# Sistem Gudang Toko Furniture (Next.js + Supabase + Netlify + PWA)

## 1. Setup Supabase
1. Buat proyek baru di [Supabase](https://supabase.com).
2. Buka **SQL Editor** dan jalankan isi berkas `supabase/schema.sql`.
3. Buka **Storage** -> buat bucket baru bernama **`receipts`** dan aktifkan **Public bucket**.

## 2. Jalankan Lokal
1. Salin `.env.example` menjadi `.env.local` lalu isi nilai URL dan API key Supabase.
2. Jalankan:
   ```bash
   npm install
   npm run dev
   ```

## 3. Deploy ke Netlify
1. Push folder proyek ini ke repository Git (GitHub / GitLab / Bitbucket).
2. Di Netlify, pilih **Add new site -> Import an existing project**.
3. Isi Environment Variables (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`).
4. Klik **Deploy site**, lalu buka URL HTTPS Netlify di browser HP dan pilih **Tambahkan ke layar utama**.
