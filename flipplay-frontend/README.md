# FlipPlay Frontend

JavaScript murni (tanpa build tool). Jalankan dengan Live Server dari VS Code (`http://127.0.0.1:5500`), backend Laravel harus aktif di `http://127.0.0.1:8000`.

- Base URL API: `js/config.js` (`API_BASE_URL`). Untuk production (Vercel) ubah ke URL backend Railway, mis. `https://nama-app.up.railway.app/api`.
- Semua request lewat satu fungsi `apiFetch` di `js/api.js`.
- Akun demo dan cara menjalankan lengkap: lihat `README.md` di folder backend (`flipplay-api`).
