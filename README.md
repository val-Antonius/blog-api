# Blog / Content API - Challenge Backend TypeScript

Repositori ini berisi implementasi RESTful API untuk platform Blog/Content Management yang dibuat menggunakan **NestJS**, **TypeScript**, dan **PostgreSQL** (menggunakan **TypeORM**). API ini dilengkapi dengan sistem autentikasi JWT, hak kepemilikan resource (Ownership Access Control), routing bersarang (nested routing), serta pengujian End-to-End (E2E).

---

##  Kesesuaian Kriteria Challenge

Berikut adalah pemenuhan kriteria dari soal challenge yang diberikan:

| Kriteria Soal | Implementasi dalam Project | Status |
| :--- | :--- | :---: |
| **1.a. Minimal 2 CRUD yang saling berkaitan** | Terdapat 3 entitas yang saling berkaitan erat dengan relasi cascading: **User** (Registrasi/Profil), **Post** (CRUD Artikel milik User), dan **Comment** (CRUD Komentar di bawah Post). |  Lengkap |
| **1.b. Menyimpan data menggunakan database SQL** | Menggunakan database **PostgreSQL** dengan **TypeORM** sebagai Object-Relational Mapper (ORM). |  Lengkap |
| **1.c. Autentikasi API menggunakan JWT Token** | Autentikasi berbasis **JWT** menggunakan `@nestjs/jwt` dan `passport-jwt` untuk melindungi route tertentu (seperti membuat artikel/komentar). |  Lengkap |
| **1.d. Fitur E2E testing untuk tes token API** | Rangkaian E2E Test di dalam berkas [test/app.e2e-spec.ts](file:///d:/toni/blog-api/test/app.e2e-spec.ts) yang menguji registrasi, penolakan input tidak valid, login, penyimpanan token JWT, hingga akses route terproteksi. |  Lengkap |
| **1.e. Memilih pattern project** | Menggunakan pola arsitektur **NestJS Module-based Architecture** yang dipadukan dengan **Controller-Service-Repository** dan **Custom Guards**. |  Lengkap |
| **1.f. Penjelasan pattern di README** | Dijelaskan secara detail di bagian [Pola Arsitektur & Justifikasi](#-pola-arsitektur--justifikasi) di bawah. |  Lengkap |
| **1.g. Dokumentasi API menggunakan Postman** | Disertakan file Postman Collection [blog-api.postman-collection.json](file:///d:/toni/blog-api/blog-api.postman-collection.json) di root folder. |  Lengkap |

---

##  Pola Arsitektur & Justifikasi

Project ini menggunakan pola arsitektur **Module-based Architecture** (bawaan NestJS) dengan menerapkan pemisahan tugas secara tegas (*Separation of Concerns*) melalui struktur **Controller-Service-Repository**:

```
src/
├── auth/           # Domain Autentikasi (Register, Login, JWT Strategy, Guards)
├── users/          # Domain User (Entity, Service untuk data akses)
├── posts/          # Domain Post/Artikel (Entity, Controller, Service, DTO)
└── comments/       # Domain Komen (Entity, Controller, Service, DTO bersarang)
```

### Mengapa Memilih Pattern Ini?

1. **Isolasi Domain & Modul Independen (*Domain Isolation*)**
   Setiap modul (`auth`, `users`, `posts`, `comments`) merangkum kodenya sendiri. Apabila terjadi perubahan pada logika komentar, modul post atau autentikasi tidak akan terpengaruh. Hal ini mengurangi risiko efek samping (*side-effects*) yang tidak terduga pada codebase.

2. **Skalabilitas Monolitik (*Scalability*)**
   Dengan struktur modular, menambah fitur baru semudah menambahkan folder modul baru. Sistem ini dapat dengan mudah dipotong menjadi beberapa microservices di kemudian hari jika load aplikasi bertambah besar karena batas antarmodul terdefinisi secara jelas (`imports` dan `exports`).

3. **Kemudahan Pengujian (*Testability*)**
   Pemisahan logika antara Controller (HTTP Layer) dan Service (Business Logic Layer) mempermudah penulisan unit test. Kita dapat melakukan *mocking* pada database/service dengan mudah untuk menguji fungsi spesifik secara terisolasi.

4. **Resource-Based Access Control melalui Custom Guards**
   Kami menggunakan custom NestJS Guards (`PostsOwnerGuard` dan `CommentsOwnerGuard`) untuk memastikan hanya author asli dari sebuah `Post` atau `Comment` yang diizinkan untuk mengubah (PUT) atau menghapusnya (DELETE). Logic otorisasi ini dipisahkan dari Service sehingga Service tetap bersih dari logic validasi hak akses HTTP.

---

## 🔗 Relasi Entitas (Database Schema)

Aplikasi ini menggunakan tiga entitas utama yang saling terhubung di PostgreSQL:

```mermaid
erDiagram
    USERS ||--o{ POSTS : "authors"
    USERS ||--o{ COMMENTS : "authors"
    POSTS ||--o{ COMMENTS : "has"
```

* **User ↔ Post (One-to-Many)**: Seorang User (Author) dapat menulis banyak Post. Menghapus User akan menghapus seluruh Post miliknya secara otomatis (*Cascade Delete*).
* **Post ↔ Comment (One-to-Many)**: Satu Post dapat memiliki banyak Comment di bawahnya. Menghapus Post akan secara otomatis menghapus semua Comment di dalam Post tersebut.
* **User ↔ Comment (One-to-Many)**: Seorang User dapat menulis banyak Comment pada berbagai Post.

---

##  Tech Stack & Spesifikasi

* **Framework**: NestJS (v11)
* **Bahasa Pemrograman**: TypeScript
* **Database**: PostgreSQL (v14+)
* **ORM**: TypeORM
* **Autentikasi**: Passport JWT (`@nestjs/jwt` & `@nestjs/passport`)
* **Validasi Input**: `class-validator` & `class-transformer` (Strict validation menggunakan global pipe)
* **Pengujian**: Jest & Supertest

---

##  Langkah Instalasi & Cara Menjalankan

### 1. Prasyarat
Pastikan Anda sudah menginstal:
* Node.js (v18 atau lebih baru)
* PostgreSQL
* npm (paket manajer bawaan Node.js)

### 2. Kloning Repositori & Instal Dependensi
```bash
git clone <url-repositori-anda>
cd blog-api
npm install
```

### 3. Setup Environment Variables (`.env`)
Salin file `.env.example` menjadi `.env` di root folder:
```bash
cp .env.example .env
```

Sesuaikan konfigurasi koneksi database Anda di file `.env`:
```env
# Database Development
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=password_postgres_anda
DB_NAME=blog_api

# Kunci JWT
JWT_SECRET=rahasia-super-kuat-jwt-anda
JWT_EXPIRES_IN=7d

# Database khusus untuk Pengujian E2E (E2E Testing)
TEST_DB_HOST=localhost
TEST_DB_PORT=5432
TEST_DB_USERNAME=postgres
DB_PASSWORD=password_postgres_anda
TEST_DB_NAME=blog_api_test
```

### 4. Membuat Database di PostgreSQL
Masuk ke PostgreSQL CLI atau tool GUI (seperti pgAdmin / DBeaver) lalu buat database berikut:
```sql
CREATE DATABASE blog_api;
CREATE DATABASE blog_api_test;
```

### 5. Menjalankan Aplikasi
Aplikasi menggunakan fitur sinkronisasi otomatis dari TypeORM (`synchronize: true` di mode dev) sehingga tabel akan langsung dibuat secara otomatis saat aplikasi berjalan.

* **Mode Development (Hot Reloading)**:
  ```bash
  npm run start:dev
  ```
  Aplikasi akan berjalan di: `http://localhost:3000/api`

* **Mode Produksi**:
  ```bash
  npm run build
  ```
  ```bash
  npm run start:prod
  ```

---

## Menjalankan Pengujian (Testing)

### Pengujian E2E (End-to-End Test)
Pengujian E2E digunakan untuk memastikan alur registrasi, login, proteksi JWT, dan pembuatan artikel berjalan dengan benar.

**Keunggulan Sistem E2E Kami**:
Aplikasi telah dikonfigurasi secara dinamis pada [src/app.module.ts](file:///d:/toni/blog-api/src/app.module.ts). Saat Anda menjalankan perintah E2E, aplikasi akan **otomatis** mendeteksi lingkungan `test` dan beralih menggunakan database `blog_api_test` tanpa Anda perlu mengubah kode atau berkomentar/uncomment konfigurasi apa pun secara manual.

Untuk menjalankan E2E test, gunakan perintah berikut:
```bash
npm run test:e2e
```

---

## Dokumentasi Endpoint API

Semua route API menggunakan prefix `/api`.

### 1. Autentikasi (Auth)
| Method | Endpoint | Proteksi JWT | Deskripsi |
| :--- | :--- | :---: | :--- |
| `POST` | `/api/auth/register` |  | Pendaftaran akun baru. |
| `POST` | `/api/auth/login` |  | Login akun, mengembalikan `access_token` JWT. |
| `GET` | `/api/auth/profile` |  | Mengambil detail profil user yang sedang login. |

### 2. Artikel (Posts)
| Method | Endpoint | Proteksi JWT | Deskripsi |
| :--- | :--- | :---: | :--- |
| `GET` | `/api/posts` |  | Mengambil seluruh daftar post. |
| `GET` | `/api/posts/:id` |  | Mengambil detail post berdasarkan ID (termasuk daftar komentarnya). |
| `POST` | `/api/posts` |  | Membuat post baru (Otomatis menjadi milik user yang login). |
| `PUT` | `/api/posts/:id` |  Owner Only | Mengubah post (Hanya bisa dilakukan oleh pembuat post tersebut). |
| `DELETE` | `/api/posts/:id` | Owner Only | Menghapus post (Hanya bisa dilakukan oleh pembuat post tersebut). |

### 3. Komentar (Comments) - Routing Bersarang (/posts/:postId/comments)
| Method | Endpoint | Proteksi JWT | Deskripsi |
| :--- | :--- | :---: | :--- |
| `GET` | `/api/posts/:postId/comments` |  | Mengambil seluruh komentar di bawah post tertentu. |
| `POST` | `/api/posts/:postId/comments` |  | Menambahkan komentar baru ke post tertentu. |
| `DELETE` | `/api/posts/:postId/comments/:commentId` |  Owner Only | Menghapus komentar (Hanya bisa dilakukan oleh pembuat komentar tersebut). |

---

## Pengujian Via Postman

Di dalam root project ini, terdapat file [blog-api.postman-collection.json](file:///d:/toni/blog-api/blog-api.postman-collection.json).

**Langkah Menggunakannya**:
1. Buka aplikasi **Postman Desktop**.
2. Klik tombol **Import** di bagian kiri atas.
3. Seret dan taruh (*drag & drop*) file `blog-api.postman-collection.json`.
4. Koleksi request API siap digunakan.
5. Jalankan sesuai urutan folder untuk simulasi skenario terbaik (Register -> Login -> Save Token -> CRUD Posts -> CRUD Comments).