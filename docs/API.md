# Dokumentasi Endpoint API FlipPlay

Base URL lokal: `http://127.0.0.1:8000/api`
Header yang dipakai: `Accept: application/json`, dan `Authorization: Bearer <token>` untuk endpoint ber-Auth.
Respons `/auth/*` berbentuk JSON langsung (`message`, `user`, `token`). Respons media dibungkus `{ "data": ... }` (paginasi: `data`, `links`, `meta`).

| Method | Endpoint | Auth | Role | Deskripsi |
|---|---|---|---|---|
| POST | /api/auth/register | Tidak | - | Mendaftarkan akun baru. Role selalu `user` (field `role` diabaikan) |
| POST | /api/auth/login | Tidak | - | Login, mengembalikan token JWT dan data user (termasuk `role`) |
| GET | /api/auth/me | Ya (Bearer) | user, creator | Profil pengguna yang sedang login |
| POST | /api/auth/logout | Ya (Bearer) | user, creator | Mengakhiri sesi; token masuk blacklist (dipakai lagi = 401) |
| GET | /api/media | Tidak | - | Daftar media (paginasi 10). Filter: `?title=`, `?type=`, `?page=` |
| GET | /api/media/{id} | Tidak | - | Detail media beserta pengguna yang mengoleksinya |
| GET | /api/users | Ya (Bearer) | creator | Daftar pengguna |
| GET | /api/users/{id} | Ya (Bearer) | creator | Detail pengguna beserta koleksinya |
| GET | /api/users/{id}/collection | Ya (Bearer) | pemilik akun / creator | Koleksi media milik pengguna |
| POST | /api/users/{id}/collection | Ya (Bearer) | pemilik akun | Menambahkan media ke koleksi (`media_id`). 409 jika sudah ada |
| DELETE | /api/users/{id}/collection/{media} | Ya (Bearer) | pemilik akun | Menghapus media dari koleksi |
| GET | /api/studio/media | Ya (Bearer) | creator | Daftar konten milik creator yang login |
| POST | /api/studio/media | Ya (Bearer) | creator | Menambah konten (JSON atau `multipart/form-data` dengan file `thumbnail`) |
| GET | /api/studio/media/{id} | Ya (Bearer) | creator (pemilik) | Detail konten milik sendiri |
| PATCH | /api/studio/media/{id} | Ya (Bearer) | creator (pemilik) | Mengubah konten. Dengan file: kirim `POST` + field `_method=PATCH` |
| DELETE | /api/studio/media/{id} | Ya (Bearer) | creator (pemilik) | Menghapus konten beserta file cover |

## Status code
| Kode | Arti |
|---|---|
| 200 / 201 | Berhasil / data baru dibuat |
| 401 | Token tidak ada, tidak valid, kedaluwarsa, atau sudah logout (frontend: kembali ke login) |
| 403 | Sudah login tetapi role/kepemilikan tidak sesuai |
| 404 | Data tidak ditemukan |
| 409 | Duplikat (media sudah ada di koleksi) |
| 422 | Validasi gagal. Bentuk: `{ "message": "...", "errors": { "field": ["pesan"] } }` |

## Contoh
**POST /api/auth/login**
```json
{ "email": "creator@flipplay.test", "password": "password123" }
```
Respons 200:
```json
{
  "message": "Login successfully",
  "user": { "id": 1, "name": "Creator", "email": "creator@flipplay.test", "role": "creator" },
  "token": "eyJ0eXAiOiJKV1Qi...",
  "token_type": "bearer",
  "expires_in": 3600
}
```

**POST /api/studio/media** (form-data)
| Field | Contoh | Aturan |
|---|---|---|
| title | Naruto | wajib, unik |
| type | Anime | wajib: Anime / Film / Series |
| genre, vibe | Action | opsional |
| score | 8.3 | opsional, 0-10 |
| episodes | 220 | opsional, angka bulat |
| thumbnail | (file) | opsional, jpg/jpeg/png/webp, maks 10 MB |

Respons 201 (cuplikan): `{ "data": { "id": 4, "title": "Naruto", "thumbnail_url": "http://127.0.0.1:8000/storage/thumbnails/xxx.png", ... } }`

Respons 422 (cuplikan): `{ "message": "...", "errors": { "title": ["Judul media wajib diisi"] } }`
