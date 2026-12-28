# Design Document: Sistem Pemesanan Warung QR — Janti Park Klaten (Figma UI/UX & Design System)

**Date:** 2026-12-27  
**Project:** Proyek UAS Pemrograman Berorientasi Objek (PBO) — Tiga Serangkai University  
**Role:** Frontend & UI/UX Design (Figma → FE Implementation)

---

## 1. Intent & Why

Di area warung kuliner **Janti Park Klaten**, pemesanan makanan dan minuman masih dilakukan secara manual (antre di depan warung atau menunggu petugas mencatat ke meja/gazebo). Saat jam makan siang dan suasana ramai, antrean cepat menumpuk dan pesanan rawan tertukar antar meja.

Sistem ini menyelesaikan masalah tersebut lewat **web pemesanan berbasis scan QR Code di meja/gazebo** tanpa perlu menginstal aplikasi atau login. Karena Janti Park adalah tempat wisata keluarga (*family place*), desain antarmuka harus menjembatani dua kelompok pengguna utama: **Gen Z** (yang menyukai tampilan modern, bersih, dan interaktif) dan **orang tua / keluarga** (yang membutuhkan keterbacaan tinggi, alur lurus tanpa bingung, dan tombol yang jelas).

**Definisi Sukses:** Pengunjung dari berbagai usia dapat memesan dengan mudah dan nyaman langsung dari gazebo/meja, sementara kasir/dapur dapat memantau dan memproses orderan per meja dengan cepat tanpa salah antar.

---

## 2. Goals, Non-Goals, & Anti-Goals

### Goals
- **Zero-friction buyer flow:** Scan QR → langsung masuk daftar menu dengan identitas meja/gazebo otomatis, tanpa login/registrasi.
- **Dual-generation usability:** Minimalist dan interaktif untuk Gen Z, namun tetap lega, kontras tinggi (aman dibaca di area outdoor/gazebo terang), dan *self-explanatory* untuk orang tua.
- **Rush-hour clarity for sellers:** Dashboard kasir/dapur menampilkan orderan per meja/gazebo secara rapi dengan status bayar & progres masak yang langsung terlihat sekilas.
- **FE-ready Design System:** Menggunakan Figma Variables dan komponen *reusable* agar proses *coding* Frontend nanti cepat, konsisten, dan mudah dirawat.
- **Selaras dengan rancangan PBO:** Seluruh tampilan dan aksi memetakan kelas di laporan UAS (`Meja`, `Menu`, `Pesanan`, `DetailPesanan`, `Pembayaran` → `PembayaranKasir` & `PembayaranQRIS`).

### Non-Goals
- Aplikasi native Android/iOS (fokus 100% Web: Mobile Web untuk Pembeli, Tablet/Desktop Web untuk Penjual).
- Fitur login pembeli, akun pelanggan, voucher, atau sistem poin/loyalitas.
- Multi-tenant / banyak warung (fokus satu warung kuliner Janti Park).
- Implementasi backend/API payment gateway sungguhan pada tahap desain Figma (Figma hanya mencakup UI state & alur interaktifnya).

### Anti-Goals (Hal yang membuat desain dianggap gagal)
- Teks kecil, kontras rendah, atau warna pastel terlalu pudar sehingga susah dibaca orang tua di bawah sinar matahari outdoor.
- Navigasi tersembunyi (*gesture* aneh, ikon tanpa label jelas) yang membingungkan pengunjung awam.
- Dashboard kasir yang terlalu padat/rumit sehingga memperlambat operasional saat jam makan siang.
- Tampilan yang terlalu "dingin/klinis" sampai makanan tidak terlihat menggugah selera.

---

## 3. Constraints & Decisions

