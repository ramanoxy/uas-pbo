# Janti Park QR Ordering — Figma Design System & High-Fidelity Screens Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.
>
> **Mandatory Figma Prerequisite Skills:** Before calling `create_new_file`, load `figma-create-new-file`. Before calling `use_figma`, load `figma-use` (plus `figma-generate-library` for Tasks 1–2 and `figma-generate-design` for Tasks 3–6).

**Goal:** Build a complete, FE-ready Figma file containing the Fresh Park & Water Minimalist Design System (Variables, Text Styles, Reusable Components) and Static High-Fidelity Screens for both Buyer Mobile Web (`390×844px`) and Seller Dashboard (`1280×800px`) for Janti Park Klaten's QR warung ordering app.

**Architecture:** One structured Figma file divided into 3 pages: `01 Foundations & Components` (tokens + reusable component library), `02 Buyer Mobile Web (390px)` (7 mobile screens covering menu, item notes, checkout, QRIS/Cash payment, expired state, and live receipt tracker), and `03 Seller Dashboard (1280px)` (4 desktop screens + 2 secondary frames for menu CRUD modal and printable table QR card). All screens instantiate components and bind to color/spacing variables from Page 1 for effortless Frontend hand-off.

**Tech Stack:** Figma MCP (`create_new_file`, `use_figma`, `get_screenshot`), Figma Variables & Auto-Layout, Plus Jakarta Sans typography, Lucide-style vector icons.

