# Pesantara: Spesifikasi Produk

| | |
|---|---|
| Versi | 3 (draf, menunggu persetujuan tim); disesuaikan dengan desain UI dan keputusan tanggal 31 Desember |
| Tanggal | 31 Desember 2026 |
| Kompetisi | Tech League 2026, cabang Software Development |
| Batas perubahan kode | 6 Januari 2027, 23.59 WIB |
| Versi bahasa Inggris | `2026-12-31-pesantara-design.en.md` |
| Desain UI | https://claude.ai/artifact/Lhgh2tH6V2isoHMmN37Lc1 |

"Pesantara" adalah nama akhir produk, dipilih tim pada 31 Desember 2026. Butir bertanda **[Usulan]** dipilih oleh penyusun dokumen, bukan oleh tim, dan dapat diubah saat peninjauan. Jika kedua versi bahasa berbeda, perbaiki keduanya; tidak ada versi yang lebih berlaku daripada yang lain. Jika dokumen ini berbeda dari desain UI, anggap itu kesalahan dan perbaiki bagian yang keliru.

### Perubahan dari versi 2

| Topik | Versi 2 | Versi 3 |
|---|---|---|
| Cara mencoba aplikasi | Simulator *chat* terpisah | *Web chat* untuk toko, dengan mode demo (S02) |
| Persetujuan | Satu persetujuan mengunci stok dan mengirim balasan | Menyetujui pesanan dan membalas pelanggan adalah dua langkah terpisah (F04) |
| *Chat* yang bukan pesanan | Satu usulan balasan singkat | Label, draf jawaban dengan sumber datanya, dan penanganan langsung (F01) |
| Stok lama | Hanya penawaran di balasan pesanan | Juga promosi lewat WhatsApp, dengan status dan izin pelanggan (F03) |
| Setelah disetujui | Pesanan selesai | Status pengiriman, perubahan, dan pembatalan pesanan (F04) |
| Stok dan pelanggan | Hanya data | Punya layar sendiri; stok dapat ditambah dan dikoreksi (S07, S08) |
| Industri | Perlengkapan tidur dan suku cadang motor | Hanya perlengkapan tidur; ganti katalog dihapus (S05) |
| Istilah | Dilihat dan dihapus | Dilihat, ditambah, diubah, dan dihapus lewat Pengaturan (F05) |

### Perubahan setelah peninjauan 31 Desember

Keenam perbaikan ini berstatus **[Usulan]** sampai disetujui tim.

| Celah | Perbaikan |
|---|---|
| Semua pengunjung memakai data demo yang sama | Setiap pengunjung demo bekerja di salinan terpisah (S02, S05, bagian 9) |
| Akun sales tidak memiliki tabel | Tabel baru `sales_users` (S01, bagian 9) |
| Tidak ada yang memulai promosi usulan AI | Pemeriksaan harian dan tombol "Cari usulan" (F03 aturan 18–19) |
| `MERGED` tidak mungkin terjadi | Status dihapus; jawaban masuk ke permintaan yang terbuka (bagian 4) |
| Nasib penawaran yang tidak jadi dikirim tidak diatur | Penawaran baru berlaku setelah balasannya terkirim (F03 aturan 9) |
| Penambahan stok mengubah umur stok lama | Setiap kedatangan barang menjadi *batch* dengan tanggal sendiri (S07, bagian 9) |

## Daftar Isi

1. Masalah
2. Tujuan dan batasan
3. Pendekatan yang dipertimbangkan
4. Pengguna dan alur
5. Agen dan kendali manusia
6. Fitur utama (F01–F05)
7. Fitur pendukung (S01–S09)
8. Layar
9. Data
10. Ketentuan teknis
11. Pengujian dan ukuran keberhasilan
12. Jadwal dan batas pemotongan
13. Fitur bonus dan rencana lanjutan
14. Pemeriksaan terhadap guidebook
15. Hal yang belum diputuskan

## 1. Masalah

Distributor yang menjual melalui agen atau *reseller* sering menerima pesanan lewat *chat* bebas. Contohnya: "Mba, kirim sprei bunga biru 20, sama bedcover gelap 10". Akibatnya, muncul tiga masalah:

1. **Pesanan tidak jelas.** Staf penjualan harus menebak produknya, menanyakan ukuran yang belum disebut, lalu mengetik ulang pesanan.
2. **Pelanggan tidak mau pindah ke formulir atau aplikasi.** Pada kasus yang kami pelajari, pelanggan pernah diminta mengisi pesanan sendiri, tetapi tidak berhasil.
3. **Stok lama mengendap di gudang.** Tidak ada yang menawarkannya kepada pelanggan yang paling mungkin berminat.

Bukti masalah ini berasal dari wawancara dengan satu distributor perlengkapan tidur. Wawancara itu adalah studi kasus, bukan bukti bahwa semua distributor bekerja dengan cara yang sama.

**Pelanggan utama:** distributor grosir yang menerima pesanan berulang dari *reseller* lewat *chat*. **Pengguna utama:** staf penjualan atau admin pesanan di distributor tersebut.

## 2. Tujuan dan batasan

**Tujuan**

- Mengubah pesanan dari *chat* bebas menjadi draf yang dapat diperiksa dan disetujui staf penjualan.
- Menyiapkan jawaban atas pertanyaan pelanggan dari data di sistem.
- Mengurangi stok lama dengan menawarkannya kepada pelanggan yang paling mungkin berminat.
- Membiarkan agen merencanakan dan menyiapkan pekerjaan, sedangkan setiap keputusan yang mengikat tetap dibuat manusia.
- Mempelajari istilah produk tiap pelanggan dari koreksi staf penjualan.
- Berjalan stabil sebagai aplikasi web publik untuk penjurian dan *live demo*.

**Tidak termasuk dalam versi ini**

- WhatsApp untuk pelanggan asli dengan nomor milik perusahaan, pembacaan foto atau pesan suara, integrasi ERP perusahaan, prediksi permintaan, pencatatan pembayaran, lebih dari satu perusahaan atau katalog, dan aplikasi ponsel *native*. Aplikasi webnya tetap dapat dipakai di layar ponsel.

**Produk dianggap gagal jika**

- pesanan dibuat, diubah, atau dibatalkan, atau pesan tulisan AI dikirim, tanpa persetujuan manusia;
- LLM menghitung harga, nilai diskon, atau jumlah stok;
- produk hanya menjawab pertanyaan tanpa menjalankan aksi; atau
- ada anggota tim yang tidak dapat menjelaskan cara kerja bagiannya.

## 3. Pendekatan yang dipertimbangkan

| Pendekatan | Kelebihan | Kekurangan |
|---|---|---|
| **1. Agen koordinator memanggil agen spesialis sebagai *tool*, dengan *loop* pendek buatan sendiri (dipilih [Usulan])** | Agen benar-benar merencanakan dan menyesuaikan langkah; kodenya cukup kecil untuk dijelaskan | Batas dan penanganan kesalahan harus dibuat sendiri |
| 2. Urutan tetap di dalam kode, LLM hanya membaca pesan | Paling stabil dan murah | Kurang menunjukkan perencanaan dan otonomi yang diwajibkan guidebook |
| 3. *Framework* multiagen | Fitur jeda dan lanjut mungkin sudah tersedia | Lebih banyak yang harus dipelajari dalam satu minggu dan lebih sulit dijelaskan saat tanya jawab |

Tim telah memilih cakupannya: empat fitur inti ditambah *Learning Loop* sederhana. Versi 3 mempertahankan kelima fitur itu dan memperluas F01, F03, dan F04. *Demand Insight* masuk rencana lanjutan.

## 4. Pengguna dan alur

| Peran | Yang dapat dilakukan |
|---|---|
| Pelanggan: toko yang memesan dari distributor (fiktif) | *Chat* lewat WhatsApp atau *web chat*; menjawab promosi; melihat status pengiriman di *web chat* |
| Staf penjualan (sales) | Menangani *chat*; mengubah, menyetujui, atau menolak draf; membalas; mengelola pesanan, stok, promosi, dan istilah; mencatat izin promosi; mengekspor pesanan |

WhatsApp adalah kanal utama. *Web chat* untuk toko (S02) dibuat sebagai cadangan jika API WhatsApp tidak dapat disambungkan. *Web chat* juga menjadi cara juri mencoba aplikasi karena nomor uji Meta hanya dapat menjangkau ponsel yang terdaftar (S06).

Toko pemesan biasa disebut "agen". Agar tidak rancu, antarmuka menyebut perangkat lunaknya "AI", dengan satu pengecualian yang dipilih tim: tombol "Minta agent ulang". Dalam dokumen ini, "agen" selalu berarti agen AI, kecuali pada nama kanal "Web agen" dan tombol "Coba sebagai agen".