### Keputusan Pengguna (User-Decided)
- **Aesthetic & Feel:** Minimalist + interaktif, cocok untuk Gen Z sekaligus nyaman bagi orang tua (*family place*).
- **Arah Visual:** **Opsi 2 — Fresh Park & Water Minimalist** (latar putih bersih, aksen utama Teal/Aqua segar khas wisata air/taman, aksen pendukung Kuning/Koral untuk CTA & highlight, dengan foto makanan yang kuat sebagai *focal point*).
- **Layout Utama Dashboard Penjual (Orderan Masuk):** **Opsi 1 — Grid Kartu per Meja + Filter Tab Status**.
- **Aturan Pembayaran Kasir (Payment Gate):** **Bayar dulu baru dimasak** — pesanan *Bayar di Kasir* wajib dikonfirmasi lunas oleh kasir (`Konfirmasi Lunas`) sebelum dapur dapat mengklik `Terima & Masak` (tombol proses dapur dalam kondisi *disabled/locked* selama belum lunas).
- **Pendekatan & Output Figma:** **Approach A — Design System First + Static High-Fidelity Screens** (fokus pada Variables, Component Library, dan layar High-Fidelity untuk panduan *hand-off* FE, tanpa wiring Clickable Prototype).

### Technical, PBO & UX Calls (Builder Calls)
- **Viewport standar:** Mobile Web Pembeli `390 × 844px`; Dashboard Penjual Desktop/Tablet `1280 × 800px`.
- **Aksesibilitas outdoor & orang tua:** Ukuran teks body minimal `16px` pada mobile, area sentuh tombol minimal `44 × 44px`, kontras teks memenuhi WCAG AA+, dan ikon penting selalu didampingi label teks.
- **Persistensi pesanan tanpa login:** Layar Pembeli menyediakan tombol pintasan **"Pesanan Saya"** di header (mengandalkan `localStorage` browser saat implementasi FE) yang menampilkan daftar/status pesanan aktif agar pembeli tetap bisa melihat struk jika tab tidak sengaja tertutup.
- **Pemetaan kelas PBO (dari PDF UAS):**
  - `Pesanan`: 1 kartu order di Dashboard Penjual = 1 transaksi `Pesanan` (dengan badge nomor Meja/Gazebo besar + ID Pesanan misal `#JP-042`), tanpa input nama pembeli di Checkout agar *zero-friction*.
  - `PembayaranKasir`: konfirmasi pelunasan menggunakan tombol 1-klik `Konfirmasi Lunas` (tanpa kalkulator uang kembalian).
  - `Meja`: status meja (`Kosong` / `Terisi`) diturunkan otomatis dari ada/tidaknya order aktif pada meja tersebut.
- **Penanganan QRIS Kedaluwarsa & Pembatalan:** Layar QRIS mendukung state *Kedaluwarsa* (dengan CTA `Buat QR Baru`), dan kartu order `Belum Bayar` di Dashboard Penjual menyediakan aksi `Batalkan`.
- **Layar Sekunder Penjual:** Menyertakan frame modal `+ Tambah / Edit Menu` dan frame `Preview Cetak QR Meja` di halaman `03 Seller Dashboard`. Tidak ada layar *Seller Login* untuk scope demo UAS (perangkat kasir diasumsikan sudah aktif).
- **File Figma:** Membuat file Figma baru secara otomatis saat tahap eksekusi (kecuali pengguna memberikan tautan file existing).

---

## 4. Approaches Considered

| Approach | Deskripsi | Trade-off | Status |
| :--- | :--- | :--- | :--- |
| **Approach A: Design System First + High-Fidelity Screens** | Membangun 1 file Figma dengan 3 halaman terstruktur (`01 Foundations & Components`, `02 Buyer Mobile Web`, `03 Seller Dashboard`) menggunakan Variables & komponen reusable. | Butuh waktu awal untuk membangun komponen sebelum merakit layar. | **Dipilih** — Mempercepat *hand-off* ke kode FE dan rapi untuk presentasi UAS. |
| **Approach B: Direct High-Fidelity Screens** | Langsung membuat semua layar tanpa halaman Variables/Component Library formal. | Cepat di awal, tetapi sulit direvisi serentak dan kurang rapi untuk *hand-off* FE. | Ditolak |
| **Approach C: Low-Fidelity Wireframe First** | Membuat wireframe abu-abu dulu baru dipoles visual. | Kerja dua kali padahal spesifikasi fitur di PDF sudah jelas. | Ditolak |

---

## 5. Architecture & Screen Specification (Figma)

