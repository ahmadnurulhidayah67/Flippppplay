# FlipPlay (Backend Laravel + Frontend JavaScript)

Aplikasi katalog media FlipPlay (Anime, Film, Series). Backend adalah REST API Laravel dengan autentikasi JWT, role `user` dan `creator`, Creator Studio, dan upload cover. Frontend adalah JavaScript murni (HTML, CSS, `fetch`) tanpa build tool.

## Teknologi
Laravel 13 (PHP 8.4), MySQL, `php-open-source-saver/jwt-auth`, JavaScript murni (fetch, localStorage, FormData), Postman.

## Struktur folder
```
flipplay-api/                 <- backend Laravel (project ini)
  app/Http/Controllers/       AuthController, MediaController, StudioMediaController, UserController
  app/Http/Middleware/        CheckRole (role:creator)
  config/cors.php             daftar origin frontend yang diizinkan
  database/seeders/           akun demo + data awal
  routes/api.php              route public / protected / creator
  docs/API.md                 dokumentasi endpoint
  docs/FlipPlay.postman_collection.json   koleksi Postman
flipplay-frontend/            <- frontend
  index.html                  beranda (katalog publik)
  login.html, register.html   autentikasi
  studio.html                 Creator Studio (khusus creator)
  js/config.js                base URL API (satu tempat)
  js/api.js                   apiFetch, sesi, navigasi, helper UI
  js/home.js, auth.js, studio.js
```

## Instalasi backend
```bash
composer install
cp .env.example .env        # Windows: copy .env.example .env
php artisan key:generate
php artisan jwt:secret
# isi DB_DATABASE / DB_USERNAME / DB_PASSWORD di .env, buat database kosong dengan nama yang sama
php artisan migrate:fresh --seed
php artisan storage:link
php artisan serve           # http://127.0.0.1:8000
```
Catatan: ekstensi PHP `sodium` harus aktif (`php -m`). Pastikan `APP_URL=http://127.0.0.1:8000` di `.env` agar URL gambar benar. Setelah mengubah `.env` jalankan `php artisan config:clear`.

## Menjalankan frontend
1. Buka folder `flipplay-frontend` di VS Code.
2. Klik kanan `index.html` lalu **Open with Live Server** (alamat `http://127.0.0.1:5500`).
3. Base URL API ada di `js/config.js` (`API_BASE_URL`). Ubah di sana jika backend beralamat lain.
4. Jika alamat frontend bukan `127.0.0.1:5500`, tambahkan ke `CORS_ALLOWED_ORIGINS` di `.env` backend, lalu `php artisan config:clear`.

## Daftar fitur dan cara penggunaan
| Fitur | Cara menggunakan |
|---|---|
| Register | Buka `register.html`, isi nama, email, password (min. 8 karakter). Akun baru selalu berperan `user` |
| Login | Buka `login.html`. Token JWT dan role disimpan di localStorage. Creator diarahkan ke Creator Studio, user ke beranda |
| Logout | Klik tombol **Logout** di navbar. Token dikirim ke endpoint logout (masuk blacklist), lalu dihapus dari localStorage |
| Katalog media (publik) | Beranda menampilkan semua media dari API tanpa login, dengan paginasi |
| Cari media | Ketik judul di kolom pencarian beranda lalu klik **Cari** |
| Role dan hak akses | Menu **Creator Studio** hanya tampil untuk role `creator`. Halaman `studio.html` dijaga (route guard) dan role dicek ulang ke server. Di backend, route studio dilindungi `auth:api` dan `role:creator` (401 tanpa token, 403 bukan creator) |
| Creator Studio: tambah konten | Isi form (judul, jenis, genre, skor, episode, vibe) lalu **Simpan**. Data tidak valid menampilkan error per field |
| Upload cover | Pilih file gambar (jpg, jpeg, png, webp, maks 10 MB) pada form. Dikirim sebagai `FormData`, ditampilkan lewat `thumbnail_url` dari API |
| Creator Studio: ubah dan hapus | Klik **Ubah** pada kartu konten, edit lalu simpan. Klik **Hapus** dengan konfirmasi. Creator hanya bisa mengelola konten miliknya sendiri |
| Koleksi pengguna (API) | `GET/POST /api/users/{id}/collection` dan `DELETE /api/users/{id}/collection/{media}`. Hanya pemilik akun yang boleh mengubah koleksinya (diuji lewat Postman) |
| Sesi berakhir | Jika token dihapus, kedaluwarsa, atau sudah logout, backend membalas 401 dan frontend mengembalikan pengguna ke login dengan pesan jelas |

## Dokumentasi endpoint
Daftar lengkap method, endpoint, Auth, Role, dan deskripsi ada di [docs/API.md](docs/API.md).

## Akun demo
| Role | Email | Password |
|---|---|---|
| creator | creator@flipplay.test | password123 |
| user | ahmad@flipplay.test | password123 |

Akun baru dari halaman Register selalu berperan `user`. Akun creator hanya dibuat lewat seeder.

## Alur demo singkat
1. Register akun baru, login: masuk beranda, menu Creator Studio tidak tampil.
2. Buka `studio.html` langsung sebagai user: dialihkan ke login.
3. Login sebagai creator: menu Creator Studio tampil. Tambah konten (kosongkan judul untuk melihat error per field), unggah cover, cek tampil di beranda.
4. Ubah dan hapus satu konten (hapus meminta konfirmasi).
5. Hapus `token` lewat DevTools (Application, Local Storage) lalu klik Simpan: kembali ke login dengan pesan sesi berakhir.
6. Login lagi, Logout, lalu coba token lama: ditolak (401).

## Pengujian API
Impor `docs/FlipPlay.postman_collection.json` ke Postman (variabel `base_url` sudah terisi). Dokumentasi endpoint ada di `docs/API.md`.

## Masalah umum
| Gejala | Penyebab / solusi |
|---|---|
| `Failed to fetch`, pesan "blocked by CORS policy" | Backend belum jalan, atau origin frontend belum ada di `CORS_ALLOWED_ORIGINS`. Jalankan `php artisan config:clear` |
| Gambar tidak tampil | Belum `php artisan storage:link`, atau `APP_URL` tidak sama dengan alamat serve |
| 401/403 saat aksi creator | Token belum tersimpan, kedaluwarsa, atau akun bukan creator |
| `Could not open input file: artisan` | Jalankan perintah di folder project Laravel (yang ada `artisan`) |

## Pengembangan UAP (Development Challenge)
_Diisi setelah UAP:_
- **Fitur baru yang dikembangkan:** (tulis deskripsi singkat challenge dan fitur yang dibuat, beserta endpoint barunya)
- **Cara menggunakan fitur baru:** (langkah singkat)
- **Belum selesai atau masih ada kendala:** (tulis "tidak ada" jika semua selesai)