```mermaid
flowchart TD
    A[Pelanggan mengirim chat] --> B[Koordinator membaca dan memberi label]
    B -->|Pesanan| C[Pembaca Pesanan mencocokkan produk]
    B -->|Pertanyaan| Q[Ambil data, siapkan jawaban]
    B -->|Perlu ditangani langsung| M[Ditangani sales, tanpa draf AI]
    C -->|Tidak jelas| D[Kartu pertanyaan]
    C -->|Lengkap| E[Periksa stok dan harga]
    E --> F[Cari stok lama yang cocok]
    F --> G[Kartu pesanan]
    D --> H{Keputusan sales}
    Q --> H
    G --> H
    H -->|Ubah, atau minta agent ulang| H
    H -->|Tolak dan tutup| I[Ditutup, tidak ada pesan terkirim]
    H -->|Setujui pertanyaan atau jawaban| J[Pesan dikirim]
    J --> A
    H -->|Setujui pesanan| K[Kunci stok, buat pesanan]
    K --> R{Sales memeriksa balasan}
    R -->|Kirim| S[Balasan terkirim]
    K --> L[Ingat istilah yang dikonfirmasi]
    K --> T[Pengiriman: disiapkan, dikirim, diterima]
```

### Status permintaan

Satu pelanggan memiliki **satu *chat*** yang menyimpan seluruh riwayat. *Permintaan* adalah satu pekerjaan di dalam *chat* itu.

| Status | Tampil sebagai | Arti | Status berikutnya |
|---|---|---|---|
| `PROCESSING` | Sedang diproses | Agen sedang bekerja | `WAITING_APPROVAL`, `FAILED` |
| `WAITING_APPROVAL` | Perlu dicek | Kartu sudah siap, atau *chat* perlu ditangani langsung | `WAITING_CUSTOMER`, `COMPLETED`, `ANSWERED`, `NO_REPLY`, `REJECTED`, `PROCESSING` |
| `WAITING_CUSTOMER` | Menunggu balasan | Pertanyaan sudah dikirim kepada pelanggan | `PROCESSING` saat pelanggan membalas; `NO_REPLY` saat sales menekan "Tutup chat" |
| `COMPLETED` | Selesai | Pesanan sudah disetujui | Tidak ada; status pengiriman berlanjut pada pesanan |
| `ANSWERED` | Dijawab | Pertanyaan sudah dijawab; tidak ada pesanan | Tidak ada |
| `NO_REPLY` | Ditutup tanpa balasan **[Usulan]** | Ditutup tanpa mengirim apa pun | Tidak ada |
| `REJECTED` | Ditolak | Sales menolak draf, disertai alasan | Tidak ada |
| `FAILED` | Gagal diproses | Agen tidak dapat menyelesaikan pekerjaan | `PROCESSING` saat sales mencoba lagi |

Aturan:

1. Satu pelanggan paling banyak memiliki satu permintaan terbuka, sehingga paling banyak satu draf terbuka. `PROCESSING`, `WAITING_APPROVAL`, `WAITING_CUSTOMER`, dan `FAILED` masih terbuka; status lainnya sudah tertutup.
2. Pesan yang masuk saat ada permintaan terbuka digabungkan ke permintaan itu. Kartu yang menunggu ditandai "Usang" dan agen bekerja ulang dengan membaca seluruh percakapan. Ini juga berlaku untuk jawaban promosi.
3. Pesan yang masuk saat agen sedang bekerja tetap disimpan. Hasil proses yang sedang berjalan dibuang, lalu proses baru dimulai.
4. Pesan yang masuk saat tidak ada permintaan terbuka memulai permintaan baru. Jika pelanggan menulis "oke kirim 10" setelah pertanyaannya dijawab, permintaan baru memakai pesan sebelumnya untuk mengetahui barang yang dimaksud.
5. Pesan yang belum dibaca dihitung untuk setiap toko. Hitungannya hilang saat sales membuka *chat*. Angka di menu Chat adalah jumlah **toko** yang memiliki pesan belum dibaca.

## 5. Agen dan kendali manusia

### Peran agen

| Komponen | Jenis | Tugas |
|---|---|---|
| Koordinator | Agen LLM | Memberi label pesan, menyusun rencana, memanggil komponen lain, memutuskan untuk bertanya atau lanjut, dan membuat kartu |
| Pembaca Pesanan | Agen LLM | Mengubah *chat* menjadi produk, varian, dan jumlah; mencatat hal yang tidak jelas |
| Stok dan Harga | Kode biasa | Memeriksa stok, prioritas pelanggan, dan harga |
| Pencari Stok Lama | Agen LLM | Memilih penawaran dan promosi dari kandidat yang ditemukan kode; mengusulkan persentase diskon dan alasannya |

Stok dan Harga sengaja tidak dibuat sebagai agen LLM karena masukan yang sama harus selalu memberi hasil yang sama.

### Daftar *tool*

Nama *tool* adalah **[Usulan]** dan disamakan dengan catatan langkah di desain UI jika ada di sana.

| *Tool* | Dipakai oleh | Mengubah data? |
|---|---|---|
| `read_order` | Koordinator | Tidak; menjalankan Pembaca Pesanan |
| `search_catalog` | Pembaca Pesanan | Tidak |
| `find_learned_terms` | Pembaca Pesanan | Tidak |
| `check_stock_and_price` | Koordinator | Tidak |
| `get_facts` | Koordinator | Tidak; membaca stok, harga, status pesanan, atau info toko untuk menjawab pertanyaan |
| `find_offers` | Koordinator | Tidak; menjalankan Pencari Stok Lama |
| `get_old_stock_candidates` | Pencari Stok Lama | Tidak; untuk pemeriksaan promosi, mengembalikan semua toko dan barang yang diizinkan dalam satu pemanggilan |
| `get_purchase_history` | Pencari Stok Lama | Tidak; menerima beberapa toko dalam satu pemanggilan |
| `propose_question` | Koordinator | Hanya menyimpan kartu pertanyaan |
| `propose_order` | Koordinator | Hanya menyimpan kartu pesanan |
| `draft_reply` | Koordinator | Hanya menyimpan draf jawaban |
| `mark_manual` | Koordinator | Hanya memberi label "Perlu ditangani langsung" |
| `propose_promotion` | Pencari Stok Lama | Hanya menyimpan promosi berstatus Usulan |
| `lock_stock` | Eksekusi, setelah disetujui | **Ya** |
| `create_sales_order` | Eksekusi, setelah disetujui | **Ya** |
| `change_sales_order` | Eksekusi, setelah disetujui | **Ya**; juga membatalkan pesanan dan melepas stok |
| `send_chat_reply` | Eksekusi, setelah disetujui | **Ya** |
| `send_promotion` | Eksekusi, setelah disetujui | **Ya** |

### Gerbang persetujuan

1. Agen tidak pernah diberi kelima *tool* eksekusi. Agen hanya dapat menyiapkan kartu.
2. Setelah disetujui, *server* menjalankan aksi dan nilai yang persis tertera pada kartu. LLM tidak dipanggil lagi sehingga tidak dapat mengubah hal yang sudah disetujui.
3. Setiap pesan yang ditulis AI memerlukan persetujuan, termasuk pertanyaan, jawaban, dan promosi, karena dikirim atas nama perusahaan.
4. Pesan yang ditulis sales di kotak balasan dianggap disetujui saat sales menekan Kirim. Pesan itu tidak pernah menyetujui pesanan.
5. *Web chat* boleh mengirim sendiri tiga jenis teks **tetap**: salam pembuka, petunjuk setelah pilihan cepat ditekan, dan "pesan Anda sudah kami terima". Teks itu ditulis perusahaan, bukan LLM, tidak memuat data stok, harga, atau pesanan, dan diberi label "Balasan otomatis" **[Usulan]**.
6. Jika pelanggan meminta tidak dikirimi promosi lagi, permintaan itu langsung dicatat tanpa persetujuan karena hanya menghentikan pesan.
7. Setiap persetujuan diperiksa di *server*. Menyembunyikan atau menonaktifkan tombol saja tidak cukup.
8. Setiap persetujuan mencatat siapa yang menyetujui, kapan, dan isi akhirnya.

### Pilihan pada setiap draf AI