File Figma akan disusun menjadi **3 halaman**:

### Page 1: `01 Foundations & Components`
- **Color Variables (Fresh Park & Water Minimalist):**
  - Primary: Teal/Aqua segar (header, tab aktif, link, elemen fokus).
  - Accent: Coral / Warm Yellow (CTA utama seperti "Pesan Sekarang" / sticky cart, badge penting, indikator *appetite appeal*).
  - Surface: Pure White (`#FFFFFF`) & Soft Mist/Aqua-tinted surface untuk kartu/background sekunder.
  - Text: Charcoal gelap untuk teks utama, Slate untuk teks sekunder.
  - Semantic Status: Hijau (Lunas / Selesai), Amber/Kuning (Menunggu Bayar / Dimasak), Biru/Teal (Siap Diantar), Merah/Abu (Habis / Dibatalkan).
- **Typography Scale:** Menggunakan font sans-serif modern yang bersih & ramah dibaca (proposal: **Plus Jakarta Sans**), dengan skala tegas untuk judul, harga, dan label.
- **Spacing & Radius:** Grid 4px/8px, corner radius lembut (`12px–16px`) untuk kesan ramah & modern.
- **Core Reusable Components:**
  - Buttons (Primary, Secondary, Ghost, Icon, Quantity Stepper `- 1 +`)
  - Status Badges (`Lunas QRIS`, `Bayar di Kasir`, `Dimasak`, `Siap Diantar`, `Selesai`, `Habis`)
  - Quick-Note Chips (`Pedas`, `Sedang`, `Tidak Pedas`, `Es Pisah`, `Tanpa Sambal`)
  - Buyer Menu Card (Active & Sold-Out variants)
  - Sticky Cart Bar
  - Seller Order Card (grouped by Table/Gazebo)
  - Seller Sidebar Navigation & Table QR Card

### Page 2: `02 Buyer Mobile Web (390px)`
1. **Menu Utama (`Buyer / Menu`)**
   - Header Teal berisi identitas lokasi otomatis dari QR (contoh: `Gazebo 05 • Janti Park`) + tombol pintasan `Pesanan Saya`.
   - Search bar sederhana + pill filter kategori horizontal: *Semua, Olahan Ikan, Lauk Pendamping, Minuman, Camilan*.
   - Daftar kartu menu dengan foto besar & menggugah selera, nama menu, harga jelas, state *Habis* (nonaktif), serta tombol `+` / stepper `[- 1 +]`.
   - Sticky bottom cart bar (muncul saat keranjang terisi): jumlah item, total harga, dan tombol `Lihat Pesanan →`.
2. **Detail Menu & Catatan (`Buyer / Item Bottom Sheet`)**
   - Overlay bottom sheet menampilkan foto menu besar, deskripsi singkat, harga, stepper porsi besar, **Quick-Note Chips** (tap 1x tanpa mengetik), kolom catatan bebas opsional, dan CTA `Tambah ke Pesanan • Rp XX.XXX`.
3. **Checkout & Pilih Pembayaran (`Buyer / Checkout`)**
   - Banner konfirmasi meja/gazebo (`Pesanan untuk Gazebo 05`).
   - Daftar item pesanan lengkap dengan catatan & tombol ubah/hapus.
   - Ringkasan total tagihan.
   - Pilihan metode pembayaran berupa 2 kartu besar yang jelas:
     - **QRIS (Bayar Langsung via HP)** — otomatis terkonfirmasi.
     - **Bayar di Kasir (Tunai)** — tunjukkan kode pesanan ke kasir.
   - CTA utama `Buat Pesanan`.
4. **Halaman Pembayaran — 2 State (`Buyer / Payment QRIS` & `Buyer / Payment Cash`)**
   - *State QRIS:* Kartu kode QRIS dinamis sesuai total tagihan, nominal besar, countdown timer, tombol bantuan "Simpan QR / Cek Status".
   - *State Bayar di Kasir:* Kartu kode pesanan besar & kontras tinggi (contoh: `JP-042`), total tagihan, instruksi singkat menuju kasir.
