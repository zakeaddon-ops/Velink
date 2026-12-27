# 🔗 Velink

![Banner Velink](assets/velink-cover.webp)

### Satu link untuk semuanya.

[![Vercel](https://img.shields.io/badge/Deploy-Vercel-black?logo=vercel&logoColor=white)](https://vercel.com/)
[![Upstash Redis](https://img.shields.io/badge/Database-Upstash%20Redis-00C98D?logo=redis&logoColor=white)](https://upstash.com/)
[![License](https://img.shields.io/badge/License-Not%20specified-lightgrey)](#credit)

Halaman link in bio yang merangkum profil dan tautan pentingmu dalam satu halaman. Dibuat dengan HTML, CSS, dan JavaScript biasa; data profil serta statistik klik disimpan bersama di Upstash Redis.

## Demo

[Lihat demo Velink](https://velink-eosin.vercel.app/)

## Fitur

- [x] Empat tema: Neo-brutalism, Dark neon, Pastel, dan Glassmorphism
- [x] Dashboard admin untuk mengatur profil dan tautan
- [x] Statistik klik untuk setiap tautan
- [x] Musik latar opsional dengan kontrol play/pause
- [x] QR code untuk membagikan halaman
- [x] Tombol berbagi halaman
- [x] Desain responsif yang mengutamakan tampilan ponsel

## Deploy ke Vercel

1. Buat database Redis di Upstash atau melalui Vercel Marketplace.
2. Import repository ini ke Vercel sebagai proyek baru.
3. Tambahkan environment variables di **Project Settings → Environment Variables**.
4. Deploy atau redeploy. Halaman publik tersedia di `/` dan dashboard di `/admin`.
5. Buka `/admin`, masuk menggunakan `ADMIN_PASSWORD`, lalu atur profil dan tautanmu.

## Environment variables

| Variabel | Wajib | Keterangan |
| --- | --- | --- |
| `ADMIN_PASSWORD` | Ya | Password untuk dashboard. Gunakan password unik dan kuat. Sesi admin berlaku selama 8 jam. |
| `UPSTASH_REDIS_REST_URL` | Ya | HTTPS REST URL dari database Upstash Redis. |
| `UPSTASH_REDIS_REST_TOKEN` | Ya | REST token Upstash Redis. Simpan sebagai rahasia dan jangan masukkan ke HTML. |
| `SITE_URL` | Disarankan | URL HTTPS utama situs, misalnya `https://nama-kamu.vercel.app`. Digunakan untuk URL kanonis dan metadata Open Graph. Jika tidak diatur, URL ditentukan dari host deployment. |

Environment variables dapat diatur untuk deployment **Production**, **Preview**, dan **Development**. Setelah mengubahnya di Vercel, deploy ulang proyek.

## Dashboard admin

1. Kunjungi `https://alamat-situsmu/admin` dan masukkan `ADMIN_PASSWORD`.
2. Ubah nama, username, bio, foto profil HTTPS, tema, atau URL musik HTTPS opsional.
3. Tambah tautan, atur label/URL/ikon, susun urutannya dengan tombol panah, atau hapus tautan.
4. Simpan perubahan. Profil dan tautan diperbarui di Redis dan langsung terlihat oleh pengunjung.
5. Lihat statistik klik setiap tautan di dashboard. Sesi berakhir otomatis setelah delapan jam; tombol **Keluar** menghapus sesi.

Foto profil dan musik harus menggunakan URL HTTPS yang bisa diakses publik. Musik hanya mulai diputar setelah pengunjung menekan tombol play. Klik tautan dicatat melalui `api/click.js`.

## Penyimpanan dan keamanan

- Profil dan tautan disimpan di Redis pada key `velink:profile`; statistik klik disimpan terpisah per ID tautan.
- `ADMIN_PASSWORD` dan token Redis hanya digunakan di fungsi server. Endpoint penyimpanan profil dan statistik admin memerlukan cookie sesi bertanda tangan HMAC.
- Jika Redis belum dikonfigurasi, halaman publik menampilkan data contoh dan dashboard tidak dapat menyimpan perubahan.
- Data awal menggunakan nama dan tautan placeholder—ganti dari dashboard sebelum membagikan situs.

## Credit

Dibuat oleh [Khai (@zakeaddon-ops)](https://github.com/zakeaddon-ops).
