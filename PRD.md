# PRD.md — Sistem Gudang Toko Furniture (v3)

1. **Alert / Notifikasi Saat Barcode Terdeteksi:** Muncul banner alert hijau terang bertuliskan kode yang baru terbaca + efek suara/getar halus saat kamera atau foto berhasil mendeteksi barcode.
2. **Layout Baru Lebih Rapi & Nyaman:** Menggunakan header bersih dengan tab navigasi atas yang mudah dibaca, alur langkah 1-2-3 yang terpisah jelas, dan ruang kosong yang tenang (bukan kotak bertumpuk).
3. **Scan Barang Terjual & Scan Saat Tambah Barang:** Kedua alur mendukung deteksi kamera langsung (`BarcodeDetector` + `@zxing/browser`), scan dari foto/kamera, pilihan cepat barang, dan ketik manual.
4. **CRUD Barang + Opsi Foto Resi + Notifikasi + Laporan Mingguan/Bulanan + PWA:** Semua fitur tetap tersedia di Supabase & siap di-deploy ke Netlify.
