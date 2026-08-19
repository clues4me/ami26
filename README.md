# Simulator Investasi Rumah Sakit Berbasis Kompetensi

Web app statis untuk simulasi kebutuhan investasi alat berdasarkan 24 kompetensi rumah sakit dan strata Tidak Kompeten, Dasar, Madya, Utama, serta Paripurna.

## Cara menjalankan
1. Ekstrak folder.
2. Buka `index.html` di Chrome, Edge, atau Firefox.
3. Masukkan password default: `AMI2026!`
4. Pilih target strata pada 24 kompetensi.

## Branding
Aplikasi menggunakan nama dan watermark:
PT. Akselerasi Medika Indonesia

## Catatan keamanan password
Password pada versi ini adalah proteksi sederhana di sisi browser karena aplikasi masih berupa web app statis. Jika file dipasang di internet publik, pengguna teknis masih dapat memeriksa kode sumber atau melewati proteksi ini. Untuk autentikasi yang benar-benar aman, login harus diproses di server/backend.

## Mengubah password
Buka `app.js`, lalu ubah nilai:
`const APP_PASSWORD='AMI2026!';`

## Logika
- Strata bersifat kumulatif.
- Alat dengan nama yang sama dideduplikasi lintas kompetensi.
- Setiap alat unik dihitung 1 unit.
- Jika alat yang sama memiliki beberapa harga, nilai tertinggi dipakai sebagai estimasi konservatif.
