# Eksekusi

Aksi yang mengubah data atau mengirim pesan (F04). Hanya boleh dijalankan setelah persetujuan diperiksa di server.

| Fungsi | Berkas | Kegunaan |
|---|---|---|
| `refreshOrderCard` | `cards.ts` | Panggil sebelum menampilkan kartu yang masih terbuka. Mengembalikan isi terbaru dan `revision` |
| `editOrderCard`, `approveCard`, `rejectCard` | `cards.ts` | "Ubah pesanan", "Setujui", "Tolak & tutup". Kirim `revision` saat menyetujui |
| `getOrderReplyDraft`, `sendOrderReply` | `replies.ts` | Draf dan pengiriman "Balasan untuk pelanggan" |
| `recordDelivery` | `messages.ts` | Hasil pengiriman dari kanal. Masa berlaku penawaran dimulai di sini |
| `previewOrderChange`, `changeSalesOrder`, `setDeliveryStatus` | `orders.ts` | Ubah, batalkan, dan kirim pesanan |
| `createPromotion`, `updatePromotion`, `approvePromotion`, `rejectPromotion`, `restorePromotion`, `resendPromotion`, `answerPromotion`, `listPromotions` | `promotions.ts` | Menu Promosi dan jawaban pelanggan |
| `setPromotionConsent` | `promotions.ts` | Izin promosi. "Jangan kirim promo lagi" cukup memanggil ini |
| `createProduct`, `addStock`, `editProduct` | `products.ts` | "Tambah produk" dan "Ubah produk" |
| `ordersToCsv` | `order-csv.ts` | Ekspor CSV dari hasil `listOrders` |

Setiap fungsi menerima `ctx` (`workspaceId` dan `companyId`) dari sesi, bukan dari masukan pengguna. Kesalahan yang dapat ditampilkan berupa `AppError` dengan `code` dan `status` HTTP.

Pesan web langsung berstatus `SENT`. Pesan WhatsApp tetap `PENDING` sampai kanalnya memanggil `recordDelivery`.

Tes persetujuan bersamaan memerlukan PostgreSQL asli:

```bash
TEST_DATABASE_URL=postgresql://pesantara:pesantara@localhost:5432/pesantara_test npm test
```