**Spec:** [2026-12-27-janti-park-figma-design.md](file:///d:/Collage/Semester%203/PBO/UAS%20-%20PBO/docs/superpowers/specs/2026-12-27-janti-park-figma-design.md)

## Global Constraints

- Visual Direction: **Fresh Park & Water Minimalist** — pure white surfaces (`#FFFFFF`), soft aqua/mist secondary surface (`#F2FAFA`), fresh Teal/Aqua primary (`#0D9488` / `#0F766E`), Warm Coral CTA accent (`#F97316` / `#EA580C`) & Sun Yellow highlight (`#FACC15`), Charcoal text (`#0F172A`), Slate muted text (`#475569`), WCAG AA+ contrast for bright outdoor glare.
- Typography: **Plus Jakarta Sans**; minimum `16px` body text on Buyer Mobile Web; clear bold tabular numerals for prices (`Rp 45.000`).
- Touch Targets & Dual-Generation Accessibility: Minimum `44 × 44px` tap targets on mobile; all critical icons paired with text labels; zero hidden gestures.
- PBO Class Alignment: `Meja` (auto `Kosong`/`Terisi`), `Menu` (stock toggle), `Pesanan` (1 Seller card = 1 order, no buyer name input), `DetailPesanan` (qty + notes), `PembayaranKasir` (1-click `Konfirmasi Lunas`), `PembayaranQRIS` (dynamic QR + timer).
- Payment Gate: **Pay-first** for `Bayar di Kasir` — `Terima & Masak` is visually locked/disabled until `Konfirmasi Lunas` is clicked.
- Deliverable Mode: **Static High-Fidelity Screens + Component Library** (no prototype wiring).

## Review Focus

- **Outdoor sunlight legibility:** White text on Teal/Coral buttons and muted labels on Soft Mist surfaces must maintain WCAG AA+ contrast (never pale pastel text on white).
- **Long Indonesian menu names & customer notes:** Menu cards and Seller order cards must handle multi-line item names (`Gurame Bakar Madu Pedas`) and long notes (`Sambal dipisah, jangan pakai kecap, es batu sedikit`) without clipping or overlapping prices/buttons.
- **Pay-first visual clarity on Seller Order Cards:** A cashier at lunch rush must distinguish `Belum Bayar` (needs `Konfirmasi Lunas`, `Terima & Masak` disabled) from `Baru (Lunas)` (QRIS paid, ready to cook) in under 2 seconds.
- **Zero-login buyer recovery:** Buyer Menu header must visibly include the `Pesanan Saya` shortcut pill so visitors know where to find their active receipt if they navigate away.
- **Sold-out item clarity:** Disabled/Habis menu items on Buyer Mobile must be unmistakably unorderable (dimmed photo, `Habis` badge, no active `+` button) while keeping layout alignment intact.

---

### Task 1: Create Figma File, Page Structure & Design Tokens

**Target:** New Figma Design file `"Janti Park — Sistem Pemesanan Warung QR"`  
**Page:** `01 Foundations & Components` (plus empty pages `02 Buyer Mobile Web (390px)` and `03 Seller Dashboard (1280px)`)

**Interfaces:**
- Consumes: None (initial setup)
- Produces:
  - `fileKey` (Figma file key for all subsequent tasks)
  - Page IDs: `page_foundations`, `page_buyer`, `page_seller`
  - Variable Collection `Colors`: `primary/teal-600` (`#0D9488`), `primary/teal-700` (`#0F766E`), `primary/teal-50` (`#F0FDFA`), `accent/coral-500` (`#F97316`), `accent/coral-600` (`#EA580C`), `accent/yellow-400` (`#FACC15`), `surface/white` (`#FFFFFF`), `surface/mist` (`#F4F9F9`), `surface/border` (`#E2E8F0`), `text/primary` (`#0F172A`), `text/secondary` (`#475569`), `text/inverse` (`#FFFFFF`), `status/success-bg` (`#DCFCE7`), `status/success-text` (`#166534`), `status/warning-bg` (`#FEF3C7`), `status/warning-text` (`#92400E`), `status/info-bg` (`#CCFBF1`), `status/info-text` (`#115E59`), `status/danger-bg` (`#FEE2E2`), `status/danger-text` (`#991B1B`).
  - Variable Collection `Spacing & Radius`: `space/4`, `space/8`, `space/12`, `space/16`, `space/20`, `space/24`, `space/32`, `radius/8`, `radius/12`, `radius/16`, `radius/full`.
  - Text Styles (`Plus Jakarta Sans`): `Display/28 Bold`, `Heading/22 Bold`, `Heading/18 SemiBold`, `Body/16 Regular`, `Body/16 SemiBold`, `Label/14 Medium`, `Caption/12 Medium`.

- [ ] **Step 1: Load prerequisite Figma skills (`figma-create-new-file`, `figma-use`, `figma-generate-library`)**
- [ ] **Step 2: Create the new Figma Design file**
  Call `create_new_file` with `fileName: "Janti Park — Sistem Pemesanan Warung QR"`, `editorType: "design"`. Record the returned `fileKey`.
- [ ] **Step 3: Create pages, Variable Collections, and Text Styles via `use_figma`**
  Rename the default page to `01 Foundations & Components`, create `02 Buyer Mobile Web (390px)` and `03 Seller Dashboard (1280px)`, create all `Colors` and `Spacing & Radius` variables, and create the 7 `Plus Jakarta Sans` Text Styles. Return JSON summary of created IDs.
- [ ] **Step 4: Build the Foundations Documentation Frame on `01 Foundations & Components`**
  Create an auto-layout frame `Foundations / Tokens` (`1440px` wide) displaying labeled Color Swatches (with hex + contrast notes), Typography Scale samples, and Radius/Spacing visual bars.
- [ ] **Step 5: Verify visually via `get_screenshot`**
  Capture `Foundations / Tokens` and confirm all colors, text styles, and outdoor contrast pairings render cleanly with no missing fonts or clipping.

---

### Task 2: Build Core Reusable Component Library

**Target:** `01 Foundations & Components`  
**Interfaces:**
- Consumes: `fileKey`, `page_foundations`, `Colors` & `Spacing & Radius` variables, Text Styles from Task 1.
- Produces: Reusable Figma Components / Component Sets with exact names and IDs:
  - `Button` (variants: `Primary/Coral`, `Primary/Teal`, `Secondary`, `Ghost`, `Danger`, `Disabled`; sizes: `lg` 48px, `md` 40px)
  - `QuantityStepper` (variants: `AddOnly`, `Expanded` with `- 1 +`, min 44px height)
  - `StatusBadge` (variants: `Lunas QRIS`, `Bayar di Kasir`, `Baru (Lunas)`, `Dimasak`, `Siap Diantar`, `Selesai`, `Habis`, `Dibatalkan`)
  - `QuickNoteChip` (variants: `Default`, `Selected`)
  - `BuyerMenuCard` (variants: `Active`, `InCart`, `SoldOut` — tested with long 2-line Indonesian dish name)
  - `StickyCartBar` (`358px` wide mobile floating CTA bar)
  - `SellerOrderCard` (variants: `BelumBayar` with `Konfirmasi Lunas` + `Batalkan` + locked `Terima & Masak`; `BaruLunas` with `Terima & Masak`; `Dimasak` with `Siap Antar`; `SiapAntar` with `Selesai` — tested with multi-line customer notes)
  - `SellerSidebar` (`240px` wide fixed desktop nav with 4 items: `Orderan Masuk`, `Menu & Stok`, `Meja & QR`, `Rekap Harian`)
  - `TableQRCard` (variants: `Kosong`, `Terisi` with QR block, `Cetak QR`, `Unduh`)

- [ ] **Step 1: Build atomic components (`Button`, `QuantityStepper`, `StatusBadge`, `QuickNoteChip`) via `use_figma`**
  Place in a structured Auto-Layout section `Components / Primitives` below `Foundations / Tokens`, binding all fills, strokes, padding, and radii to Task 1 variables.
- [ ] **Step 2: Build composite Buyer & Seller components (`BuyerMenuCard`, `StickyCartBar`, `SellerOrderCard`, `SellerSidebar`, `TableQRCard`) via `use_figma`**
  Place in `Components / Patterns` next to Primitives, using instances of Step 1 primitives. Ensure `BuyerMenuCard` and `SellerOrderCard` use `FILL`/`HUG` auto-layout so long Indonesian dish names and notes wrap cleanly without overlapping prices or buttons.
- [ ] **Step 3: Verify Component Library via `get_screenshot`**
  Capture `Components / Primitives` and `Components / Patterns`. Verify: `BelumBayar` card clearly locks `Terima & Masak`, `SoldOut` card clearly dims photo and hides `+`, and all badges/buttons have high contrast. Fix any layout issues immediately.

---

### Task 3: Build Buyer Mobile Web — Ordering Flow (`02 Buyer Mobile Web (390px)`)

**Target:** `02 Buyer Mobile Web (390px)`  
**Interfaces:**
- Consumes: `fileKey`, `page_buyer`, Variables, Text Styles, and Buyer components (`Button`, `QuantityStepper`, `QuickNoteChip`, `BuyerMenuCard`, `StickyCartBar`) from Tasks 1–2.
- Produces: 3 High-Fidelity Mobile Frames (`390 × 844px`, spaced `64px` apart horizontally):
  1. `Buyer / Menu`
  2. `Buyer / Item Bottom Sheet`
  3. `Buyer / Checkout`

- [ ] **Step 1: Load `figma-generate-design` skill for screen assembly guidance**
- [ ] **Step 2: Create `Buyer / Menu` (`390 × 844px`) via `use_figma`**
  Include: Teal header (`Gazebo 05 • Janti Park` + `Pesanan Saya (1)` pill shortcut), search input (`Cari ikan bakar, minuman...`), horizontal category pills (`Semua` active, `Olahan Ikan`, `Lauk`, `Minuman`, `Camilan`), realistic Janti Park menu cards (`Gurame Bakar Madu Pedas` Rp 45.000 `InCart` qty 1, `Nila Goreng Kremes` Rp 28.000 `Active`, `Es Jeruk Segar` Rp 8.000 `InCart` qty 2, `Cah Kangkung Terasi` Rp 16.000 `SoldOut`/`Habis`), and `StickyCartBar` (`3 item • Rp 61.000` → `Lihat Pesanan →`).
- [ ] **Step 3: Create `Buyer / Item Bottom Sheet` (`390 × 844px`) via `use_figma`**
  Dimmed Menu screen backdrop + rounded top bottom sheet (`radius/16`): large food visual placeholder, `Gurame Bakar Madu Pedas`, short description, `Rp 45.000`, large `QuantityStepper` (`1`), **Quick-Note Chips** (`Pedas` selected, `Sedang`, `Tidak Pedas`, `Sambal Pisah` selected, `Tanpa Lalapan`), free-text note field (`Contoh: sambal dipisah, jangan terlalu gosong`), and full-width Coral CTA `Tambah ke Pesanan • Rp 45.000`.
- [ ] **Step 4: Create `Buyer / Checkout` (`390 × 844px`) via `use_figma`**
  Top bar (`← Kembali` + `Konfirmasi Pesanan`), Soft Mist table banner (`Pesanan untuk Gazebo 05 — Tanpa perlu login`), itemized list showing notes & edit/delete icons (no customer name field), price summary (`Total Tagihan: Rp 61.000`), 2 large radio payment cards (`QRIS — Bayar Langsung via HP` selected with Teal border + `Bayar di Kasir — Tunai, tunjukkan kode ke kasir`), and bottom CTA `Buat Pesanan • Rp 61.000`.
- [ ] **Step 5: Verify all 3 frames via `get_screenshot`**
  Inspect each frame for 16px+ legibility, 44px tap targets, `Pesanan Saya` visibility, `Habis` clarity, and clean text wrapping.

---

### Task 4: Build Buyer Mobile Web — Payment & Live Receipt (`02 Buyer Mobile Web (390px)`)

**Target:** `02 Buyer Mobile Web (390px)` (placed to the right of Task 3 frames, `64px` gap)  
**Interfaces:**
- Consumes: `fileKey`, `page_buyer`, Variables, Text Styles, `Button`, `StatusBadge` from Tasks 1–2.
- Produces: 4 High-Fidelity Mobile Frames (`390 × 844px`):
  1. `Buyer / Payment QRIS`
  2. `Buyer / Payment QRIS Expired`
  3. `Buyer / Payment Cash`
  4. `Buyer / Order Status & Receipt`

- [ ] **Step 1: Create `Buyer / Payment QRIS` & `Buyer / Payment QRIS Expired` via `use_figma`**
  - `Payment QRIS`: Header `Pembayaran QRIS`, table & order ref (`Gazebo 05 • #JP-042`), prominent total (`Rp 61.000`), crisp white QRIS card with vector QR grid + countdown pill (`Berlaku 09:42`), helper text, secondary `Simpan Gambar QR` & primary Teal `Cek Status Pembayaran` buttons.
  - `Payment QRIS Expired`: Dimmed QR card with `QRIS Kedaluwarsa` warning badge, calm explanation text, and primary Coral CTA `Buat Kode QR Baru` + secondary `Ubah ke Bayar di Kasir`.
- [ ] **Step 2: Create `Buyer / Payment Cash` via `use_figma`**
  Header `Bayar di Kasir`, high-contrast centered ticket card showing huge Order Code **`JP-042`**, `Gazebo 05`, total **`Rp 61.000`**, clear amber info callout (`Tunjukkan kode ini ke kasir untuk membayar. Pesanan akan langsung dimasak setelah pembayaran dikonfirmasi.`), and button `Lihat Status Pesanan`.
- [ ] **Step 3: Create `Buyer / Order Status & Receipt` via `use_figma`**
  Header `Status Pesanan`, visual 4-step vertical/horizontal progress tracker (`Menunggu Konfirmasi` done → `Sedang Diproses` active Teal pulse → `Siap Diantar` pending → `Selesai` pending), clean Digital Receipt card (`#JP-042`, `Gazebo 05`, `12:15 WIB`, `Lunas QRIS` badge, itemized list + notes, `Total Rp 61.000`), and bottom CTA `Pesan Menu Lain`.
- [ ] **Step 4: Verify all 4 frames via `get_screenshot`**
  Inspect contrast of `JP-042` code, QRIS expired callout, and 4-step tracker clarity.

---

### Task 5: Build Seller Dashboard — Orders Grid & Menu/Stock (`03 Seller Dashboard (1280px)`)

**Target:** `03 Seller Dashboard (1280px)`  
**Interfaces:**
- Consumes: `fileKey`, `page_seller`, Variables, Text Styles, `SellerSidebar`, `SellerOrderCard`, `StatusBadge`, `Button` from Tasks 1–2.
- Produces: 2 Desktop Frames (`1280 × 800px`) + 1 Overlay Modal Frame (`480 × 620px`):
  1. `Seller / Orders Grid`
  2. `Seller / Menu Management`
  3. `Seller / Modal Tambah Edit Menu`

- [ ] **Step 1: Create `Seller / Orders Grid` (`1280 × 800px`) via `use_figma`**
  Left `SellerSidebar` (`Orderan Masuk` active), top bar (`Orderan Masuk` + live date/time + warung status pill), 4 summary stat chips (`3 Baru Lunas`, `2 Belum Bayar`, `4 Dimasak`, `1 Siap Antar`), 6 filter tabs (`Semua (10)` active, `Baru (Lunas)`, `Belum Bayar`, `Dimasak`, `Siap Antar`, `Selesai`), and a 3-column grid of 6 `SellerOrderCard` instances demonstrating every state:
  - `Gazebo 05 • #JP-042` (`Belum Bayar` / `Bayar di Kasir` — prominent `Konfirmasi Lunas` + `Batalkan` + locked `Terima & Masak`)
  - `Meja 02 • #JP-041` (`Baru (Lunas)` / `Lunas QRIS` — active Teal `Terima & Masak`)
  - `Gazebo 03 • #JP-040` (`Dimasak` — long customer note highlighted in Soft Amber + `Siap Antar`)
  - `Meja 01 • #JP-039` (`Siap Antar` — `Selesai`)
  - Plus 2 additional cards showing multi-order from the same gazebo (`Gazebo 05 • #JP-038`) so 1-card-per-order behavior is unmistakable.
- [ ] **Step 2: Create `Seller / Menu Management` (`1280 × 800px`) & `Seller / Modal Tambah Edit Menu` (`480 × 620px`) via `use_figma`**
  - `Menu Management`: `SellerSidebar` (`Menu & Stok` active), header with `+ Tambah Menu` Coral CTA, search + category filter pills, clean table/card rows (thumbnail, name, category badge, price, edit icon button, prominent `Stok Tersedia` toggle switch — showing 4 ON items and 1 OFF `Habis` item like `Cah Kangkung Terasi`).
  - `Modal Tambah Edit Menu`: Placed `64px` right of Menu Management — fields for `Nama Menu`, `Kategori` dropdown, `Harga (Rp)`, `Foto Menu` upload box, `Stok Tersedia` toggle, and `Batal` / `Simpan Menu` buttons.
- [ ] **Step 3: Verify all 3 frames via `get_screenshot`**
  Confirm 2-second scannability between `Belum Bayar` and `Baru (Lunas)`, clean multi-line note wrapping, and clear ON/OFF stock toggle contrast.

---

### Task 6: Build Seller Dashboard — Tables/QR & Daily Recap (`03 Seller Dashboard (1280px)`)

**Target:** `03 Seller Dashboard (1280px)` (placed below or beside Task 5 frames with clean `80px` spacing)  
**Interfaces:**
- Consumes: `fileKey`, `page_seller`, Variables, Text Styles, `SellerSidebar`, `TableQRCard`, `StatusBadge`, `Button` from Tasks 1–2.
- Produces: 2 Desktop Frames (`1280 × 800px`) + 1 Printable Card Frame (`420 × 600px`):
  1. `Seller / Tables & QR`
  2. `Seller / Preview Cetak QR Meja`
  3. `Seller / Daily Recap`

- [ ] **Step 1: Create `Seller / Tables & QR` (`1280 × 800px`) & `Seller / Preview Cetak QR Meja` (`420 × 600px`) via `use_figma`**
  - `Tables & QR`: `SellerSidebar` (`Meja & QR` active), header with `+ Tambah Meja/Gazebo` CTA, filter (`Semua`, `Meja`, `Gazebo`), 4-column grid of 8 `TableQRCard` instances (`Meja 01`–`Meja 04`, `Gazebo 01`–`Gazebo 04` / `Gazebo 05`) showing auto `Terisi` / `Kosong` badges, QR preview, `Cetak QR`, and `Unduh`.
  - `Preview Cetak QR Meja`: Clean printable table-tent card (`420 × 600px`) with Teal header (`Warung Kuliner Janti Park`), huge bold `GAZEBO 05`, centered QR frame, and 3 clear steps (`1. Scan QR dengan kamera HP`, `2. Pilih menu & bayar (QRIS / Kasir)`, `3. Pesanan diantar ke gazebo`).
- [ ] **Step 2: Create `Seller / Daily Recap` (`1280 × 800px`) via `use_figma`**
  `SellerSidebar` (`Rekap Harian` active), header with date selector (`Hari Ini • 27 Des 2026`), 4 KPI cards (`Total Pesanan: 42`, `Total Pemasukan: Rp 2.485.000`, `Tunai (Kasir): Rp 940.000`, `QRIS: Rp 1.545.000`), and a clean daily transaction table (`ID Pesanan`, `Waktu`, `Meja/Gazebo`, `Metode Bayar`, `Status`, `Total`) with 6 realistic rows matching the order IDs from Task 5.
- [ ] **Step 3: Verify all 3 frames via `get_screenshot` & run final cross-page audit**
  Capture all 3 frames and verify consistency of typography, Teal/Coral/Mist palette, and PBO entity naming across all 3 Figma pages. Report the final Figma file URL to the user.
