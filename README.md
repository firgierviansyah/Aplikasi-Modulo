# ModuloLens v7 — Forensik Barcode & Kartu (PKM-KC, KC-2)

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

## Supabase: login Google dan sinkronisasi (v7)
`js/config.js` sudah berisi Project URL dan Publishable Key proyek Anda. Publishable key memang boleh ada di browser, asalkan RLS aktif dan **jangan pernah** menaruh secret/service key di sini. Kosongkan `SUPABASE_URL` untuk kembali ke mode demo.

**1. Kebijakan RLS (wajib).** RLS aktif tanpa policy berarti semua baca/tulis ditolak, sehingga aplikasi hanya menyimpan lokal dan Akun menampilkan "Belum bisa menyinkronkan". Jalankan di SQL Editor:
```sql
create policy "profiles_select_own" on public.profiles for select to authenticated using (auth.uid() = id);
create policy "profiles_insert_own" on public.profiles for insert to authenticated with check (auth.uid() = id);
create policy "profiles_update_own" on public.profiles for update to authenticated using (auth.uid() = id) with check (auth.uid() = id);
```
**2. Google.** Authentication, Providers, Google: isi Client ID dan Secret. Authentication, URL Configuration: `Site URL` dan `Redirect URLs` harus memuat alamat aplikasi persis, misalnya `https://nama-app.vercel.app/` dan `http://127.0.0.1:5500/` untuk Live Server. Di Google Cloud Console, Authorized redirect URI adalah `https://buuojfompzkdbqibuaob.supabase.co/auth/v1/callback`.

**3. Alur data.** Setelah login (Google atau email), aplikasi memuat satu baris `profiles` milik pengguna. Jika belum ada, baris dibuat otomatis. Perubahan nama, foto, tema, mode, skor/pangkat, dan riwayat disimpan lokal dulu lalu dikirim ke Supabase (tertunda 0,8 detik). Jika offline atau gagal, perubahan ditandai belum terkirim dan dikirim ulang saat online. Mode Tamu hanya lokal. Login Google muncul di tombol "Lanjutkan dengan Google".
- `history` berisi objek `{v, solved, items}`: `items` adalah riwayat pemeriksaan (maks. 100), `solved` jumlah misi benar (dipakai untuk level). Kolom `avatar_url` berisi kode warna, atau gambar kecil terkompresi yang Anda unggah.
- Setelah keluar, cache profil di perangkat dihapus (kecuali ada perubahan yang belum terkirim).

**4. Deploy Vercel.** Unggah isi folder (index.html di akar) ke GitHub, impor ke Vercel dengan preset "Other", tanpa build command. Tambahkan domain Vercel ke Redirect URLs Supabase.

**5. Halaman Tentang.** Nama tim dan NIM ada di `index.html` pada `#s-about`.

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

## Perubahan v6
- **Input:** pintasan keyboard (`/` dan Esc) tidak aktif saat sedang mengetik di kolom isian, transisi menu diberi batas waktu dan tidak menangkap klik, dan atribut input dirapikan (tanpa kapitalisasi atau koreksi otomatis). Tidak ada kode yang mengubah isi kolom saat diketik.
- **Hitung Digit Pemeriksa:** tombol "Periksa Kode" membuka Periksa Kode dengan kode terisi dan langsung menjalankan pemeriksaan. Sebelumnya hasilnya terhapus oleh pergantian layar.
- **Pangkat:** Pemula 0, Detektif 100, Ahli Modulo 300, Maestro 600 poin. Angkanya mengikuti skema 10 × level per misi (kira-kira 7, 12, dan 18 misi benar). Ada panel aturan, bilah progres, dan ucapan selamat saat naik pangkat. Badge pangkat tampil di Tantangan dan Akun.
- **Mode Gelap/Terang:** di Akun & Tampilan, terpisah dari tema warna, tersimpan di perangkat dan profil.
- **Rumus & Konsep:** tombol "Lihat Implementasi & Contoh" di tiga kartu, berisi contoh nyata (dua per jenis) dengan lima langkah, tombol uji di Periksa Kode, dan "Kembali ke Ringkasan Rumus".

## Perbaikan v6.1
- **Kolom ketik di Periksa Kode (dan jawaban Tantangan) tidak bisa diisi lewat keyboard:** handler `onkeydown=e=>e.key=='Enter'&&...` mengembalikan `false` untuk semua tombol selain Enter, dan di browser nilai `false` dari handler `on...` membatalkan tombol yang ditekan. Diganti dengan `addEventListener` yang tidak mengembalikan nilai.
