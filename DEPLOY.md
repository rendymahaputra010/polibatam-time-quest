# Deploy Online

Repo ini sudah disiapkan untuk GitHub Pages.

## Cara publish

1. Buat repository baru di GitHub atau pakai repo yang sudah ada.
2. Push semua file proyek ke branch `main`.
3. Buka tab **Settings** di GitHub repo.
4. Masuk ke **Pages**.
5. Pada **Build and deployment**, pilih **GitHub Actions**.
6. Push ke `main` lagi atau jalankan workflow `Deploy GitHub Pages` secara manual.

## Link hasil deploy

Setelah berhasil, GitHub akan memberi link seperti:

`https://username.github.io/nama-repo/`

Kalau repo memakai nama yang sama dengan username GitHub, link bisa menjadi:

`https://username.github.io/`

## Catatan

- Pastikan branch utama bernama `main`.
- File `index.html` harus ada di root repository.
- Workflow deploy ada di `.github/workflows/deploy.yml`.
