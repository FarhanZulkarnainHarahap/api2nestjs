# Nexxus Portfolio API — NestJS

Backend kedua untuk website portfolio Farhan Zulkarnain. Proyek ini merupakan
implementasi NestJS yang kompatibel dengan kontrak REST backend Express.js di
folder `api`.

## Stack

- NestJS 11 + TypeScript
- Prisma 7 + PostgreSQL
- JWT authentication melalui HTTP-only cookie
- Cloudinary untuk project image dan document upload
- Resend untuk contact email

## Menjalankan proyek

```bash
cp .env.example .env
npm install
npm run prisma:generate
npm run dev
```

Default URL:

```text
http://localhost:8001
```

Backend Express tetap berjalan di `http://localhost:8000`, sehingga keduanya
dapat dijalankan bersamaan.

## Endpoint

| Method | Route | Access |
| --- | --- | --- |
| GET | `/health` | Public |
| POST | `/api/auth/register` | Public |
| POST | `/api/auth/login` | Public |
| POST | `/api/auth/logout` | Public |
| GET/PUT | `/api/users/profile` | Authenticated |
| GET | `/api/users/users` | Admin |
| GET/POST | `/api/skills` | Public / Admin |
| DELETE | `/api/skills/:id` | Admin |
| GET/POST | `/api/experiences` | Public / Admin |
| GET/PUT/DELETE | `/api/experiences/:id` | Public / Admin |
| GET/POST | `/api/portofolios` | Public / Admin |
| GET/PUT/DELETE | `/api/portofolios/:id` | Public / Admin |
| GET/POST | `/api/documents` | Public / Admin |
| DELETE | `/api/documents/:id` | Admin |
| POST | `/api/contact` | Public |

## Environment

Lihat `.env.example`. Agar menggunakan database yang sama dengan Express,
salin nilai `DIRECT_URL`, Cloudinary, JWT, dan Resend dari `api/.env`.

## Memilih backend dari frontend

Atur environment frontend:

```env
# Express.js
NEXT_PUBLIC_API_URL=http://localhost:8000

# NestJS
NEXT_PUBLIC_API_URL=http://localhost:8001
```

## Build production

```bash
npm run build
npm run start:prod
```
