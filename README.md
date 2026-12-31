# Adil Muslim Saputra

Portofolio pribadi berbahasa Indonesia. HTML, CSS, dan JavaScript statis tanpa dependensi eksternal. GitHub adalah satu-satunya kontak publik.

## Menjalankan situs

Buka `public/index.html` langsung dengan peramban, atau jalankan `python -m http.server 8000 --directory public` dari direktori proyek dan buka http://localhost:8000.

## Mengganti foto profil

Ganti `public/assets/profil.webp` dengan foto berformat WebP menggunakan nama yang sama. Foto saat ini berukuran 800 × 1210 piksel dengan latar transparan. Pertahankan proporsi ini atau sesuaikan rasio pada kelas `.photo` di `public/style.css`. Perbarui dimensi dan teks alternatif di `public/index.html` jika foto berubah.

## Konten dan aset

- Isi profil, daftar proyek, keterampilan, serta tautan GitHub ada di `public/index.html`.
- Ilustrasi proyek dibuat dengan HTML dan CSS menggunakan data contoh.
- Foto profil menggunakan potongan foto Adil dengan latar transparan. Inter disertakan bersama lisensi SIL Open Font License di `public/assets/OFL.txt`.
- Jam Jakarta dan navigasi diatur di `public/app.js`.

## Vercel

Impor repositori ini dengan direktori akar proyek di tingkat teratas. Pilih preset Other tanpa perintah build. Direktori keluaran `public` sudah diatur di `vercel.json`. Tidak perlu variabel lingkungan.

## Animasi dan gulir

- GSAP 3.15.1, ScrollTrigger, dan SplitText mengatur kemunculan kata per kata, kartu proyek, dan animasi saat penunjuk berada di atas ilustrasi. Pemberitahuan lisensi terdapat di awal setiap berkas GSAP.
- Lenis 1.3.32 (MIT) menggunakan ticker GSAP untuk gulir roda mouse dan navigasi antarbagian. Gestur sentuh tetap menggunakan gulir bawaan perangkat.
- Semua pustaka ada di `public/vendor`. Durasi, urutan, dan jarak animasi bisa diubah di `public/motion.js`. Pengaturan sistem untuk mengurangi gerakan menonaktifkan animasi dan penghalusan gulir.
- Tombol jeda di samping jam menyimpan preferensi di perangkat pengunjung. Sistem dengan pengurangan gerak aktif otomatis menonaktifkan efek dan menyembunyikan tombol.
- Lingkaran pengikut kursor, pergeseran foto, cahaya latar, dan kemiringan ilustrasi hanya aktif pada perangkat dengan penunjuk presisi yang mendukung hover.
