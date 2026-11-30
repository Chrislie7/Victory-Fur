# Sistem Gudang Toko Furniture v2 (Next.js + Supabase + Netlify + PWA)

## Pembaruan di v2
- **Perbaikan Scanner Barcode:** Menambahkan fallback `@zxing/browser` (mendukung barcode 1D seperti Code 128, EAN-13, UPC-A, Code 39 serta QR code) ketika `BarcodeDetector` bawaan browser tidak tersedia (misalnya di iPhone/Safari atau beberapa browser mobile), ditambah fitur **Scan dari Foto/Galeri** serta **Tombol Mulai/Hentikan Kamera** agar lebih stabil.
- **Scan Barcode Saat Tambah Barang:** Di halaman **Barang**, saat menekan **+ Tambah Barang Baru**, tersedia tombol **📷 Scan Barcode Kode Barang** untuk mengisi kode secara otomatis.
- **UI Lebih Lega:** Lebar konten diperluas (`max-w-2xl`) dengan ruang napas, font besar, dan tombol sentuh yang nyaman untuk lansia.

## Cara Menjalankan & Deploy
1. Jalankan `supabase/schema.sql` di Supabase SQL Editor dan buat bucket Storage `receipts` (Public).
2. Salin `.env.example` ke `.env.local`, isi kredensial Supabase, lalu jalankan `npm install` dan `npm run dev`.
3. Untuk Netlify: isi Environment Variables Supabase di pengaturan situs Netlify lalu deploy.