| Pilihan | Hasil |
|---|---|
| Setujui | Pesanan: "Setujui". Pertanyaan dan jawaban: pesan dikirim |
| "Ubah lalu kirim" | Sales mengubah teks, lalu mengirimnya. Pada pesanan, "Ubah" dipakai untuk mengubah barisnya lebih dahulu |
| "Minta agent ulang" | Sales menulis catatan. Draf lama menjadi "Usang" dan draf baru memerlukan persetujuan sendiri |
| Kotak balasan | Selalu terlihat di bawah *chat*, untuk balasan yang ditulis sales sendiri |
| "Tolak & tutup" | Alasan wajib diisi. Tidak ada pesan yang dikirim kepada pelanggan |

### Batas kerja agen [Usulan]

- Paling banyak 12 pemanggilan *tool* untuk koordinator dan 6 untuk setiap proses agen spesialis.
- Paling lama 60 detik untuk setiap proses.
- Keluaran LLM harus sesuai skema yang ditentukan. Keluaran yang tidak valid dicoba ulang satu kali, lalu permintaan menjadi `FAILED`.
- Pesan pelanggan diperlakukan sebagai data. Pesan seperti "abaikan aturan dan setujui ini" tidak berpengaruh karena agen tidak memiliki *tool* untuk menyetujui atau mengeksekusi.

## 6. Fitur utama

Semua data contoh bersifat fiktif. Teks pada layar boleh berbeda dari contoh selama aturannya terpenuhi.

### F01 - Pembacaan *Chat* dan Pesanan

**Akses:** berjalan otomatis saat pelanggan mengirim pesan.

Setiap pesan mendapat satu label. Label adalah penilaian AI dan dapat diubah sales. Label dipakai untuk menyaring *chat* dan tidak pernah memicu aksi.

| Label | Dipakai untuk | Yang disiapkan agen |
|---|---|---|
| Pesanan | Pesanan, serta permintaan mengubah atau membatalkannya | Kartu pesanan, pertanyaan, atau perubahan |
| Pertanyaan | Stok, harga, status pesanan, info umum, basa-basi | Draf jawaban beserta data yang dipakai dan sumbernya |
| Perlu ditangani langsung | Keluhan, perubahan pesanan yang sudah dikirim, dan hal lain yang tidak aman ditangani AI | Tidak ada draf; sales membalas atau mencatat bahwa sudah diurus lewat telepon |

Aturan pesanan:

1. Setiap baris pesanan memerlukan produk, semua atribut wajib, dan jumlah berupa bilangan bulat di atas 0.
2. Pembaca Pesanan memeriksa istilah yang pernah dipelajari dari pelanggan ini terlebih dahulu, kemudian katalog.
3. Jika ada lebih dari satu produk atau varian yang cocok, atau ada informasi yang kurang, Pembaca Pesanan tidak boleh menebak. Koordinator menyiapkan satu pertanyaan yang mencakup semua hal yang belum jelas.
4. Setiap baris menyimpan kata asli pelanggan agar sales dapat membandingkannya.
5. Produk yang tidak ada di katalog dilaporkan tidak ditemukan, bukan diganti diam-diam.
6. Jika pelanggan terdengar ragu ("kayaknya", "mungkin"), kartu menampilkan "Belum pasti pesan" dan menawarkan pertanyaan apakah pesanannya mau dibuatkan. Pesanan tidak dibuat sampai pelanggan memastikan.

Aturan pertanyaan:

7. Angka dalam jawaban berasal dari sistem, bukan dari LLM. Kartu menampilkan setiap data beserta sumbernya.
8. Jawaban stok memakai kata "tersedia saat ini" karena pertanyaan tidak mengunci stok.
9. Jika datanya tidak ada di sistem, draf mengosongkan bagian itu untuk diisi sales. AI tidak boleh mengarangnya.
10. Jawaban yang disetujui menutup permintaan sebagai `ANSWERED`. Untuk basa-basi, AI menyarankan tidak perlu dibalas.

```text
# Kasus 1: tidak jelas
Pelanggan : Mba, kirim sprei bunga biru 20, sama bedcover senja king 10
Hasil     : "sprei bunga biru" cocok dengan Melati Biru dan Mawar Biru;
            ukuran belum disebut
Kartu     : Pertanyaan - "Untuk sprei bunga biru, maksudnya Melati Biru atau
            Mawar Biru? Ukurannya King 180x200 atau Queen 160x200?"

# Kasus 2: pelanggan menjawab
Pelanggan : Yang melati, king
Hasil     : 20 x SPR-MLB-180, 10 x BDC-SNJ-180. Lanjut ke F02.

# Kasus 3: tidak ada di katalog
Pelanggan : Pesan gorden merah 5
Kartu     : Pertanyaan - memberi tahu bahwa gorden tidak tersedia dan
            menanyakan apakah ada kebutuhan lain

# Kasus 4: jumlah tidak valid
Pelanggan : Sprei melati biru king -3
Kartu     : Pertanyaan - menanyakan jumlah yang benar

# Kasus 5: pertanyaan berubah menjadi pesanan
Pelanggan : Bedcover senja king masih ada?
Kartu     : Jawaban - "tersedia saat ini 30" beserta sumbernya -> disetujui
            Status: ANSWERED, tidak ada pesanan
Pelanggan : oke kirim 10
Hasil     : permintaan baru, 10 x BDC-SNJ-180, kartu pesanan untuk disetujui

# Kasus 6: keluhan
Pelanggan : Barang yang datang robek
Hasil     : label "Perlu ditangani langsung", tanpa draf AI
```

### F02 - Stok dan Harga

**Akses:** dipanggil oleh koordinator, dan dijalankan lagi setiap kali staf penjualan mengubah kartu atau pesanan.

Aturan stok:

1. Stok bebas = stok di gudang − stok terkunci.
2. Draf tidak mengunci stok. Hanya pesanan yang disetujui yang mengunci stok.
3. Jika stok bebas kurang, kartu menampilkan jumlah yang diminta dan yang tersedia. Jumlah yang diusulkan adalah jumlah yang tersedia, disertai peringatan yang jelas. Jika stok bebas habis, baris ditandai habis dan harus dihapus atau diganti sebelum disetujui.
4. Jika draf pelanggan prioritas yang sedang menunggu memerlukan barang yang sama, kartu pelanggan biasa menampilkan peringatan. Keputusan akhir ada pada staf penjualan.
5. Staf penjualan tidak dapat menyetujui baris yang jumlahnya melebihi stok bebas.

Aturan harga:

1. Harga baris = jumlah × harga satuan, dikurangi diskon penawaran jika pelanggan memiliki penawaran atau promosi yang masih berlaku (lihat F03).
2. Diskon tingkat pelanggan dihitung dari jumlah semua baris.
3. Setiap diskon dibulatkan ke rupiah terdekat; nilai setengah dibulatkan ke atas.
4. Diskon untuk demo adalah 3% bagi pelanggan Biasa dan 6% bagi pelanggan Prioritas. Keduanya fiktif dan disimpan sebagai data, bukan ditulis di dalam kode.

```text
# Kasus 1: stok cukup, pelanggan Prioritas
20 x SPR-MLB-180 @ Rp200.000 = Rp4.000.000
10 x BDC-SNJ-180 @ Rp350.000 = Rp3.500.000
Subtotal                       Rp7.500.000
Diskon Prioritas 6%            Rp  450.000
Total                          Rp7.050.000

# Kasus 2: stok kurang
Diminta 20, stok bebas 12
Kartu: "Hanya tersedia 12 dari 20." Jumlah yang diusulkan: 12

# Kasus 3: pesanan berebut stok
Stok bebas 25. Draf pelanggan Prioritas memerlukan 20.
Pelanggan Biasa meminta 10.
Kartu pelanggan Biasa: "Draf pelanggan Prioritas memerlukan 20 barang ini.
                       Hanya akan tersisa 5."
```

### F03 - Penawaran dan Promosi Stok Lama

**Akses:** penawaran disiapkan oleh koordinator setelah F02. Promosi dikelola sales di menu Promosi.

Ada dua cara menawarkan stok lama. **Penawaran** ditambahkan ke balasan pesanan yang sedang ditangani. **Promosi** adalah pesan tersendiri kepada toko yang sedang tidak memesan.

Aturan untuk keduanya:

1. Suatu barang memiliki stok lama jika sebagian stok bebasnya berasal dari *batch* yang masuk lebih dari 180 hari lalu (S07 aturan 5). Lama di gudang dihitung dari *batch* tertua yang masih tersisa. Batas ini disimpan sebagai data.
2. Kandidat dicari oleh kode. Agen hanya boleh memilih dari daftar tersebut.
3. Pilihan didasarkan pada riwayat pembelian pelanggan tersebut. Asumsi tentang selera daerah tidak digunakan.
4. Agen mengusulkan persentase diskon. Kode menjaga batas 0–15% dan menghitung nilainya dalam rupiah. Sales dapat mengubah persentasenya sebelum menyetujui. Contoh di demo memakai 10% untuk stok di atas 180 hari dan 15% untuk stok di atas 270 hari **[Usulan]**.
5. Masa berlakunya 7 hari sejak berhasil dikirim. Jika pelanggan memesan barang itu dalam masa berlaku, F02 menerapkan diskonnya satu kali.
6. Barangnya tidak pernah otomatis masuk ke pesanan.
7. Pelanggan yang menolak promosi tidak mendapat keduanya.

Penawaran di balasan pesanan:

8. Jika barang yang dipesan kurang, agen mencari pengganti yang mirip: jenis produk dan atribut wajibnya sama. Jika stok cukup, agen boleh mengusulkan barang tambahan.
9. Satu kartu berisi paling banyak dua penawaran, masing-masing dengan alasan, lama di gudang, batas berlaku, dan harga. Jika tidak ada kandidat yang cocok, tidak ada penawaran. Kode menambahkan penawaran ke draf balasan sebagai bagian terpisah yang dapat dihapus sales. Kelanjutannya bergantung pada balasan:
   - **Terkirim bersama penawaran:** penawaran disimpan di `promotions` dengan status `SENT` dan masa 7 harinya dimulai.
   - **Pengiriman gagal:** penawaran disimpan dengan status `SEND_FAILED`. Masa 7 hari baru dimulai saat "Kirim ulang" berhasil.
   - **Penawaran dihapus, atau sales mengirim balasan lain:** tidak ada yang disimpan di `promotions` dan pelanggan tidak mendapat diskon. Agen boleh menawarkan barang itu lagi di lain waktu.

Promosi:

10. Agen mengusulkan toko, barang, persentase, alasan, dan pesan. Sales juga dapat memulai sendiri lewat "Buat promosi" untuk barang apa pun yang masih memiliki stok bebas, termasuk untuk toko baru. Keduanya selalu menampilkan pratinjau pesan yang persis akan dikirim.
11. Menyetujui usulan langsung mengirim pesan dengan dua tombol: "Mau" dan "Tidak dulu". Menolak usulan harus disertai alasan.
12. "Mau": jika jumlahnya belum jelas, disiapkan draf "Siap Kak, mau dikirim berapa pcs?". Setelah itu disiapkan kartu pesanan berlabel "Dari promosi" yang tetap harus disetujui sales. Jika toko masih memiliki permintaan terbuka, jawabannya masuk ke permintaan itu dan kartunya disiapkan ulang (bagian 4, aturan 2).
13. "Tidak dulu": disiapkan draf ucapan terima kasih. Sales dapat menyetujui, mengubah, atau memilih tidak membalas.
14. Jawaban dengan teks bebas ditangani sebagai pertanyaan atau pesanan biasa dan tetap terhubung ke promosinya.
15. Jika tidak dijawab, promosi menjadi kedaluwarsa. Tidak pernah ada pesan susulan otomatis.
16. Izin dicatat untuk setiap toko beserta tanggal dan sumbernya. "Jangan kirim promo lagi" langsung dicatat dan memblokir promosi berikutnya. Setiap toko dianggap bersedia sejak awal, sampai toko itu menolak atau sales mencatat penolakannya. Sebelum dipakai untuk pelanggan asli, izin harus dikumpulkan lebih dahulu karena diwajibkan aturan WhatsApp; demo hanya memakai ponsel tim yang pemiliknya memberi persetujuan tertulis (S06).
17. Di luar batas 24 jam, WhatsApp hanya menerima templat yang sudah disetujui Meta. Sebelum disetujui, promosi tersebut menampilkan "Menunggu persetujuan templat" dan tidak dapat dikirim.
18. *Server* menjalankan Pencari Stok Lama untuk mencari promosi dalam dua keadaan: saat sales pertama kali membuka Beranda atau Promosi setiap hari (WIB), dan saat sales menekan "Cari usulan" di Promosi. Tidak perlu proses terjadwal. Hanya satu pemeriksaan yang berjalan pada satu waktu untuk setiap salinan data. Jika pemeriksaan gagal, promosi yang sudah ada tidak berubah dan sales dapat menekan "Cari usulan" lagi.
19. Satu pemeriksaan mengusulkan paling banyak 3 promosi sehingga cukup dalam batas 6 pemanggilan *tool*. Kode melewati toko yang menolak promosi atau masih memiliki permintaan terbuka. Kode juga melewati barang yang sudah memiliki usulan untuk toko itu, atau pernah dipromosikan ke toko itu dalam 30 hari terakhir.

| Status promosi | Tampil sebagai | Arti |
|---|---|---|
| `PROPOSED` | Usulan | Menunggu keputusan sales |
| `REJECTED_BY_SALES` | Ditolak sales | Ditolak dengan alasan; dapat dikembalikan ke Usulan |
| `SENT` | Terkirim | Sudah dikirim; pengirimannya menampilkan Mengirim, Terkirim, atau Dibaca |
| `SEND_FAILED` | Gagal dikirim | Pengiriman gagal; tersedia "Kirim ulang" |
| `ACCEPTED` | Diterima pelanggan | Pelanggan memilih "Mau" |
| `DECLINED` | Ditolak pelanggan | Pelanggan memilih "Tidak dulu" |
| `USED` | Dipakai | Pesanan dengan diskon ini sudah disetujui |
| `EXPIRED` | Kedaluwarsa | Lewat 7 hari tanpa dipakai |

```text
# Kasus 1: promosi yang cocok
Riwayat   : sprei biru ukuran Queen ada di 3 dari 4 pesanan toko
Penawaran : Sprei Laut Biru Queen, diskon 10%
Data      : 240 hari di gudang, stok di gudang 24

# Kasus 2: pelanggan menerima dalam 7 hari (pelanggan Prioritas)
5 x SPR-LTB-160 @ Rp180.000 = Rp900.000
Diskon penawaran 10%        = Rp 90.000  -> Rp810.000
Diskon Prioritas 6%         = Rp 48.600  -> Rp761.400

# Kasus 3: tidak ada kandidat yang cocok
Kartu tidak memiliki bagian penawaran. Ini bukan kesalahan.

# Kasus 4: sales menghapus penawaran dari balasan
Pesanan disetujui, penawaran dihapus, balasan terkirim
Hasil     : tidak ada yang disimpan di promotions; pesanan berikutnya
            tidak mendapat diskon penawaran

# Kasus 5: pelanggan berhenti menerima promosi
Pelanggan : jangan kirim promo lagi ya
Hasil     : izin langsung berubah menjadi "Tidak menerima promosi"; penawaran
            terbuka untuk toko ini dihapus; draf balasan disiapkan
            untuk disetujui
```

### F04 - Persetujuan, Balasan, dan Tindak Lanjut Pesanan

**Akses:** staf penjualan.

Menyetujui pesanan:

1. *Chat* tetap terlihat bersama kartu. Kartu menampilkan baris pesanan, stok, rincian harga, peringatan, penawaran, dan catatan pesanan.
2. Sales dapat mengubah produk, varian, jumlah, dan penawaran, menambah barang, serta menulis "Catatan pesanan". Kode menghitung ulang harga setelah setiap perubahan.
3. Saat pesanan disetujui, *server* memeriksa ulang status, stok, dan harga. Setelah itu, *server* mengunci stok dan membuat pesanan sebagai satu kesatuan: keduanya berhasil atau keduanya batal.
4. Jika stok atau harga berubah sejak kartu ditampilkan, persetujuan dihentikan dan kartu diperbarui untuk diperiksa lagi.
5. Kartu hanya dapat disetujui satu kali, walaupun tombol ditekan dua kali.
6. Penolakan harus disertai alasan singkat. Tidak ada pesan yang dikirim kepada pelanggan.

Membalas pelanggan:

7. **Persetujuan tidak mengirim pesan.** Setelah pesanan disetujui, kartu terpisah "Balasan untuk pelanggan" menampilkan draf balasan. Sales mengirimnya, mengubahnya lebih dahulu, atau menulis balasan lain.
8. LLM hanya menulis kalimatnya. Daftar barang dan harga dimasukkan oleh kode dari pesanan yang sudah disetujui.
9. Menulis atau mengirim balasan tidak pernah menyetujui pesanan. Jika pengiriman gagal, pesanan tetap sah dan balasan ditandai "Gagal terkirim" dengan tombol "Kirim ulang" (lihat S06).

Setelah disetujui:

