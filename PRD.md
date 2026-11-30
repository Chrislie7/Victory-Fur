# PRD.md — Sistem Gudang Toko Furniture (v2)

1. **Scanner Barcode Handal:** Mendukung pembacaan barcode lewat kamera langsung (`BarcodeDetector` + `@zxing/browser` fallback) serta unggah/jepret foto barcode bila diperlukan, lengkap dengan ketik manual dan pilihan cepat.
2. **Tambah Barang dengan Scan Barcode:** Form tambah barang memiliki tombol/panel **Scan Barcode** yang mengisi kolom **Kode / Barcode Barang** secara otomatis.
3. **Tata Letak Lebih Lega:** Mengganti lebar sempit `max-w-md` menjadi layout responsif yang lebih lapang (`max-w-2xl` di layar tablet/desktop/HP besar) dengan padding dan tombol besar.
4. **Operasi Gudang Lengkap:** Scan barang terjual (default), CRUD barang, barang masuk dengan opsi simpan foto resi ke Supabase Storage, notifikasi stok menipis, laporan mingguan & bulanan + CSV, serta PWA.
