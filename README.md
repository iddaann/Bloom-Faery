# Lunea Bracelet Suite — Pencatatan Penjualan, Laba Rugi & Brand Marketplace 3D

Web app terintegrasi untuk usaha gelang meliputi:
1. **Welcome Page** & **Login / Register Page** (terintegrasi **Supabase Auth** + Mode Preview).
2. **Seller Dashboard (ShopNova-inspired)** dengan pencatatan penjualan & pengeluaran harian, grafik interaktif, alur laba rugi (HPP, beban operasional, laba bersih), jam real-time, pergantian buku harian otomatis pada pukul 00:00, serta penjelajahan arsip hari-hari sebelumnya.
3. **Brand Profile & Marketplace 3D (Rhode-inspired)** dengan **Three.js 3D Bracelet Studio** interaktif yang terhubung langsung ke pencatatan penjualan hari ini.
4. **Supabase Cloud & Realtime** (`supabase/schema.sql`) agar data tersimpan di PostgreSQL Cloud tanpa membebani memori internal browser.

## Struktur Folder

```text
├── .env.example                    # Template VITE_SUPABASE_URL & VITE_SUPABASE_ANON_KEY
├── supabase/
│   └── schema.sql                  # Skema tabel products, sales, expenses, newsletter + RLS + Realtime
└── src/
    ├── types/index.ts              # Definisi tipe TypeScript terpusat
    ├── lib/
    │   ├── supabase.ts             # Inisialisasi client Supabase & runtime config
    │   ├── formatters.ts           # Formatter IDR, tanggal lokal, jam real-time
    │   └── analytics.ts            # Kalkulasi Laba Rugi, rekap harian, funnel & grafik
    ├── data/seedData.ts            # Data awal katalog gelang & riwayat multi-hari
    ├── hooks/
    │   ├── useRealtimeClock.ts     # Jam real-time + deteksi pergantian hari otomatis
    │   └── useAppStore.tsx         # State global, Supabase Auth, Realtime & CRUD
    ├── components/
    │   ├── common/                 # StatusBadge, MiniSparkline, Modal
    │   ├── three/                  # Generator geometri gelang 3D & Canvas Three.js
    │   ├── layout/                 # Sidebar, TopHeader, DashboardShell
    │   ├── dashboard/              # KPI cards, SVG Chart, Donut, Channel bars, Funnel, Tables
    │   └── modals/                 # Modal Transaksi, Produk, Setup Supabase, Inspect 3D
    └── pages/                      # Welcome, Login, Dashboard, Penjualan, Pengeluaran, Laba Rugi, Produk, Brand 3D
```

## Cara Menjalankan & Menghubungkan Supabase

1. Jalankan `npm install` lalu `npm run dev`.
2. Buat project gratis di [supabase.com](https://supabase.com), buka **SQL Editor**, lalu jalankan isi file `supabase/schema.sql`.
3. Jalankan juga `supabase/role_access_migration.sql` untuk mengaktifkan role-based access dan RLS dashboard. Semua akun baru otomatis menjadi `user`; akun `user` hanya dapat mengakses Brand Profile/Marketplace dan mengirim pesanan. Role `admin` hanya dapat ditetapkan oleh pengelola Supabase melalui `auth.users.raw_app_meta_data` (contoh SQL tersedia sebagai komentar di file migrasi). Admin dapat mengakses dashboard dan marketplace dalam mode lihat-saja, tanpa fitur pembelian.
4. Untuk menjadikan akun sebagai admin, ganti email pada query promosi di bagian bawah `supabase/role_access_migration.sql`, lalu jalankan query tersebut di SQL Editor. Setelah itu logout dan login kembali agar JWT memuat role terbaru.
5. Salin `.env.example` menjadi `.env.local` dan isi `VITE_SUPABASE_URL` serta `VITE_SUPABASE_ANON_KEY` (atau masukkan langsung melalui tombol **Setup Supabase** di aplikasi).


## Koleksi Gelang Bloom Faery

Tiga desain khusus tersedia di katalog dan 3D Studio:
- **Fairy Tide** — pita/renda dusty pink dengan aksen mutiara.
- **Dottie** — gelang kain ivory dengan motif polkadot hitam.
- **Rose Blossom** — gelang dusty pink dengan bunga dan mutiara.

Model dibuat langsung di Three.js agar memakai renderer, rotasi, zoom, dan pencahayaan 3D yang sudah ada. Untuk project Supabase yang sudah berisi katalog, jalankan `supabase/add_bloom_faery_bracelets.sql` satu kali melalui SQL Editor agar tiga produk ikut muncul di katalog cloud.