5. **Status Pesanan & Struk Digital (`Buyer / Order Status & Receipt`)**
   - Progress stepper visual 4 tahap: `Menunggu Konfirmasi` → `Sedang Diproses` → `Siap Diantar` → `Selesai`.
   - Kartu struk digital berisi ID Pesanan, Nomor Meja/Gazebo, waktu pesan, rincian item + catatan, metode & status bayar, dan total.
   - Tombol `Pesan Menu Lain`.

### Page 3: `03 Seller Dashboard (1280px)`
Menggunakan **Left Sidebar Navigation** tetap (4 menu: *Orderan Masuk*, *Menu & Stok*, *Meja & QR*, *Rekap Harian*) + area konten utama yang lega.

1. **Orderan Masuk (`Seller / Orders Grid`)**
   - Ringkasan cepat di atas (*Order Baru*, *Menunggu Bayar Kasir*, *Sedang Dimasak*, *Siap Antar*).
   - Filter tab status (6 tab): `Semua`, `Baru (Lunas)`, `Belum Bayar`, `Dimasak`, `Siap Antar`, `Selesai`.
   - **Grid Kartu per Pesanan** (3 kolom, ditandai badge nomor Meja/Gazebo besar + ID Pesanan misal `Gazebo 05 • #JP-042`): menampilkan waktu masuk, badge pembayaran (`Lunas QRIS` atau `Bayar di Kasir`), rincian item + highlight catatan pembeli, total tagihan, serta tombol aksi cepat:
     - Untuk `Belum Bayar` (*Bayar di Kasir*): tombol utama `Konfirmasi Lunas` (1-klik) + opsi `Batalkan`, sementara tombol `Terima & Masak` dalam state *locked/disabled*.
     - Untuk `Baru (Lunas)` (QRIS lunas atau Kasir sudah dikonfirmasi): tombol progres dapur 1-klik (`Terima & Masak` → `Siap Antar` → `Selesai`).
2. **Kelola Menu & Stok (`Seller / Menu Management`)**
   - Search bar, filter kategori, dan tombol utama `+ Tambah Menu`.
   - Daftar menu (thumbnail, nama, kategori, harga, tombol edit harga/detail) dengan **toggle switch Stok Tersedia** yang mencolok untuk mematikan sementara menu habis agar langsung hilang/nonaktif di layar pembeli.
   - Disertai frame overlay modal **`+ Tambah / Edit Menu`** (nama, kategori, harga, upload foto, toggle stok).
3. **Daftar Meja & QR Code (`Seller / Tables & QR`)**
   - Tombol `+ Tambah Meja/Gazebo`.
   - Grid kartu per meja/gazebo (`Meja 01`, `Meja 02`, `Gazebo 05`, dst.) menampilkan preview QR Code, status meja otomatis (`Kosong` / `Terisi`), serta tombol `Cetak QR` dan `Unduh`.
   - Disertai frame **`Preview Cetak QR Meja`** (kartu siap cetak untuk ditaruh di meja/gazebo).
4. **Rekap Penjualan Harian (`Seller / Daily Recap`)**
   - Pemilih tanggal (default: *Hari Ini*).
   - 4 KPI cards: `Total Pesanan`, `Total Pemasukan`, `Pemasukan Tunai (Kasir)`, dan `Pemasukan QRIS`.
   - Tabel riwayat transaksi harian (ID Pesanan, Waktu, Meja/Gazebo, Metode Bayar, Status, Total).

---

## 6. Left to the Builder

Hal-hal berikut diserahkan ke eksekutor saat tahap implementasi di Figma:
- Nilai kode warna hex presisi dalam palet *Fresh Park & Water Minimalist* (selama memenuhi kontras WCAG AA+).
- Data dummy menu kuliner khas Janti Park (misal: Gurame Bakar, Nila Goreng, Cah Kangkung, Es Jeruk, Tempe Mendoan) beserta gambar/placeholder visual menu yang proporsional.
- Detail *spacing*, *shadow elevation*, dan pemilihan set ikon (misal Lucide/Phosphor rounded).
- Pembuatan file Figma baru apabila pengguna belum menyediakan tautan file Figma yang sudah ada.
