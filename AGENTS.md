# AGENTS.md — Panduan Pengembangan Sistem Gudang Toko Furniture (v3)

## Ringkasan Proyek
Aplikasi web **mobile-first** dan **PWA** untuk pengelolaan stok gudang toko furniture (Next.js + Supabase + Netlify), dirancang nyaman dibaca dan disentuh oleh **lansia** dengan tata letak bersih, terang, terstruktur per kartu, dan umpan balik deteksi barcode yang jelas (banner notifikasi, getar/suara halus opsional, dan bingkai aktif).

## Aturan Deteksi Barcode & Umpan Balik
- Setiap kali barcode terdeteksi dari kamera atau foto, tampilkan **banner alert/notifikasi deteksi** yang mencolok di layar agar pengguna langsung sadar kode sudah terbaca (serta bunyi bip halus via Web Audio API dan getaran singkat `navigator.vibrate` bila didukung perangkat).
- Sediakan tombol **Scan Ulang / Ganti Kode** yang jelas apabila hasil scan ingin diulang.
- Layout menggunakan navigasi atas tab yang jelas + bilah aksi bawah yang rapi tanpa menumpuk banyak kartu kecil berantakan.