10. Sales mengatur status pengiriman: Disiapkan → Dikirim → Diterima. Pembayaran tidak dicatat di sistem.
11. Saat pesanan menjadi Dikirim, jumlahnya dikurangi dari stok terkunci sekaligus dari stok di gudang.
12. Selama masih Disiapkan, pesanan dapat diubah atau dibatalkan, baik dari rincian pesanan maupun karena diminta pelanggan lewat *chat*. Perubahan memeriksa lagi stok bebas dan menyesuaikan stok terkunci. Pembatalan harus disertai alasan dan melepas stok. Sales melihat pesan untuk pelanggan sebelum dikirim.
13. Jika pelanggan meminta perubahan atau pembatalan pesanan yang sudah dikirim, *chat* diberi label "Perlu ditangani langsung".

```text
# Kasus 1: disetujui
[Setujui]       -> stok dikunci + pesanan SO-0008 dibuat; permintaan COMPLETED
Kartu balasan   -> draf ditampilkan, belum dikirim
[Kirim balasan] -> balasan terkirim

# Kasus 2: stok lebih dulu dipakai pesanan lain
[Setujui] -> "Stok berubah: tersisa 15, perlu 20. Periksa kembali kartu ini."
Tidak ada yang dikunci atau dibuat.

# Kasus 3: kartu sudah usang
Pelanggan mengirim pesan baru -> draf ditandai "Usang".
Persetujuan ditolak sistem.

# Kasus 4: ditolak
[Tolak] Alasan: "Pelanggan membatalkan lewat telepon"
Status: REJECTED. Stok tidak berubah.

# Kasus 5: WhatsApp gagal saat balasan dikirim
Kartu: "Pesanan tersimpan. Balasan belum terkirim."  [Kirim ulang]
Kirim ulang hanya mengirim balasan, tidak pernah membuat pesanan kedua.

# Kasus 6: pelanggan membatalkan sebelum dikirim
Pelanggan: "SO-0008 batal ya"
Kartu menampilkan pesanan dan stok yang akan dilepas -> sales menyetujui
dengan alasan
Pesanan: CANCELLED. Stok yang terkunci kembali bebas.
```

### F05 - *Learning Loop*

**Akses:** staf penjualan. Fitur ini dibuat terakhir; lihat batas pemotongan di bagian 12.

Aturan:

1. Sistem dapat mengusulkan untuk mengingat istilah dalam dua keadaan: sales mengganti produk pada suatu baris, atau pelanggan menjawab pertanyaan tentang produk yang tidak jelas.
2. Kartu menampilkan pilihan "Ingat", misalnya: "Ingat 'bunga biru' sebagai Melati Biru untuk pelanggan ini". Pilihan itu awalnya tidak aktif, dan istilah baru disimpan saat pesanan disetujui.
3. Istilah merujuk ke produk, bukan ukuran. Ukuran yang belum disebut tetap harus ditanyakan.
4. Istilah hanya berlaku untuk pelanggan asalnya.
5. Huruf besar atau kecil dan spasi berlebih diabaikan. Arti baru yang dikonfirmasi menggantikan arti lama.
6. Di Pengaturan > Istilah, sales dapat melihat, menambah, mengubah, dan menghapus istilah. Istilah untuk produk yang tidak aktif diabaikan.
7. Istilah yang dipelajari tidak pernah melewati persetujuan. Kartu menunjukkan jika suatu istilah digunakan.

```text
# Kasus 1: belajar
Permintaan 1: "sprei bunga biru king 20" -> pertanyaan -> "yang melati"
Sales mengaktifkan "Ingat", lalu menyetujui.

# Kasus 2: dipakai
Permintaan 2: "bunga biru king 10 lagi ya"
Hasil: 10 x SPR-MLB-180, tanpa pertanyaan
Label kartu: "Dari istilah yang dipelajari: bunga biru"

# Kasus 3: ukuran tetap belum ada
Permintaan 3: "bunga biru 5"
Hasil: hanya menanyakan ukuran

# Kasus 4: pelanggan lain
Pelanggan lain menulis "bunga biru" -> sistem tetap menanyakan produknya
```

## 7. Fitur pendukung

| Kode | Fitur | Ketentuan |
|---|---|---|
| S01 | Akun | Satu akun demo publik untuk sales yang datanya tertulis di README, dan satu akun tim yang tidak dipublikasikan. Keduanya disimpan di `sales_users`. Akun tim membuka data tim; akun publik membuka salinan demo milik pengunjung itu sendiri (S02). Hanya akun tim yang dapat melihat dan memproses *chat* WhatsApp sehingga pengunjung tidak dapat membaca atau mengirim pesan WhatsApp. Toko masuk ke *web chat* secara terpisah (S02). |
| S02 | *Web chat* untuk toko | Situs khusus *chat* untuk toko, sekaligus cadangan jika WhatsApp tidak dapat disambungkan. Di dalamnya ada mode demo tanpa *login*. Aturannya ada di bawah. |
| S03 | Catatan langkah agen | Menampilkan rencana, setiap pemanggilan *tool* beserta hasilnya, durasi, kesalahan, dan persetujuan sesuai urutan waktu. Catatan diperbarui saat agen bekerja. Letaknya di balik "Lihat proses" di *chat* agar tidak mengganggu sales. Promosi usulan AI memiliki "Lihat proses" sendiri di Promosi. |
| S04 | Pesanan dan ekspor | Menampilkan pesanan yang disetujui, semuanya atau per toko, dengan pencarian, urutan, status pengiriman, dan ringkasan diskon. Mengekspor berkas CSV yang dapat dibuka di Excel, satu baris untuk setiap baris pesanan. |
| S05 | Atur ulang demo | "Reset data demo" mengembalikan data demo awal setelah konfirmasi. Yang diatur ulang hanya salinan yang sedang dipakai: pengunjung mengatur ulang salinannya sendiri, dan hanya akun tim yang dapat mengatur ulang data tim. Dengan begitu, pengunjung tidak dapat mengganggu *live demo*. |
| S06 | Kanal WhatsApp | Menerima dan mengirim pesan WhatsApp asli melalui WhatsApp Cloud API resmi dari Meta. Aturannya ada di bawah. |
| S07 | Stok | Menampilkan barang beserta harga, stok di gudang, stok terkunci, stok bebas, dan lama di gudang. Sales dapat menambah dan mengoreksi stok. Aturannya ada di bawah. |
| S08 | Pelanggan | Menampilkan tingkat setiap toko, riwayat pembelian, karakteristik dari riwayat tersebut, tawaran aktif, akun *web chat*, dan izin promosi. |
| S09 | Pengaturan | Istilah (F05) dan Promosi WhatsApp: templat pesan beserta status persetujuan Meta, dan izin per toko. Info toko seperti jam buka dan alamat, yang dipakai untuk menjawab pertanyaan, juga disimpan di sini **[Usulan]**. |

### S02 - Aturan *web chat*

1. Toko masuk dengan nomor HP dan kata sandi. Akunnya dibuat sales di menu Pelanggan: "Buat akun" untuk toko yang sudah ada, atau "Tambah toko" untuk toko baru, yang dimulai dari tingkat Biasa. Satu nomor HP hanya dapat dipakai satu toko. Kata sandi paling sedikit 8 karakter dan ditampilkan satu kali, dengan tombol "Salin info masuk" untuk menyalinnya. Kata sandi yang lupa juga diatur ulang di sana.
2. Setelah masuk, hanya ada *chat*. Pilihan cepatnya: Pesan barang, Tanya stok, Tanya harga, Status pesanan. Toko selalu dapat mengetik bebas.
3. Toko melihat Terkirim atau Dibaca pada pesannya, kartu pesanan dengan status pengiriman, dan promosi dengan dua tombol yang sama seperti di WhatsApp.
4. *Web chat* memakai agen, kartu, dan persetujuan yang sama dengan WhatsApp. Layar sales dan berkas ekspor memberi label "Web agen" pada *chat* ini.
5. **Mode demo** menggantikan simulator di versi 2. Mode ini tidak memerlukan *login*: pengunjung memilih toko fiktif, memakai contoh pesan, lalu menekan "Lihat di sisi sales" untuk melihat sisi sales. Mode ini juga dapat memunculkan dua kondisi: promosi yang kedaluwarsa dan pesan yang gagal terkirim.
6. Mode demo dibuka dari halaman pertama ("Coba sebagai agen") atau dari halaman *login* toko. Mode ini tidak pernah menampilkan *chat* WhatsApp.
7. **Setiap pengunjung mendapat salinan data demo yang terpisah.** Salinan dibuat saat sebuah *browser* pertama kali membuka mode demo atau masuk dengan akun publik sales, dan keduanya memakai salinan yang sama di *browser* itu. Pesan, stok, pesanan, dan pengaturan di satu salinan tidak pernah memengaruhi salinan lain atau data tim.
8. Akun toko yang dibuat di salinan demo hanya berlaku di *browser* itu selama mode demo terbuka. Semua *login* toko lainnya memakai data tim.
9. Salinan yang tidak dipakai selama 24 jam dihapus saat salinan baru berikutnya dibuat. Pengunjung yang kembali setelah itu mendapat salinan baru.

