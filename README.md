# Sistem Gudang Toko Furniture v3 (Next.js + Supabase + Netlify + PWA)

## Pembaruan di v3
- **Alert & Notifikasi Saat Barcode Terdeteksi:** Saat barcode terbaca dari kamera atau foto, langsung muncul **banner alert** ("Barcode Terdeteksi: ...") dengan bingkai hijau menyala, suara bip halus, dan getaran ringan (bila perangkat mendukung) agar tidak terlewat.
- **Layout Baru:** Navigasi atas berbentuk tab besar berjarak lega (`Beranda`, `Scan Jual`, `Barang`, `Laporan`), alur langkah yang terpisah tegas, dan tampilan lebih bersih.
- **Scan Barcode di Scan Jual & Tambah Barang:** Tetap mendukung `BarcodeDetector` + `@zxing/browser` + foto barcode + ketik manual.
