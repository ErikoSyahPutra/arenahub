# 🚀 PANDUAN DEPLOYMENT VERCEL & KONFIGURASI CUSTOM DOMAIN / SUBDOMAIN
**Project**: SewaTempat (ArenaHub)  
**Main Domain**: `erikosyah.my.id`  
**Main Project Subdomain**: `arenahub.erikosyah.my.id`  
**Dynamic Subdomain (Tenant)**: `[slug].erikosyah.my.id` atau `[slug].arenahub.erikosyah.my.id` (misalnya `gor-arena-harapan.erikosyah.my.id`)

Dokumen ini berisi panduan lengkap langkah-demi-langkah mulai dari proses deployment Next.js ke Vercel, menghubungkan custom domain dan subdomain, mengatur DNS records, serta penjelasan konfigurasi routing subdomain di dalam kode proyek.

---

## 📋 Daftar Isi
1. [Persiapan Awal (Prerequisites)](#1-persiapan-awal-prerequisites)
2. [Langkah 1: Deploy Proyek Next.js ke Vercel](#2-langkah-1-deploy-proyek-nextjs-ke-vercel)
3. [Langkah 2: Menghubungkan Custom Domain & Subdomain di Vercel](#3-langkah-2-menghubungkan-custom-domain--subdomain-di-vercel)
4. [Langkah 3: Konfigurasi DNS Records di Domain Provider (Cloudflare / Registrar)](#4-langkah-3-konfigurasi-dns-records-di-domain-provider-cloudflare--registrar)
5. [Langkah 4: Konfigurasi Kode di Dalam Website (Subdomain Routing Settings)](#5-langkah-4-konfigurasi-kode-di-dalam-website-subdomain-routing-settings)
6. [Langkah 5: Pengujian dan Pengembangan Lokal (Local Development Testing)](#6-langkah-5-pengujian-dan-pengembangan-lokal-local-development-testing)

---

### 1. Persiapan Awal (Prerequisites)
Sebelum memulai, pastikan Anda memiliki:
*   Akun **GitHub** (atau GitLab/Bitbucket) tempat kode Next.js Anda disimpan.
*   Akun **Vercel** (bisa didaftarkan menggunakan akun GitHub).
*   Akses ke panel **Domain Registrar / DNS Manager** (tempat Anda membeli domain `erikosyah.my.id`, misal: Cloudflare, Rumahweb, Niagahoster, Domainesia, dll.) untuk mengatur DNS.

---

### 2. Langkah 1: Deploy Proyek Next.js ke Vercel
1.  **Push Kode ke GitHub**:
    Pastikan folder `client` Next.js Anda sudah di-push ke repositori Git online Anda.
2.  **Masuk ke Dashboard Vercel**:
    Buka [Vercel Dashboard](https://vercel.com/dashboard) dan login menggunakan akun GitHub Anda.
3.  **Import Project**:
    *   Klik tombol **"Add New..."** lalu pilih **"Project"**.
    *   Cari repositori proyek Anda (`SewaTempat`) dan klik **"Import"**.
4.  **Konfigurasi Pengaturan Project**:
    *   **Root Directory**: Karena struktur proyek Anda memiliki folder `client` dan `server`, atur **Root Directory** ke `client` (klik Edit di samping Root Directory, lalu pilih folder `client`).
    *   **Framework Preset**: Vercel akan otomatis mendeteksi **Next.js**.
    *   **Build & Development Settings**: Biarkan default (`npm run build`, `npm run dev`, dll.).
    *   **Environment Variables**:
        Tambahkan environment variables yang dibutuhkan untuk Next.js (bisa disalin dari file `client/.env.local` atau `.env.local.example`):
        *   `NEXT_PUBLIC_API_URL`: Isi dengan URL backend server production Anda (misal `https://api.erikosyah.my.id` atau URL backend server Anda).
5.  **Deploy**:
    Klik tombol **"Deploy"**. Tunggu beberapa menit hingga proses build selesai. Setelah selesai, Vercel akan memberikan domain default seperti `nama-project.vercel.app`.

---

### 3. Langkah 2: Menghubungkan Custom Domain & Subdomain di Vercel
Agar aplikasi Anda dapat diakses melalui domain `erikosyah.my.id` dan subdomain `arenahub.erikosyah.my.id`, lakukan pengaturan berikut:

1.  Di Vercel dashboard, pilih proyek Anda.
2.  Pergi ke tab **Settings** -> pilih menu **Domains** di sidebar kiri.
3.  **Tambahkan Apex Domain (`erikosyah.my.id`)**:
    *   Ketik `erikosyah.my.id` pada input box.
    *   Klik **"Add"**.
    *   Vercel akan merekomendasikan untuk menambahkan `www.erikosyah.my.id` juga dan me-redirect `erikosyah.my.id` ke `www` (atau sebaliknya). Silakan pilih opsi redirect default yang disarankan.
4.  **Tambahkan Subdomain Proyek (`arenahub.erikosyah.my.id`)**:
    *   Ketik `arenahub.erikosyah.my.id` pada input box.
    *   Klik **"Add"**. (Tanpa redirect, biarkan berdiri sendiri).
5.  **Tambahkan Wildcard Subdomain (`*.erikosyah.my.id` atau `*.arenahub.erikosyah.my.id`)**:
    *   *Penting*: Jika Anda ingin membuat sistem tenant/penyewa di mana mereka mendapatkan subdomain sendiri secara dinamis (misalnya `gor-harapan.erikosyah.my.id` atau `gor-harapan.arenahub.erikosyah.my.id`), Anda harus mendaftarkan domain wildcard di Vercel.
    *   Ketik `*.erikosyah.my.id` atau `*.arenahub.erikosyah.my.id` (tergantung di mana Anda ingin subdomain dinamis berada).
    *   Klik **"Add"**.

---

### 4. Langkah 3: Konfigurasi DNS Records di Domain Provider
Setelah menambahkan domain di Vercel, statusnya akan berstatus **"Invalid Configuration"**. Ini karena Anda perlu mengarahkan DNS record dari domain provider Anda ke server Vercel.

Buka panel DNS Manager domain provider Anda (misalnya Cloudflare, Rumahweb, dll.) dan tambahkan record berikut:

| Tipe (Type) | Nama (Name) | Target / Value | Keterangan |
| :--- | :--- | :--- | :--- |
| **A** | `@` | `76.76.21.21` | Mengarahkan domain utama `erikosyah.my.id` ke Vercel |
| **CNAME** | `www` | `cname.vercel-dns.com.` | Mengarahkan `www.erikosyah.my.id` |
| **CNAME** | `arenahub` | `cname.vercel-dns.com.` | Mengarahkan `arenahub.erikosyah.my.id` |
| **CNAME** | `*` | `cname.vercel-dns.com.` | Wildcard untuk `[slug].erikosyah.my.id` |
| **CNAME** | `*.arenahub` | `cname.vercel-dns.com.` | Wildcard untuk `[slug].arenahub.erikosyah.my.id` |

> [!NOTE]
> *   Jika Anda menggunakan **Cloudflare**, pastikan status Proxy (awan oranye) dimatikan (**DNS Only** / awan abu-abu) untuk subdomain wildcard (`*` dan `*.arenahub`), karena Cloudflare Free plan tidak mendukung proxy wildcard secara langsung kecuali dikonfigurasi secara khusus.
> *   Vercel akan secara otomatis memperbarui status domain menjadi valid (warna hijau) dan menerbitkan sertifikat SSL gratis (HTTPS) dalam beberapa menit setelah DNS tersinkronisasi.

---

### 5. Langkah 4: Konfigurasi Kode di Dalam Website (Subdomain Routing Settings)
Agar subdomain (tenant) di-route ke halaman yang sesuai, Anda menggunakan fitur **Middleware** di Next.js. Di proyek Anda, file [middleware.js](file:///E:/ZedProject/SewaTempat/client/src/middleware.js) bertugas melakukan deteksi dan rewrite URL di latar belakang.

Berikut adalah penjelasan dan langkah penyesuaian kode agar berjalan lancar di production:

#### A. Penyesuaian `mainDomains` di `middleware.js`
Buka file [middleware.js](file:///E:/ZedProject/SewaTempat/client/src/middleware.js) dan pastikan daftar domain utama Anda sudah terdaftar agar tidak dianggap sebagai subdomain tenant:

```javascript
// client/src/middleware.js
const mainDomains = [
  'localhost:3000', 
  'localhost:3001', 
  'www.localhost:3000', 
  'arenahub.com', 
  'www.arenahub.com',
  'erikosyah.my.id',
  'www.erikosyah.my.id',
  'arenahub.erikosyah.my.id',
  'www.arenahub.erikosyah.my.id'
];
```

#### B. Logika Deteksi Subdomain
Saat seseorang mengunjungi `gor-arena-harapan.erikosyah.my.id`:
1.  **Middleware Mendeteksi Hostname**:
    ```javascript
    const hostname = req.headers.get('host') || 'localhost:3000';
    ```
    Nilai `hostname` akan menjadi `"gor-arena-harapan.erikosyah.my.id"`.
2.  **Pengecekan Apakah Domain Utama**:
    Karena `"gor-arena-harapan.erikosyah.my.id"` tidak ada dalam array `mainDomains`, middleware tahu ini adalah subdomain tenant.
3.  **Mengambil Slug**:
    ```javascript
    const slug = hostname.split('.')[0];
    ```
    Maka `slug` yang didapatkan adalah `"gor-arena-harapan"`.
4.  **Rewrite Latar Belakang**:
    Middleware menulis ulang (rewrite) URL ke dynamic folder `/t/[slug]`:
    ```javascript
    return NextResponse.rewrite(new URL(`/t/${slug}${url.pathname}`, req.url));
    ```
    *   Pengguna tetap melihat URL `gor-arena-harapan.erikosyah.my.id/` di browser mereka.
    *   Namun, Next.js menyajikan konten dari halaman di file [page.jsx](file:///E:/ZedProject/SewaTempat/client/src/app/t/[slug]/page.jsx).

#### C. Penyesuaian Link Antar Halaman
Di dalam file [page.jsx](file:///E:/ZedProject/SewaTempat/client/src/app/t/[slug]/page.jsx) baris 47-50, terdapat hardcoded link ke localhost:
```jsx
<Link 
  href={`http://localhost:3000/fields/${tenant.fields?.[0]?.id || ''}`} 
  ...
>
```
**Perbaikan Terbaik**:
Ubah link tersebut agar menggunakan relative path atau dinamis berdasarkan domain yang aktif.
*   Jika link tersebut mengarah ke halaman pemesanan di domain utama (`arenahub.erikosyah.my.id`), Anda sebaiknya menggunakan variabel environment:
    ```jsx
    const mainUrl = process.env.NEXT_PUBLIC_MAIN_URL || 'http://localhost:3000';
    ...
    href={`${mainUrl}/fields/${tenant.fields?.[0]?.id || ''}`}
    ```
    Di Vercel settings, atur `NEXT_PUBLIC_MAIN_URL` ke `https://arenahub.erikosyah.my.id`.

---

### 6. Langkah 5: Pengujian dan Pengembangan Lokal (Local Development Testing)
Untuk melakukan pengujian subdomain di komputer lokal sebelum dideploy:

#### Cara A: Menggunakan file `hosts` komputer Anda (Sangat direkomendasikan)
1.  Buka file `hosts` di OS Windows Anda di path `C:\Windows\System32\drivers\etc\hosts` (Buka dengan Notepad dijalankan sebagai Administrator).
2.  Tambahkan baris berikut di bagian bawah:
    ```text
    127.0.0.1 arenahub.localhost
    127.0.0.1 gor-harapan.localhost
    ```
3.  Simpan file tersebut.
4.  Sekarang Anda bisa mengakses `http://gor-harapan.localhost:3000` di browser Anda, dan aplikasi akan mendeteksi subdomain `gor-harapan`.

#### Cara B: Menggunakan domain localtest.me
Anda juga dapat menggunakan layanan DNS mapping gratis seperti `localtest.me` (semua subdomain mengarah ke `127.0.0.1`):
*   Tambahkan domain lokal tersebut ke daftar `mainDomains` di `middleware.js` jika diperlukan untuk testing.
*   Akses lewat: `http://gor-harapan.localtest.me:3000`.
