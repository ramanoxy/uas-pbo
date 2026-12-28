# Janti Park — Sistem Pemesanan Warung Berbasis QR Code

Proyek UAS **Pemrograman Berorientasi Objek (PBO)** — Tiga Serangkai University (Surakarta).  
Aplikasi web pemesanan kuliner berbasis scan QR Code di meja/gazebo **Janti Park Klaten**, dibangun menggunakan **Nuxt 4**, **Tailwind CSS v4**, dan **TypeScript OOP**.

## Fitur Utama

### 1. Antarmuka Pembeli (`/order/[tableSlug]`)
- **Zero-Login via Scan QR:** Langsung membawa identitas meja/gazebo otomatis (misal `/order/gazebo-05`).
- **Editorial Menu Grid (2 Kolom):** Tema *Biru Muda + Warm Cream* ramah Gen Z & orang tua, filter kategori + sub-kategori, status stok (`Tersedia` / `Habis`), dan *sticky cart bar*.
- **Detail Menu & Catatan Cepat:** Piring *hero* bulat, stepper `− 1 +`, *Quick-Note Chips* (`Pedas`, `Sambal Pisah`, `Es Pisah`, dst.), dan catatan bebas.
- **Checkout & Pembayaran:** Pilihan **QRIS Dinamis** (dengan countdown timer + state kedaluwarsa) dan **Bayar di Kasir** (kode pesanan besar `JP-XXX`, *pay-first* sebelum dimasak).
- **Live Order Tracker & Struk Digital:** Stepper 4 tahap (`Menunggu Konfirmasi` → `Sedang Diproses` → `Siap Diantar` → `Selesai`), tersimpan di `localStorage` untuk pemulihan tanpa login.

### 2. Antarmuka Penjual / Kasir & Dapur (`/seller/...`)
- **Orderan Masuk (`/seller/orders`):** Grid kartu 1 kartu = 1 `Pesanan`, 6 tab filter status, dan aturan *pay-first* (tombol `Terima & Masak` terkunci sampai kasir klik `Konfirmasi Lunas`).
- **Kelola Menu & Stok (`/seller/menu`):** Tambah/edit menu dan toggle `Stok Tersedia` ON/OFF yang langsung sinkron ke layar pembeli.
- **Daftar Meja & QR Code (`/seller/tables`):** Status otomatis `Kosong`/`Terisi`, tambah meja/gazebo baru, preview kartu siap cetak, dan unduh QR Code.
- **Rekap Penjualan Harian (`/seller/recap`):** Ringkasan 4 KPI (Total Pesanan, Total Pemasukan, Tunai Kasir, QRIS) + tabel riwayat transaksi harian.

## Arsitektur Kelas PBO (`app/models/`)
- `Meja` (`idMeja`, `nomorMeja`, `kodeQR`, `status`, `generateQR()`, `getInfoMeja()`)
- `Menu` (`idMenu`, `nama`, `kategori`, `harga`, `stokTersedia`, `ubahHarga()`, `ubahStok()`)
- `DetailPesanan` (`menu`, `jumlah`, `catatan`, `subtotal`, `hitungSubtotal()`)
- `Pesanan` (`idPesanan`, `meja`, `daftarItem`, `total`, `status`, `tambahItem()`, `hitungTotal()`, `ubahStatus()`)
- `Pembayaran` (kelas induk abstrak) → **`PembayaranKasir`** & **`PembayaranQRIS`** (*inheritance & polymorphism* lewat `prosesBayar()` dan `verifikasiStatus()`)

## Menjalankan Proyek

```bash
npm install
npm run dev
```

Buka di browser:
- **Landing / Demo Hub:** `http://localhost:3000/`
- **Buyer (Gazebo 05):** `http://localhost:3000/order/gazebo-05`
- **Seller Dashboard:** `http://localhost:3000/seller/orders`

> **Tips Demo UAS:** Buka `/order/gazebo-05` dan `/seller/orders` di dua tab berdampingan — pesanan baru, konfirmasi kasir, update status masak, dan toggle stok tersinkronisasi *real-time* via `localStorage`!

## Dokumentasi Desain
- Figma: [Janti Park — Sistem Pemesanan Warung QR](https://www.figma.com/design/hOFaWw0SXsrbmQOPZfU8Xx)
- Design Spec: `docs/superpowers/specs/2026-12-27-janti-park-figma-design.md`
- Implementation Plan: `docs/superpowers/plans/2026-12-27-janti-park-figma-design.md`
