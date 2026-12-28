<p align="center">
  <img src="motolog/public/icons/icon-192.png" width="88" alt="Logo MotoLog">
</p>
<h1 align="center">MotoLog</h1>
<p align="center">
  Catat servis motor dan lihat kapan tiap komponen perlu dirawat lagi.
</p>
<p align="center">
  <a href="https://motolog.orllab.my.id"><strong>Buka MotoLog ↗</strong></a> ·
  <a href="#cara-pakai">Cara pakai</a> ·
  <a href="#pengembangan-lokal">Pengembangan lokal</a>
</p>

## Kapan harus ganti oli lagi?

Misalnya, kamu terakhir ganti oli di **12.000 km** dan mengatur interval **2.000 km**.
Saat odometer menunjukkan **13.500 km**, kartu Oli Mesin menampilkan **sisa 500 km**.
Kalau kamu juga mengatur batas waktu, garis progres mengikuti persentase sisa yang lebih kecil.

## Cara pakai

1. Masuk dengan Google dan tambahkan motor beserta angka odometernya.
2. Pilih komponen yang ingin dipantau. Atur interval dalam kilometer, hari, atau keduanya.
3. Perbarui kilometer di dashboard untuk melihat jadwal yang mendekati jatuh tempo.
4. Setelah servis, catat tanggal dan kilometer dari kartu komponen. Buka **Riwayat** untuk melihat catatan sebelumnya.

Setiap motor punya jadwal sendiri. Gunakan filter **Aman**, **Waspada**, atau **Terlambat** untuk memilih komponen yang ingin diperiksa. Untuk perawatan tanpa jadwal tetap, simpan catatan tanpa pengingat.

## Pengembangan lokal

MotoLog menggunakan Next.js, React, TypeScript, Tailwind CSS, dan Supabase.
Kode aplikasi ada di [motolog/](motolog/).

```sh
git clone https://github.com/galihadigrh/motolog.git
cd motolog/motolog
npm ci
```

Siapkan proyek Supabase dengan tabel `vehicles`, `components`, dan `service_logs` sesuai [tipe data aplikasi](motolog/src/types/database.ts). Aktifkan autentikasi Google dan tambahkan `http://localhost:3000/auth/callback` ke daftar URL pengalihan Supabase.

Buat file `.env.local` di direktori yang sama dengan `package.json`.

```dotenv
NEXT_PUBLIC_SUPABASE_URL=https://PROJECT_ID.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=YOUR_ANON_KEY
```

Jalankan `npm run dev` lalu buka [localhost:3000](http://localhost:3000).