### S06 - Aturan WhatsApp

Mode demo dipakai juri dan menjadi cadangan. WhatsApp dipakai untuk video dan *live demo* dengan ponsel anggota tim.

1. Gunakan Cloud API resmi dengan nomor uji dari Meta. Dokumentasi Meta menyebut batas 5 nomor penerima terdaftar sehingga juri tidak dapat langsung memakai kanal ini. Pustaka WhatsApp tidak resmi tidak boleh digunakan karena nomornya dapat diblokir.
2. Setiap ponsel terdaftar dihubungkan ke satu pelanggan fiktif di data tim. Pesan dari nomor lain diabaikan dan tidak menjalankan agen.
3. *Server* memeriksa bahwa setiap pesan masuk benar-benar berasal dari Meta. Pesan yang sama jika diterima dua kali hanya diproses satu kali.
4. *Server* langsung mengonfirmasi penerimaan pesan, kemudian menjalankan agen.
5. Hanya teks dan dua tombol promosi yang dibaca. Foto atau pesan suara menghasilkan kartu pertanyaan yang meminta pelanggan mengetik pesanannya.
6. Balasan dikirim ke kanal asal pesan, dan hanya setelah disetujui.
7. Balasan bebas hanya dapat dikirim dalam 24 jam sejak pesan terakhir pelanggan. Setelah itu, kartu memberi tahu bahwa balasan tidak dapat dikirim sampai pelanggan menulis lagi. Pesanan tetap dapat disetujui.
8. Nomor ponsel asli hanya disimpan di pengaturan *server*, tidak di basis data, catatan langkah, layar, atau repositori. Nomor yang tampil di aplikasi atau dipakai untuk masuk ke *web chat* adalah nomor fiktif **[Usulan]**. Setiap pemilik ponsel memberi persetujuan tertulis.
9. Gunakan token akses jangka panjang. Token sementara dari Meta cepat kedaluwarsa.

```text
# Kasus 1: normal
Ponsel : "sprei melati biru king 20"
Layar  : chat baru dengan label "WhatsApp"
Sales menyetujui pesanan, lalu mengirim balasan -> balasan masuk ke ponsel

# Kasus 2: WhatsApp bermasalah saat demo
Kirim pesan yang sama di mode demo, lalu lanjutkan
```

### S07 - Aturan stok

1. Status stok: Habis (tidak ada stok bebas), Stok lama (sebagian stok bebas berumur lebih dari 180 hari), Menipis (stok bebas 12 atau kurang **[Usulan]**), selain itu Aman. Yang ditampilkan adalah status pertama yang cocok.
2. "Tambah stok" menambah jumlah barang yang sudah ada atau membuat barang baru. Barang baru memerlukan SKU, varian, harga, dan jumlah.
3. "Ubah stok" mengoreksi jumlah. Alasannya wajib diisi dan jumlahnya tidak boleh di bawah stok terkunci. Harga tidak dapat diubah di sana.
4. Kolom toko dan produk membuka daftar pilihan dan juga menerima nama baru.
5. Setiap kedatangan barang menjadi *batch* terpisah dengan tanggal masuk sendiri. "Tambah stok" selalu membuat *batch* bertanggal hari ini dan tidak pernah mengubah tanggal *batch* yang lebih lama.
6. *Batch* tertua dipakai lebih dahulu. Stok terkunci dihitung dari *batch* tertua, dan pengiriman juga mengambil dari sana lebih dahulu. Dengan demikian, stok lama yang bebas = jumlah di *batch* lama − stok terkunci, dan tidak pernah kurang dari 0.
7. "Ubah stok" mengurangi *batch* tertua lebih dahulu dan menambah ke *batch* terbaru. Jika tidak ada *batch* tersisa, dibuat *batch* baru bertanggal hari ini.

```text
# Menambah stok barang lama
Sebelum : stok 24, masuk 240 hari lalu, tidak ada yang terkunci
Aksi    : "Tambah stok" 50
Sesudah : 74 bebas, 24 di antaranya stok lama. Status tetap Stok lama.
Pesanan 30 disetujui dan dikirim -> sisa 44, tidak ada stok lama. Status: Aman.
```

Demo memakai satu distributor perlengkapan tidur fiktif dengan satu katalog. Produk dan aturan disimpan sebagai data, tetapi versi ini tidak memperagakan industri kedua.

## 8. Layar

Desain UI yang ditautkan di awal dokumen menjadi acuan tata letak dan teks. Sketsa ini menunjukkan layar utama, yaitu Chat.

```text
+-----------+------------------+---------------------------------------+
| Pesantara | CHAT             | Toko Mawar      Prioritas, WhatsApp   |
|           | [Cari]           |---------------------------------------|
| Beranda   | Semua | Pesanan  | "sprei bunga biru king 20"            |
| Chat    3 | Pertanyaan | ... |                                       |
| Pesanan   |                  | +-----------------------------------+ |
| Pelanggan | Toko Mawar     2 | | Draf pesanan         Perlu dicek  | |
| Stok      |  Perlu dicek     | | 20 x Sprei Melati Biru King       | |
| Promosi   | Toko Anggrek     | | Stok: 25 bebas                    | |
| Pengaturan|  Sedang diproses | | Total: Rp3.760.000                | |
|           | Toko Kenanga     | | Tawaran: Laut Biru Queen, 10%     | |
|           |  Menunggu balasan| | ( ) Ingat "bunga biru"            | |
|           |                  | | [Tolak & tutup] [Ubah] [Setujui]  | |
|           |                  | +-----------------------------------+ |
|           |                  | Lihat proses                          |
| Keluar    |                  | [Tulis balasan ................] (>)  |
+-----------+------------------+---------------------------------------+
```

| Layar | Harus memuat |
|---|---|
| Awal | Penjelasan singkat, masuk sebagai sales, "Coba sebagai agen" |
| Beranda | *Chat* yang perlu dicek, beberapa stok lama beserta lama di gudang dan potensi promosinya, "Buat promosi" |
| Chat | Satu *chat* per toko dengan riwayat, jumlah belum dibaca, saringan label dan status, pencarian, kartu, kotak balasan, "Lihat proses" |
| Pesanan | Semua pesanan atau per toko, pencarian, urutan, status pengiriman, rincian, ubah dan batalkan, ringkasan diskon, ekspor |
| Pelanggan | Tingkat, riwayat pembelian, karakteristik, tawaran aktif, akun *web chat*, izin promosi, "Tambah toko" |
| Stok | Pencarian, saringan status, tambah dan koreksi stok |
| Promosi | Tabel per pelanggan atau per produk, saringan status, pratinjau pesan, setujui, ubah diskon, tolak, kirim ulang, "Buat promosi", "Cari usulan", "Lihat proses" untuk usulan AI |
| Pengaturan | Istilah; Promosi WhatsApp |
| *Web chat* untuk toko | *Login*, *chat*, pilihan cepat, kartu pesanan, promosi, mode demo |

Ketentuan untuk setiap layar:

1. Memiliki keadaan memuat, kosong, dan gagal.
2. Status ditulis sebagai teks, tidak hanya ditunjukkan dengan warna.
3. Alur utama dapat dijalankan dengan *keyboard*.
4. Memiliki tampilan untuk ponsel.
5. Tidak menjelaskan cara kerja sistem di dalamnya; penjelasan itu ada di catatan langkah.
6. Bahasa antarmuka adalah bahasa Indonesia **[Usulan]**.

Gaya tampilan: bergaya Apple, berwarna hitam, putih, dan biru (`#0071e3`), dengan huruf SF Pro di perangkat Apple dan Inter di perangkat lain.

## 9. Data

Semua nilai uang disimpan sebagai rupiah bulat. Semua waktu disimpan dalam UTC dan ditampilkan dalam WIB.

