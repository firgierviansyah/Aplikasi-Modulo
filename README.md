# ModuloLens v5 — Forensik Barcode & Kartu (PKM-KC, KC-2)

## Menjalankan di VS Code
1. Ekstrak zip, buka folder `modulolens-v3` di VS Code.
2. Pasang ekstensi **Live Server**, klik kanan `index.html`, pilih *Open with Live Server*.
3. Kamera butuh `localhost` atau HTTPS. Di HP, buka alamat jaringan Live Server atau deploy ke Netlify/Vercel/GitHub Pages.

## Alur aplikasi
Animasi selamat datang dan panduan (ada tombol Lewati; panduan bisa dilihat lagi dari halaman Login), lalu Login/Daftar/Tamu, lalu menu utama. Setiap menu membuka layar fokus dengan tombol **Kembali** (atau tombol Esc). Pencarian menu: ketik di kolom cari, tekan `/` untuk fokus, Enter membuka hasil pertama.

Menu: **Periksa Kode** (ketik, kamera, atau unggah gambar dalam satu layar, dengan tombol "Periksa Kode Lain"), Hitung Digit Pemeriksa, Tantangan (sesi 5 misi bervariasi), Rumus & Konsep, Riwayat, Akun & Tampilan (nama, foto profil dari berkas gambar, warna inisial, tema).

## Kamera
Setiap kali dibuka, pemindai dibuat baru dan yang lama ditutup bersih (stop, clear, semua track video dimatikan). Kamera juga dihentikan saat berpindah cara input, berpindah menu, menyembunyikan tab, atau keluar akun. Pesan status menjelaskan kamera aktif, ditolak, tidak ditemukan, atau sedang dipakai aplikasi lain.

## Struktur
`index.html`, `css/style.css`, `js/config.js` (konfigurasi cloud), `js/auth.js`, `js/storage.js`, `js/algo.js` (rumus), `js/scanner.js`, `js/app.js`, `assets/logo.svg`.

## Mengaktifkan akun online (Supabase)
1. Buat proyek di supabase.com. Salin **Project URL** dan **anon key** (Settings, API) ke `js/config.js`.
2. Jalankan SQL ini di SQL Editor:
```sql
create table user_data (
  id uuid primary key references auth.users on delete cascade,
  profile jsonb, history jsonb, updated_at timestamptz default now());
alter table user_data enable row level security;
create policy "own row" on user_data for all using (auth.uid() = id) with check (auth.uid() = id);
```
3. Authentication, Providers: aktifkan Email. Untuk konfirmasi email, atur sesuai kebutuhan (matikan saat uji coba agar langsung masuk).
4. Google Login: aktifkan provider Google (isi Client ID/Secret dari Google Cloud Console), tambahkan alamat aplikasi Anda ke Redirect URLs, lalu set `GOOGLE_LOGIN:true` di `config.js`.
5. Masuk dengan akun yang sama di perangkat lain: profil, statistik, dan riwayat tersinkron otomatis. Mode Tamu tidak disinkronkan.

Tanpa konfigurasi, aplikasi berjalan di **mode demo** (akun di localStorage, tidak lintas perangkat). Untuk Firebase, implementasikan metode yang sama di `Auth` dan `Store`.

## Rumus
Valid jika jumlah bobot × digit kongruen 0. EAN-13 dan ISBN-13: bobot 1,3 mod 10. ISBN-10: bobot 10 sampai 1 mod 11 (X = 10). Luhn: dari kanan gandakan digit kedua, kurangi 9 jika lebih dari 9, mod 10.

## Catatan
Batang barcode di panggung bersifat ilustratif. OCR (Tesseract.js) belum dipasang. Hash sandi mode demo hanya untuk prototipe.

## Perubahan v4
- Perpindahan menu memakai View Transition (pudar + geser + blur halus; browser lama jatuh ke animasi biasa). Navigasi tidak lagi merender dua kali.
- Kartu menu muncul berurutan dan punya sorotan mengikuti kursor; tombol punya efek riak; tombol segmen punya indikator yang bergeser.
- Perbaikan animasi logo pembuka (gaya CSS lama tidak cocok dengan SVG baru).

## Optimasi performa (v5)
- **Animasi:** semua animasi berjalan hanya dengan `transform`/`opacity`. Yang dulu memicu repaint/layout sudah diganti: pergeseran `background-position` pada batik dan kilau, `filter: blur` pada cahaya latar (kini gradien radial), animasi `top` pada laser, `width` pada progres dan penanda tombol segmen, `box-shadow` pada digit, dan blur pada transisi menu.
- **Batik:** tetap tiga lapis (kawung, parang, mega mendung) dengan gerak halus. Lapisan dibuat lebih kecil dan diberi `will-change`. Perangkat HP atau berspesifikasi rendah (otomatis terdeteksi) memakai mode ringan: lapisan tengah dan kilau dilepas, kaca buram (`backdrop-filter`) dimatikan, motif utama tetap.
- **Jeda otomatis:** animasi latar berhenti saat tab disembunyikan dan saat kamera aktif. `prefers-reduced-motion` mematikan gerak latar.
- **Kamera:** dihentikan total (stop, clear, semua track) saat pindah menu, pindah cara input, keluar akun, atau halaman ditutup (`pagehide`).
- **Listener:** parallax, sorotan kartu, dan riak tombol memakai satu listener global berbasis rAF. Penanda tombol segmen memakai observer yang dibatasi pada elemennya sendiri. Timer pemeriksaan dibatalkan saat pindah menu, jadi riwayat tidak tercatat ganda.
- **Memori dan penyimpanan:** foto profil diperkecil ke 128×128 JPEG (sekitar 5–8 KB), batas unggah 12 MB, dan URL sementara dilepas. Jika penyimpanan penuh, muncul pesan, bukan error diam-diam.
- **Muat awal:** pustaka kamera (html5-qrcode) dimuat hanya saat kamera atau unggah gambar dipakai pertama kali. Supabase dimuat hanya jika `config.js` diisi. Font memakai `preconnect`.
