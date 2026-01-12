# Sistem Logistik Microservices (Docker)

Proyek ini terdiri dari dua layanan utama:

1. **Auth Service**: Mengelola registrasi, login, dan validasi JWT. (Port 3001)
2. **Logistics Service**: Mengelola pembuatan dan update status pengiriman. (Port 3002)

## Teknologi

- Node.js & Express
- PostgreSQL
- Docker & Docker Compose
- JSON Web Token (JWT)

## Cara Menjalankan

1. Pastikan Docker Desktop berjalan.
2. Buat file `.env` di root folder:
   ```env
   DB_PASSWORD=password123
   GLOBAL_JWT_SECRET=kunci_rahasia_anda
   ```
