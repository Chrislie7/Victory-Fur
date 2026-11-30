# AGENTS.md — Panduan Pengembangan Sistem Gudang Toko Furniture (v2)

## Ringkasan Proyek
Aplikasi web **mobile-first** dan **PWA** untuk pengelolaan stok gudang toko furniture (Next.js + Supabase + Netlify), dirancang nyaman dibaca dan disentuh oleh **lansia** dengan lebar layar yang lebih lega (`max-w-2xl` / responsif) tanpa terasa sempit.

## Aturan Scanner & Tambah Barang
- Scanner wajib mendukung kamera langsung (native `BarcodeDetector` bila tersedia + fallback `@zxing/browser` untuk iOS Safari/Chrome yang belum punya `BarcodeDetector` bawaan) SERTA **scan foto/gambar barcode dari kamera/galeri** bila kamera langsung terhambat.
- Saat **Tambah Barang Baru**, pengguna dapat langsung **scan barcode** agar kode/barcode otomatis terisi.
- Ukuran UI ramah lansia: kontainer lebih lega (`max-w-2xl`), teks besar (`17px–24px`), tombol tinggi (`52px–64px`), dan jarak antar kontrol yang jelas.
