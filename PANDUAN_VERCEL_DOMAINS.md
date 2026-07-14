# 🚀 PANDUAN DEPLOYMENT VERCEL & KONFIGURASI CUSTOM DOMAIN / SUBDOMAIN
**Project**: SewaTempat (ArenaHub)  
**Main Domain**: `erikosyah.my.id`  
**Main Project Subdomain**: `arenahub.erikosyah.my.id`  
**Dynamic Subdomain (Tenant)**: `[slug].erikosyah.my.id` atau `[slug].arenahub.erikosyah.my.id` (misalnya `gor-arena-harapan.erikosyah.my.id`)

Dokumen ini berisi panduan lengkap langkah-demi-langkah mulai dari proses deployment Next.js ke Vercel, menghubungkan custom domain dan subdomain, mengatur DNS records, serta penjelasan konfigurasi routing subdomain di dalam kode proyek.

---

## 📋 Daftar Isi
1. [Persiapan Awal (Prerequisites)](#1-persiapan-awal-prerequisites)
2. [Langkah 1: Deploy Proyek Next.js ke Vercel & Mengisi Environment Variables](#2-langkah-1-deploy-proyek-nextjs-ke-vercel--mengisi-environment-variables)
3. [Langkah 2: Menghubungkan Custom Domain & Subdomain di Vercel](#3-langkah-2-menghubungkan-custom-domain--subdomain-di-vercel)
4. [Langkah 3: Konfigurasi DNS Records di Domain Provider (Cloudflare / Registrar)](#4-langkah-3-konfigurasi-dns-records-di-domain-provider-cloudflare--registrar)
5. [Langkah 4: Konfigurasi Kode di Dalam Website (Subdomain Routing Settings)](#5-langkah-4-konfigurasi-kode-di-dalam-website-subdomain-routing-settings)
6. [Langkah 5: Pengujian dan Pengembangan Lokal (Local Development Testing)](#6-langkah-5-pengujian-dan-pengembangan-lokal-local-development-testing)
7. [💡 Catatan Penting: Deployment Tanpa Backend (Demo / Offline Mode)](#7--catatan-penting-deployment-tanpa-backend-demo--offline-mode)

---

### 1. Persiapan Awal (Prerequisites)
Sebelum memulai, pastikan Anda memiliki:
*   Akun **GitHub** tempat repositori [arenahub](https://github.com/ErikoSyahPutra/arenahub) disimpan.
*   Akun **Vercel** yang terhubung ke GitHub Anda.
*   Akses ke panel **Domain Registrar / DNS Manager** (tempat Anda membeli domain `erikosyah.my.id`, misal: Cloudflare, Rumahweb, Niagahoster, Domainesia, dll.) untuk mengatur DNS.

---

### 2. Langkah 1: Deploy Proyek Next.js ke Vercel & Mengisi Environment Variables
1.  **Masuk ke Dashboard Vercel**:
    Buka [Vercel Dashboard](https://vercel.com/dashboard) dan login menggunakan akun GitHub Anda.
2.  **Import Project**:
    *   Klik tombol **"Add New..."** lalu pilih **"Project"**.
    *   Cari repositori proyek Anda (`ErikoSyahPutra/arenahub`) dan klik **"Import"**.
3.  **Konfigurasi Pengaturan Project**:
    *   **Root Directory**: Karena struktur proyek Anda memiliki folder `client` dan `server`, atur **Root Directory** ke `client` (klik Edit di samping Root Directory, lalu pilih folder `client`).
    *   **Framework Preset**: Vercel akan otomatis mendeteksi **Next.js**.
    *   **Build & Development Settings**: Biarkan default (`npm run build`, `npm run dev`, dll.).
    *   **Environment Variables**:
        Tambahkan environment variables berikut (sangat penting agar routing domain dan subdomain dinamis berjalan lancar):
        
        | Key | Value | Keterangan |
        | :--- | :--- | :--- |
        | **`NEXT_PUBLIC_MAIN_URL`** | `https://arenahub.erikosyah.my.id` | Alamat utama website untuk redirect booking lapangan |
        | **`NEXT_PUBLIC_ROOT_DOMAIN`** | `erikosyah.my.id` | Domain dasar yang digunakan untuk struktur subdomain |
        | **`NEXT_PUBLIC_API_URL`** | *Kosongkan (Optional)* | Endpoint API backend. Jika tidak diisi, web otomatis berjalan di mode simulasi offline |

4.  **Deploy**:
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
5.  **Tambahkan Wildcard Subdomain (`*.erikosyah.my.id`)**:
    *   *Penting*: Digunakan agar tenant/penyewa mendapatkan subdomain dinamis (misalnya `gor-harapan.erikosyah.my.id`).
    *   Ketik `*.erikosyah.my.id` pada input box lalu klik **"Add"**.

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

> [!NOTE]
> *   Jika Anda menggunakan **Cloudflare**, pastikan status Proxy (awan oranye) dimatikan (**DNS Only** / awan abu-abu) untuk subdomain wildcard (`*`), karena Cloudflare Free plan tidak mendukung proxy wildcard secara langsung kecuali dikonfigurasi secara khusus.
> *   Vercel akan secara otomatis memvalidasi status domain (warna hijau) dan menerbitkan sertifikat SSL gratis (HTTPS) dalam beberapa menit setelah DNS tersinkronisasi.

---

### 5. Langkah 4: Konfigurasi Kode di Dalam Website (Subdomain Routing Settings)
Kode program Next.js Anda saat ini **sudah diperbarui secara otomatis** untuk mendukung integrasi dinamis ini. Berikut adalah penjelasan mekanisme yang sudah diterapkan:

#### A. Konfigurasi `mainDomains` di `middleware.js`
File [middleware.js](file:///E:/ZedProject/SewaTempat/client/src/middleware.js) bertugas melakukan deteksi dan rewrite URL di latar belakang. Daftar domain utama Anda sudah ditambahkan:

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
*Jika hostname permintaan ada di dalam daftar di atas, request akan dilayani seperti biasa. Jika tidak ada (misal `gor-harapan.erikosyah.my.id`), Next.js akan mendeteksi `gor-harapan` sebagai `slug` tenant dan melakukan rewrite internal ke path `/t/gor-harapan`.*

#### B. Penggunaan Environment Variables di Kode Program
*   **Tautan Booking Lapangan**: Pada berkas [page.jsx](file:///E:/ZedProject/SewaTempat/client/src/app/t/[slug]/page.jsx) di halaman landing tenant, tautan ke halaman booking tidak lagi hardcoded ke `localhost:3000`, melainkan menggunakan variabel `mainUrl` yang bersumber dari `NEXT_PUBLIC_MAIN_URL`.
*   **Tautan GOR & Website Builder**: Tautan antar halaman di dashboard dan halaman utama disesuaikan menggunakan kombinasi `NEXT_PUBLIC_ROOT_DOMAIN` agar secara cerdas menggunakan protokol `https://` di production dan `http://` saat berjalan di lokal.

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

---

### 💡 Catatan Penting: Deployment Tanpa Backend (Demo / Offline Mode)

Website frontend (Next.js) Anda **100% siap dijalankan tanpa server database maupun backend API eksternal**.

1.  **Cara Kerjanya**:
    *   Website menggunakan simulasi database berbasis **`localStorage`** di browser pengunjung yang dikelola oleh file **[api.js](file:///E:/ZedProject/SewaTempat/client/src/lib/api.js)**.
    *   Seluruh transaksi, pembuatan akun, booking, pembayaran (simulasi), dan pembuatan kustomisasi halaman tenant akan langsung disimpan di perangkat pengguna secara lokal.
2.  **Kelebihan**:
    *   Sangat hemat biaya karena Anda hanya perlu mendeploy Next.js ke Vercel secara gratis.
    *   Sangat cepat dimuat karena tidak memerlukan waktu tunggu respons dari database online.
    *   Sempurna untuk tujuan **Live Demo**, presentasi produk, maupun portofolio interaktif.
3.  **Batasan**:
    *   Data yang ditambahkan atau diubah bersifat mandiri per-perangkat. Perubahan yang Anda lakukan pada browser laptop Anda tidak akan terlihat oleh pengguna lain yang membukanya lewat perangkat HP mereka.
    *   Jika pengguna melakukan pembersihan histori/cache browser, data simulasi akan kembali ke kondisi semula.
