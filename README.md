# Adil Muslim Saputra

Portofolio pribadi berbahasa Indonesia. HTML, CSS, dan JavaScript statis tanpa dependensi eksternal. GitHub adalah satu-satunya kontak publik.

## Menjalankan situs

Buka `public/index.html` langsung dengan peramban, atau jalankan `python -m http.server 8000 --directory public` dari direktori proyek dan buka http://localhost:8000.

## Mengganti siluet

Ganti `public/assets/profil.webp` dengan foto berformat WebP menggunakan nama yang sama. Gunakan latar transparan, rasio 3:4 dan potongan kepala hingga dada agar menyatu dengan latar. Dimensi siluet awal 1086 × 1448 piksel. Bila foto sudah dipasang, isi atribut alt pada elemen img.portrait di `public/index.html` dengan nama pemilik foto. Posisi potret diatur oleh kelas .portrait di `public/style.css`.

## Konten dan aset

- Isi profil, daftar proyek, keterampilan, serta tautan GitHub ada di `public/index.html`.
- Ilustrasi proyek dibuat dengan HTML dan CSS menggunakan data contoh.
- Latar dan siluet dibuat untuk portofolio ini. Inter disertakan bersama lisensi SIL Open Font License di `public/assets/OFL.txt`.
- Jam Jakarta dan navigasi diatur di `public/app.js`.

## Vercel

Impor repositori ini dengan direktori akar proyek di tingkat teratas. Pilih preset Other tanpa perintah build. Direktori keluaran `public` sudah diatur di `vercel.json`. Tidak perlu variabel lingkungan.
