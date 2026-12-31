# Pesantara

Aplikasi web yang mengubah pesanan dari chat bebas menjadi draf yang dapat diperiksa dan disetujui staf penjualan. Dibuat untuk Tech League 2026, cabang Software Development.

Status: kerangka proyek. Fitur utama belum dibuat.

## Teknologi

Next.js, TypeScript, PostgreSQL, Drizzle ORM, Zod, Tailwind CSS, dan Vitest. Versi tepatnya ada di `package-lock.json`.

## Menjalankan di komputer

Perlu Node.js 22 atau lebih baru, dan Docker Desktop untuk basis data lokal.

1. Pasang dependensi: `npm install`
2. Salin `.env.example` menjadi `.env.local`
3. Nyalakan basis data: `npm run db:up`
4. Jalankan aplikasi: `npm run dev`

Aplikasi terbuka di http://localhost:3000. Buka http://localhost:3000/api/health untuk memastikan basis data tersambung.

Tanpa Docker, isi `DATABASE_URL` di `.env.local` dengan alamat PostgreSQL lain dan lewati langkah 3.

## Perintah

| Perintah | Kegunaan |
|---|---|
| `npm run lint` | Memeriksa gaya kode dan batas antarmodul |
| `npm run typecheck` | Memeriksa tipe TypeScript |
| `npm test` | Menjalankan tes otomatis |
| `npm run build` | Membuat versi produksi |
| `npm run db:generate` | Membuat migrasi dari `src/db/schema.ts` |
| `npm run db:migrate` | Menjalankan migrasi |

## Struktur

| Folder | Isi |
|---|---|
| `src/app` | Layar dan API |
| `src/agents` | Agen AI dan tool-nya |
| `src/pricing` | Aturan stok dan harga |
| `src/execution` | Aksi setelah persetujuan |
| `src/db` | Skema dan koneksi basis data |
| `src/lib` | Kode bersama |
| `docs` | Spesifikasi produk |

## Dokumen

- [Spesifikasi, bahasa Indonesia](docs/2026-12-31-pesantara-design.id.md)
- [Specification, English](docs/2026-12-31-pesantara-design.en.md)
