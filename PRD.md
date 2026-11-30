# PRD.md — Sistem Gudang Toko Furniture (Mobile Web & PWA)

## 1. Tujuan Produk
Membuat aplikasi web mobile-first yang dapat dipasang di layar utama HP (PWA) dan diakses publik via HTTPS (Netlify + Supabase) untuk membantu pemilik/penjaga toko furniture lansia mencatat barang terjual (via scanner), barang masuk (dengan opsi simpan foto resi), notifikasi stok menipis, serta laporan mingguan dan bulanan.

## 2. Fitur Utama
1. **Scanner Barang Terjual (Default):** Scan barcode/label atau ketik/pilih kode barang, atur jumlah terjual, dan kurangi stok otomatis.
2. **CRUD Barang Gudang & Barang Masuk:** Tambah, cari, ubah, dan hapus barang furniture; saat barang masuk, pengguna dapat memilih apakah ingin menyimpan foto resi atau melewatkannya.
3. **Notifikasi:** Pengingat otomatis saat stok menyentuh/di bawah batas minimum, serta daftar notifikasi dengan tombol tandai sudah dibaca.
4. **Laporan Mingguan & Bulanan:** Ringkasan barang masuk, barang terjual, jumlah foto resi tersimpan, riwayat transaksi, dan unduh CSV.
5. **PWA:** Dapat dipasang di layar utama HP Android/iOS melalui `manifest.json` dan `sw.js`.