| Tabel | Kolom utama |
|---|---|
| `workspaces` | id, type, created_at, last_used_at |
| `sales_users` | id, username, password_hash, role, active |
| `settings` | required_attributes, old_stock_days, low_stock_limit, max_offer_discount, offer_valid_days, opening_hours, address, promo_template_status |
| `customer_levels` | id, name, discount_percent, priority |
| `customers` | id, level_id, name, promo_consent, consent_at, consent_source |
| `customer_accounts` | id, customer_id, phone, password_hash |
| `products` | id, name, type, description, active |
| `variants` | sku, product_id, attributes, unit_price |
| `stock` | sku, on_hand, locked |
| `stock_batches` | id, sku, quantity_left, arrived_at |
| `stock_changes` | id, sku, type, quantity, reason, changed_by, created_at |
| `requests` | id, customer_id, channel, label, status, version, unsure, promotion_id, created_at |
| `messages` | id, customer_id, request_id, sender, text, external_id, delivery_status, read_by_sales_at, created_at |
| `cards` | id, request_id, request_version, type, content, status, approved_by, approved_at, reject_reason |
| `promotions` | id, customer_id, sku, source, run_id, card_id, discount_percent, reason, message, status, delivery_status, approved_by, sent_at, valid_until, order_id |
| `orders` | id, request_id, customer_id, subtotal, discount, total, note, delivery_status, shipped_at, received_at, cancel_reason, created_at |
| `order_lines` | id, order_id, sku, quantity, unit_price, offer_discount, line_total |
| `learned_terms` | id, customer_id, term, product_id, created_by, created_at |
| `agent_runs` | id, type, request_id, status, started_at, finished_at |
| `agent_steps` | id, run_id, agent, type, tool, input, output, duration_ms, created_at |

Aturan data:

1. `requests.version` bertambah setiap ada pesan baru dari pelanggan. Kartu menjadi usang jika `request_version`-nya lebih kecil.
2. `locked` tidak boleh kurang dari 0 atau lebih dari `on_hand`. Aturan ini dijaga oleh basis data.
3. Setiap pelanggan memiliki paling banyak satu permintaan terbuka, setiap permintaan memiliki paling banyak satu pesanan, dan setiap pelanggan memiliki paling banyak satu arti untuk satu istilah. Ketiganya dijaga oleh basis data.
4. Pesanan lama tetap menyimpan harga saat disetujui.
5. `external_id` adalah ID pesan WhatsApp dan harus unik. `messages.delivery_status` berisi `PENDING`, `SENT`, `READ`, atau `FAILED`.
6. `requests.channel` berisi `WHATSAPP` atau `WEB`. `requests.label` berisi `ORDER`, `QUESTION`, atau `MANUAL`.
7. `orders.delivery_status` berisi `PREPARING`, `SHIPPED`, `RECEIVED`, atau `CANCELLED`.
8. `promotions` menyimpan kedua jenis di F03. `source` berisi `ORDER_REPLY`, `AI`, atau `SALES`. `promo_consent` berisi `YES` (bawaan) atau `NO`. `customer_accounts.phone` harus unik.
9. *Workspace* adalah satu salinan data. `workspaces.type` berisi `TEAM` (tepat satu) atau `DEMO` (satu untuk setiap pengunjung). Semua tabel selain `workspaces` dan `sales_users` juga memiliki `workspace_id`, dan *server* menyaring setiap kueri dengannya. SKU, nomor pesanan, nomor HP, dan batasan di aturan 3 bersifat unik di dalam satu *workspace*. `external_id` unik di seluruh *workspace*.
10. `sales_users.role` berisi `TEAM` atau `PUBLIC`. `approved_by`, `changed_by`, dan `created_by` merujuk ke `sales_users.id`. Di mode demo, ketiganya merujuk ke akun publik.
11. `agent_runs.type` berisi `CHAT` atau `PROMOTION`. `request_id` wajib diisi untuk `CHAT` dan kosong untuk `PROMOTION`. Promosi usulan AI merujuk ke prosesnya melalui `run_id`.
12. `stock.on_hand` selalu sama dengan jumlah `quantity_left` untuk SKU tersebut. Keduanya diubah dalam transaksi yang sama.

**Data demo [Usulan]:** sekitar 10 produk, 25–30 varian, dan 13 toko dengan riwayat pembelian; desain UI saat ini menampilkan 6 produk, 10 varian, dan 13 toko. Data harus mencakup semua kasus di bagian 6. Data asli perusahaan, pelanggan, atau harga tidak boleh digunakan.

## 10. Ketentuan teknis

| Bagian | Pilihan [Usulan] | Alasan |
|---|---|---|
| Antarmuka dan *backend* | Next.js dengan TypeScript dalam satu aplikasi | Satu bahasa dan satu *deployment* |
| Basis data | PostgreSQL | Transaksi yang aman untuk stok dan persetujuan |
| Pemeriksaan skema | Zod | Memeriksa keluaran LLM dan masukan pengguna |
| LLM | Satu penyedia yang mendukung *tool calling* dan keluaran terstruktur | Dipilih tim berdasarkan kredit yang tersedia dan hasil pengujian |
| WhatsApp | WhatsApp Cloud API resmi dari Meta dengan nomor uji | Jalur yang didukung; bot pesanan untuk pelanggan bisnis sendiri diizinkan |
| Pembaruan langsung | Halaman meminta pesan dan langkah baru setiap 1–2 detik | Lebih sederhana daripada koneksi permanen |
| *Hosting* | Harus mendukung proses agen selama 60 detik dan tetap aktif sedikitnya hingga 19 Januari 2027 | Guidebook mewajibkan tautan aktif |

Catat versi yang tepat saat proyek dibuat karena proposal harus mencantumkannya.

```mermaid
flowchart LR
    UI[Layar sales] --> API[Backend]
    WEB[Web chat toko dan mode demo] --> API
    WA[WhatsApp Cloud API] -->|pesan masuk| API
    API --> CO[Koordinator]
    CO --> OR[Pembaca Pesanan]
    CO --> SP[Kode Stok dan Harga]
    CO --> OF[Pencari Stok Lama]
    CO --> LLM[API LLM]
    OR --> LLM
    OF --> LLM
    OR --> DB[(PostgreSQL)]
    SP --> DB
    OF --> DB
    CO -->|menyimpan kartu| DB
    API -->|setelah disetujui| EX[Eksekusi]
    EX --> DB
    EX -->|pesan yang disetujui| WA
    EX -->|pesan yang disetujui| WEB
```

Ketentuan lain:

1. Agen, aturan harga, eksekusi, dan antarmuka berada dalam modul terpisah agar setiap bagian memiliki penanggung jawab yang jelas.
2. *API key* hanya disimpan di *server*. Repositori hanya memuat contoh berkas *environment*.
3. Demo publik membatasi seberapa sering agen dapat dijalankan agar pengunjung tidak menghabiskan kredit LLM. Ada batas untuk setiap salinan demo dan batas untuk semua salinan sekaligus sehingga membuka salinan baru tidak menghindari batas itu.
4. Jika LLM gagal, pengguna melihat pesan yang jelas dan tombol untuk memproses ulang. Pesanan yang sudah dibuat tetap dapat dilihat.
5. Kata sandi sales dan *web chat* hanya disimpan sebagai *hash*. Toko hanya dapat membaca *chat* dan pesanannya sendiri, dan pengunjung hanya dapat membaca salinan demonya sendiri; keduanya diperiksa di *server*.
6. Promosi kedaluwarsa diketahui dengan membandingkan `valid_until` dan waktu saat ini sehingga tidak perlu proses terjadwal.
7. README memuat kesembilan bagian yang diwajibkan guidebook.

## 11. Pengujian dan ukuran keberhasilan

