# Stok dan harga

Aturan F02 dan F03 dalam kode biasa, tanpa LLM. Setiap aturan harga dan stok harus memiliki tes.

Modul ini boleh dipakai `src/agents`. Tidak ada fungsi di sini yang mengubah stok, membuat pesanan, atau mengirim pesan.

| Fungsi | Berkas | Kegunaan |
|---|---|---|
| `checkStockAndPrice` | `quote.ts` | Stok bebas, harga, diskon, dan peringatan untuk baris pesanan |
| `getOldStockCandidates` | `old-stock.ts` | Stok lama yang boleh ditawarkan. Tanpa `customerId`: untuk pemeriksaan promosi. Dengan `customerId`: untuk balasan pesanan |
| `getPurchaseHistory` | `history.ts` | Riwayat pembelian beberapa toko |
| `saveCard`, `saveProposedPromotion` | `drafts.ts` | Menyimpan draf agen. Semua angka dihitung ulang oleh kode |
| `listItems` | `items.ts` | Daftar barang untuk menu Stok |
| `listOrders`, `summarizeOrders` | `order-list.ts` | Daftar pesanan dan ringkasan per toko |
| `listCustomers`, `getCustomerDetail` | `customers.ts` | Daftar dan rincian toko untuk menu Pelanggan |
