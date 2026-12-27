# Velink

Halaman link in bio satu halaman: satu URL untuk profil dan semua tautanmu. Frontend menggunakan HTML, CSS, dan JavaScript biasa; fungsi server berjalan di Vercel dan menyimpan profil serta statistik klik bersama di Upstash Redis.

## Deploy ke Vercel

1. Buat database Redis di Upstash (atau melalui Vercel Marketplace).
2. Import repository ini ke Vercel sebagai proyek baru.
3. Tambahkan environment variables yang diperlukan pada **Project Settings → Environment Variables**.
4. Deploy atau redeploy. Halaman publik tersedia di `/`, dashboard pemilik di `/admin`.
5. Buka `/admin`, masuk menggunakan `ADMIN_PASSWORD`, lalu lengkapi profil dan tautan.

| Variabel | Wajib | Keterangan |
| --- | --- | --- |
| `ADMIN_PASSWORD` | Ya | Password untuk dashboard. Gunakan password unik dan kuat. Sesi admin bertahan 8 jam. |
| `UPSTASH_REDIS_REST_URL` | Ya | HTTPS REST URL dari database Upstash Redis. |
| `UPSTASH_REDIS_REST_TOKEN` | Ya | REST token Upstash Redis; rahasiakan dan jangan pernah memasukkannya ke HTML. |
| `SITE_URL` | Disarankan | URL HTTPS utama situs, misalnya `https://nama-kamu.vercel.app`. Dipakai sebagai URL kanonis dan metadata Open Graph; jika tidak diatur, URL ditentukan dari host deployment. |

Environment variable tersedia untuk deployment **Production**, **Preview**, dan **Development** sesuai kebutuhan. Setelah mengubah variabel di Vercel, redeploy proyek.

## Dashboard admin

1. Kunjungi `https://alamat-situsmu/admin` dan masukkan `ADMIN_PASSWORD`.
2. Edit nama, username, bio, foto profil HTTPS, tema, dan URL musik HTTPS opsional.
3. Tambah tautan; edit label, URL HTTP/HTTPS, serta ikon; gunakan panah untuk mengubah urutan dan tombol silang untuk menghapus.
4. Simpan profil atau tautan. Perubahan ditulis ke Redis sehingga langsung terlihat oleh pengunjung lain.
5. Statistik klik per tautan terlihat di dashboard. Sesi berakhir otomatis setelah delapan jam; tombol **Keluar** menghapus cookie sesi.

Foto dan musik harus berupa URL HTTPS yang dapat diakses publik. Musik tidak diputar otomatis—pengunjung harus menekan tombol play. Klik tautan dicatat melalui `api/click.js`.

## Penyimpanan dan keamanan

- Profil dan tautan berada di Redis pada key `velink:profile`; statistik disimpan terpisah per ID tautan.
- `ADMIN_PASSWORD` dan token Redis hanya dibaca fungsi server. Endpoint simpan profil dan statistik admin memerlukan cookie sesi bertanda tangan HMAC.
- Jika Redis belum dikonfigurasi, halaman publik menampilkan data contoh dan dashboard tidak dapat menyimpan perubahan.
- Data awal menggunakan nama dan tautan placeholder; ganti dari dashboard sebelum membagikan situs.
