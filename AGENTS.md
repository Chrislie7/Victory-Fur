# AGENTS.md — Panduan Pengembangan Sistem Gudang Toko Furniture

## Ringkasan Proyek
Aplikasi web berbasis **mobile-first** dan **PWA** untuk pengelolaan stok gudang toko furniture, menggunakan **Next.js**, **Supabase (PostgreSQL + Storage)**, dan siap di-deploy ke **Netlify**. Pengguna utama adalah **lansia**, sehingga kesederhanaan, keterbacaan, dan pencegahan salah tekan adalah prioritas utama.

## Prinsip Desain Ramah Lansia (Wajib Diikuti)
- **Tata letak mobile-first:** Satu kolom utama, ruang kosong yang lega, navigasi bawah maksimal 4 menu besar dengan ikon + label teks jelas.
- **Ukuran & kontras:**
  - Ukuran font tubuh minimal `16px–18px` (angka stok/nominal lebih besar dan tegas).
  - Tinggi tombol minimal `48px–60px` dengan jarak antar-tombol yang aman agar tidak mudah salah pencet.
  - Kontras warna tinggi dan bahasa Indonesia yang lugas, sopan, serta jelas.
- **Konfirmasi & keamanan:**
  - Minta konfirmasi sebelum menghapus data barang.
  - Setiap perubahan stok wajib tercatat di `stock_movements` agar laporan mingguan dan bulanan akurat.
  - Foto resi barang masuk bersifat **opsional** (`receipt_photo_url` boleh `null`) dan disimpan ke Supabase Storage bucket `receipts`.