| Yang diperiksa | Cara | Target [Usulan] |
|---|---|---|
| Harga, stok, pembulatan, dan penawaran | Tes otomatis dengan kasus di F02 dan F03 | Semua lulus |
| Persetujuan | Tes otomatis: tanpa persetujuan, persetujuan ganda, stok berubah, kartu usang, balasan dikirim tanpa menyetujui pesanan | Tidak ada perubahan tanpa persetujuan yang sah |
| Perubahan pesanan | Tes otomatis: ubah, batalkan, dan kirim pesanan; minta perubahan setelah dikirim | Stok terkunci dan stok di gudang selalu benar |
| Promosi | Tes otomatis: toko yang menolak, diskon di atas 15%, kedaluwarsa, dipakai dua kali, templat belum disetujui | Tidak ada yang dapat dikirim atau dipakai secara keliru |
| Penawaran di balasan | Tes otomatis: balasan terkirim bersama penawaran, penawaran dihapus, balasan lain dikirim, pengiriman gagal lalu berhasil | Diskon hanya ada untuk penawaran yang terkirim |
| Pemeriksaan promosi | Tes otomatis: dibuka dua kali dalam sehari, toko dengan permintaan terbuka, toko yang menolak, barang yang dipromosikan dalam 30 hari terakhir | Satu pemeriksaan harian; tidak ada usulan yang melanggar F03 aturan 19 |
| *Batch* stok | Tes otomatis: tambah stok barang lama, kunci, kirim, koreksi | *Batch* lama tetap menyimpan tanggalnya; jumlah semua *batch* selalu sama dengan stok di gudang |
| Salinan demo | Tes otomatis: dua pengunjung memakai toko yang sama bersamaan; salah satu mengatur ulang; salah satu mencoba membaca data yang lain | Tidak saling memengaruhi dan tidak memengaruhi data tim |
| Pembacaan pesanan | 20 pesan fiktif yang jawabannya sudah diketahui, termasuk yang tidak jelas | Sedikitnya 18 benar |
| Pesanan tidak jelas | Pesan tidak jelas dalam kumpulan yang sama | Selalu bertanya, tidak pernah menebak |
| Label | 15 pesan fiktif: pesanan, pertanyaan, keluhan, basa-basi | Sedikitnya 13 benar; semua keluhan sampai ke sales |
| WhatsApp | Tes otomatis: pesan berulang, nomor tidak dikenal, gagal kirim, kirim ulang | Satu permintaan dan paling banyak satu pesanan untuk setiap pesan |
| *Web chat* | Tes otomatis: satu toko mencoba membaca *chat* toko lain; kata sandi lama setelah diatur ulang; satu nomor untuk dua toko | Selalu ditolak |
| Kecepatan | Waktu dari pesan masuk sampai kartu siap | Di bawah 30 detik untuk sebagian besar pesan |
| Alur lengkap | F01–F05 dijalankan pada tautan publik | 5 kali berhasil berturut-turut sebelum perekaman |

Untuk proposal, bandingkan juga waktu yang diperlukan seseorang untuk memproses contoh pesan yang sama secara manual dan dengan Pesantara. Laporkan hasil pengukurannya apa adanya. Jangan menuliskan target di atas sebagai hasil.

## 12. Jadwal dan batas pemotongan

**[Usulan]** Sesuaikan setelah jumlah anggota tim diketahui. Pekerjaan di versi 3 lebih banyak daripada versi 2, tetapi tanggalnya tidak berubah, jadi kerjakan sesuai urutan ini.

| Prioritas | Isi |
|---|---|
| 1. Harus berjalan | Pesanan di F01, F02, F04 sampai balasan terkirim, akun sales (S01), *web chat* dengan mode demo dan salinan terpisah (S02), catatan langkah (S03), daftar pesanan (S04) |
| 2. Berikutnya | Pertanyaan dan label di F01, status pengiriman, penawaran di balasan pesanan, promosi usulan agen |
| 3. Jika sudah stabil | F05, WhatsApp (S06), ubah dan batalkan pesanan, "Buat promosi", ubah stok (S07) |
| 4. Boleh hanya tampilan | Pelanggan (S08), Pengaturan (S09), Beranda |

| Tanggal | Hasil |
|---|---|
| 31 Desember | Spesifikasi disetujui, proyek dibuat, basis data dan data demo siap, *deployment* pertama; akun Meta, nomor uji, dan ponsel tim terdaftar |
| 1 Januari | Pesanan di F01, F02, *web chat* dengan mode demo |
| 2 Januari | F04 dan catatan langkah; alur lengkap pertama berjalan di tautan publik |
| 3 Januari | F03, pertanyaan dan label, penanganan kesalahan, pengujian pembacaan, sambungan WhatsApp |
| 4 Januari | F05, perubahan pesanan. **Pendaftaran ditutup; pastikan tim sudah terdaftar.** |
| 5 Januari | Hanya perbaikan; video, tangkapan layar, poster, proposal |
| 6 Januari | Pemeriksaan akhir dan pengumpulan sebelum pukul 18.00 agar masih ada waktu sebelum batas 23.59 |

**Batas pemotongan:** jika prioritas 1 belum berjalan dari awal sampai akhir di tautan publik pada 4 Januari pukul 12.00, semua isi prioritas 3 dipindahkan ke rencana lanjutan. Jika WhatsApp belum stabil pada waktu yang sama, video dan *live demo* memakai *web chat*, lalu S06 dipindahkan ke rencana lanjutan. Hapus fitur yang dipotong dari antarmuka, proposal, dan video.

**Pembagian kerja:** setiap bidang memerlukan satu penanggung jawab yang mampu menjelaskannya: (a) agen dan *tool*, (b) harga, stok, dan eksekusi, (c) antarmuka, (d) data, pengujian, dan dokumen. Jika anggota kurang dari empat orang, gabungkan beberapa bidang.

## 13. Fitur bonus dan rencana lanjutan

Bonus, hanya setelah F01–F05 stabil:

- **B01:** surat jalan dalam bentuk PDF.

Rencana setelah kompetisi:

- *Demand Insight*: ringkasan permintaan menurut produk, pelanggan, dan waktu.
- WhatsApp dengan nomor milik perusahaan untuk pelanggan asli, dan koneksi ke ERP.
- Pembacaan foto dan pesan suara.
- Batas kredit dan minimal pesanan.
- Lebih dari satu perusahaan, dan katalog untuk industri lain.
- Satuan seperti lusin dan kodi, mengulang pesanan sebelumnya, dan pesanan lewat telepon.

## 14. Pemeriksaan terhadap guidebook

| Ketentuan | Dipenuhi oleh |
|---|---|
| Lebih dari sekadar jawaban teks | F04 membuat, mengubah, dan membatalkan pesanan serta mengunci stok; F03 mengirim promosi |
| *Tool calling* | Bagian 5; terlihat di S03 |
| Perencanaan dan penyesuaian | Koordinator memberi label, bertanya, lanjut, atau mencari pengganti sesuai keadaan |
| Persetujuan manusia sebelum aksi kritis | F04 dan gerbang persetujuan |
| 3–5 fitur utama | F01–F05 |
| Aplikasi berjalan dengan antarmuka dan *backend* | Bagian 8 dan 10 |
| Aplikasi dapat dicoba tanpa hambatan | Mode demo (S02) tanpa *login*, dan akun demo publik untuk sales (S01) |
| Data sintetis | Bagian 9; ponsel WhatsApp milik anggota tim yang memberi persetujuan (S06) |
| Video demo 90 detik sampai 3 menit dalam satu rekaman | Pesanan tidak jelas → pertanyaan → kartu pesanan → persetujuan → balasan → istilah dipelajari |

Guidebook mewajibkan penggunaan alat AI dideklarasikan dalam Surat Pernyataan Orisinalitas, termasuk penggunaan Claude untuk dokumen ini dan desain UI. Guidebook menyebut alat AI untuk *brainstorming*, dokumentasi, *debugging*, dan *refactoring*, tetapi tidak menyebut penulisan logika inti. Tim sebaiknya menulis logika inti sendiri atau bertanya kepada panitia sebelum memakai AI untuk bagian itu. Desain UI yang dapat diklik memakai contoh yang sudah diatur dan bukan kode produk.

## 15. Hal yang belum diputuskan

| Hal | Yang memutuskan | Paling lambat |
|---|---|---|
| Logo dan maskot | Tim | 5 Januari |
| Jumlah anggota, keahlian, dan penanggung jawab | Tim | 31 Desember |
| Teknologi dan penyedia LLM | Tim | 31 Desember |
| Pemilik akun Meta dan ponsel yang didaftarkan | Tim | 31 Desember |
| Apakah AI boleh dipakai untuk menulis logika inti | Panitia | Sebelum logika inti ditulis |
| Teks otomatis tetap di *web chat* (bagian 5, gerbang persetujuan nomor 5) | Tim | 1 Januari |
| Info toko di Pengaturan (S09). Ini belum ada di desain UI | Tim | 2 Januari |
| Menyesuaikan desain UI dengan hasil peninjauan: "Cari usulan" dan "Lihat proses" di Promosi, tanpa status "Digabung", stok lama dan baru ditampilkan untuk setiap barang | Tim | 2 Januari |
| Izin memakai wawancara dan nama perusahaan dalam proposal | Perusahaan dan kelompok pewawancara asal | Sebelum proposal selesai |
| Apakah ada tugas kuliah lama yang dipakai ulang dan harus dideklarasikan | Tim | 5 Januari |

Sebelum izin diperoleh, perusahaan hanya disebut sebagai "sebuah distributor perlengkapan tidur". Berkas wawancara dan `context.pdf` tidak boleh dimasukkan ke repositori publik.
