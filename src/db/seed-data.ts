import type { Fact } from "./types";

// Data contoh. Semua nama, nomor, dan harga di berkas ini fiktif.

export const SALES_NAME = "Rani";
// Nomor pertama untuk pesanan yang dibuat di aplikasi.
export const NEXT_ORDER_NUMBER = 8;

type SeedCompany = { key: string; name: string; goodsType: string; city: string; logoColor: string };

// Griya Senja memiliki data lengkap. Lima penjual terakhir hanya muncul di pencarian.
export const COMPANIES: SeedCompany[] = [
  { key: "griya", name: "Griya Senja", goodsType: "Perlengkapan tidur", city: "Bandung", logoColor: "#2b66cc" },
  { key: "linen", name: "Linen Awan", goodsType: "Handuk dan linen", city: "Semarang", logoColor: "#0b7a94" },
  { key: "kapas", name: "Rumah Kapas", goodsType: "Bantal dan guling", city: "Solo", logoColor: "#33339b" },
  { key: "dapur", name: "Dapur Ceria", goodsType: "Alat dapur", city: "Surabaya", logoColor: "#a34a12" },
  { key: "tirai", name: "Tirai Senada", goodsType: "Gorden dan karpet", city: "Bandung", logoColor: "#7a3f9d" },
  { key: "camilan", name: "Camilan Nusa", goodsType: "Makanan ringan", city: "Malang", logoColor: "#a32a56" },
  { key: "pena", name: "Pena Jaya", goodsType: "Alat tulis", city: "Yogyakarta", logoColor: "#2f6b3a" },
  { key: "resik", name: "Rumah Resik", goodsType: "Alat kebersihan", city: "Jakarta", logoColor: "#1f6f78" },
];

export const PRODUCTS = [
  { name: "Sprei Melati Biru", type: "sprei", description: "Sprei motif bunga melati, warna biru" },
  { name: "Sprei Mawar Biru", type: "sprei", description: "Sprei motif bunga mawar, warna biru" },
  { name: "Sprei Laut Biru", type: "sprei", description: "Sprei motif ombak, warna biru" },
  { name: "Bedcover Senja", type: "bedcover", description: "Bedcover polos, warna jingga" },
  { name: "Bedcover Laut Biru", type: "bedcover", description: "Bedcover motif ombak, warna biru" },
  { name: "Sarung Bantal Awan", type: "sarung bantal", description: "Sarung bantal motif awan, warna putih" },
];

export type SeedVariant = {
  sku: string;
  product: string;
  name: string;
  size: string;
  price: number;
  locked: number;
  batches: [quantity: number, daysAgo: number][];
};

export const VARIANTS: SeedVariant[] = [
  { sku: "SPR-MLB-180", product: "Sprei Melati Biru", name: "King", size: "180x200", price: 200_000, locked: 15, batches: [[40, 45]] },
  { sku: "SPR-MLB-160", product: "Sprei Melati Biru", name: "Queen", size: "160x200", price: 180_000, locked: 10, batches: [[40, 60]] },
  { sku: "SPR-MWB-180", product: "Sprei Mawar Biru", name: "King", size: "180x200", price: 205_000, locked: 4, batches: [[22, 72]] },
  { sku: "SPR-MWB-160", product: "Sprei Mawar Biru", name: "Queen", size: "160x200", price: 185_000, locked: 6, batches: [[18, 38]] },
  { sku: "SPR-LTB-180", product: "Sprei Laut Biru", name: "King", size: "180x200", price: 200_000, locked: 0, batches: [[16, 205]] },
  { sku: "SPR-LTB-160", product: "Sprei Laut Biru", name: "Queen", size: "160x200", price: 180_000, locked: 0, batches: [[24, 240]] },
  { sku: "BDC-SNJ-180", product: "Bedcover Senja", name: "King", size: "180x200", price: 350_000, locked: 5, batches: [[35, 95]] },
  { sku: "BDC-SNJ-160", product: "Bedcover Senja", name: "Queen", size: "160x200", price: 320_000, locked: 8, batches: [[8, 110]] },
  { sku: "BDC-LTB-160", product: "Bedcover Laut Biru", name: "Queen", size: "160x200", price: 310_000, locked: 0, batches: [[14, 285]] },
  { sku: "SRB-AWN-50", product: "Sarung Bantal Awan", name: "50x70", size: "50x70", price: 35_000, locked: 0, batches: [[20, 195], [40, 30]] },
];

// Lima toko pertama memiliki akun di chat agen.
export const SHOPS: { name: string; discount: number; hasAccount?: boolean }[] = [
  { name: "Toko Mawar", discount: 6, hasAccount: true },
  { name: "Toko Anggrek", discount: 3, hasAccount: true },
  { name: "Toko Cempaka", discount: 3, hasAccount: true },
  { name: "Toko Kenanga", discount: 3, hasAccount: true },
  { name: "Toko Anyelir", discount: 6, hasAccount: true },
  { name: "Toko Dahlia", discount: 6 },
  { name: "Toko Teratai", discount: 6 },
  { name: "Toko Kemuning", discount: 6 },
  { name: "Toko Kamboja", discount: 3 },
  { name: "Toko Flamboyan", discount: 3 },
  { name: "Toko Melur", discount: 3 },
  { name: "Toko Cendana", discount: 3 },
  { name: "Toko Seruni", discount: 3 },
];

export type SeedOrder = {
  shop: string;
  number: string;
  daysAgo: number;
  status: "PREPARING" | "SHIPPED" | "RECEIVED";
  lines: [sku: string, quantity: number, offerPercent?: number][];
};

const received = (
  shop: string,
  number: string,
  daysAgo: number,
  ...lines: SeedOrder["lines"]
): SeedOrder => ({ shop, number, daysAgo, status: "RECEIVED", lines });

const preparing = (
  shop: string,
  number: string,
  daysAgo: number,
  ...lines: SeedOrder["lines"]
): SeedOrder => ({ shop, number, daysAgo, status: "PREPARING", lines });

// Pesanan yang masih disiapkan berjumlah sama dengan stok terkunci di VARIANTS.
export const ORDERS: SeedOrder[] = [
  received("Toko Mawar", "INV-0431", 21, ["SPR-MLB-180", 15]),
  received("Toko Mawar", "INV-0418", 38, ["SPR-MLB-180", 12], ["BDC-SNJ-180", 4]),
  received("Toko Mawar", "INV-0402", 59, ["SPR-MWB-180", 8]),
  received("Toko Mawar", "INV-0389", 80, ["SPR-MLB-180", 10]),
  received("Toko Kenanga", "INV-0436", 14, ["BDC-LTB-160", 3, 15]),
  received("Toko Kenanga", "INV-0411", 47, ["SPR-MWB-160", 10]),
  received("Toko Kenanga", "INV-0395", 71, ["SPR-MLB-160", 8]),
  received("Toko Anggrek", "INV-0434", 17, ["SPR-MWB-160", 6]),
  received("Toko Anggrek", "INV-0421", 35, ["SPR-MLB-160", 10]),
  received("Toko Anggrek", "INV-0407", 54, ["SPR-MLB-160", 8]),
  received("Toko Anggrek", "INV-0392", 75, ["BDC-SNJ-180", 2]),
  received("Toko Dahlia", "INV-0433", 18, ["SPR-MWB-180", 10]),
  received("Toko Dahlia", "INV-0415", 42, ["SPR-MLB-180", 8]),
  received("Toko Dahlia", "INV-0398", 65, ["SPR-LTB-180", 4]),
  received("Toko Cempaka", "INV-0430", 22, ["SPR-MLB-180", 6]),
  received("Toko Cempaka", "INV-0410", 50, ["SPR-MWB-180", 5]),
  received("Toko Teratai", "INV-0428", 24, ["BDC-SNJ-180", 6]),
  received("Toko Teratai", "INV-0408", 52, ["SPR-MLB-180", 10]),
  received("Toko Seruni", "INV-0419", 37, ["SPR-MWB-160", 8]),
  received("Toko Flamboyan", "INV-0425", 29, ["SPR-MWB-160", 5]),
  received("Toko Cendana", "INV-0420", 36, ["SPR-MWB-160", 6]),
  received("Toko Cendana", "INV-0412", 46, ["SPR-MLB-160", 5]),
  received("Toko Kemuning", "INV-0423", 31, ["SPR-MLB-180", 20]),
  received("Toko Kemuning", "INV-0399", 64, ["SPR-MLB-180", 15]),
  received("Toko Melur", "INV-0422", 34, ["BDC-SNJ-180", 4]),
  received("Toko Kamboja", "INV-0426", 28, ["SPR-MWB-180", 4]),
  preparing("Toko Kemuning", "SO-0001", 2.4, ["SPR-MLB-180", 15]),
  preparing("Toko Melur", "SO-0002", 2.3, ["BDC-SNJ-180", 5]),
  preparing("Toko Seruni", "SO-0003", 2.2, ["SPR-MWB-160", 6]),
  preparing("Toko Kamboja", "SO-0004", 2.1, ["SPR-MWB-180", 4]),
  preparing("Toko Teratai", "SO-0005", 2, ["BDC-SNJ-160", 8]),
  preparing("Toko Flamboyan", "SO-0006", 1.5, ["SPR-MLB-160", 10]),
  { shop: "Toko Cendana", number: "SO-0007", daysAgo: 1, status: "SHIPPED", lines: [["SPR-LTB-160", 12]] },
];

export type SeedMessage = ["customer" | "sales", minutesAgo: number, text: string];

export type SeedOrderCard = {
  type: "ORDER";
  lines: { sku: string; quantity: number; sourceText: string; learnedTerm?: string }[];
  offers?: { sku: string; discountPercent: number; reason: string }[];
  term?: { term: string; product: string };
};

export type SeedCard =
  | SeedOrderCard
  | { type: "QUESTION"; replyText: string }
  | { type: "ANSWER"; replyText?: string; facts: Fact[] };

export type SeedChat = {
  shop: string;
  label: "ORDER" | "QUESTION" | "MANUAL";
  status:
    | "WAITING_APPROVAL"
    | "WAITING_CUSTOMER"
    | "FAILED"
    | "COMPLETED"
    | "ANSWERED"
    | "REJECTED";
  // Pesan lama yang tidak termasuk permintaan ini.
  earlier?: SeedMessage[];
  messages: SeedMessage[];
  // Jumlah pesan pelanggan terakhir yang belum dibaca sales.
  unread?: number;
  card?: SeedCard;
  rejectReason?: string;
  orderNumber?: string;
  failure?: string;
};

const DAY = 24 * 60;
const SYSTEM = "dari sistem";

export const CHATS: SeedChat[] = [
  {
    shop: "Toko Mawar",
    label: "ORDER",
    status: "WAITING_APPROVAL",
    unread: 1,
    earlier: [
      ["customer", 4 * DAY + 20, "Kak, bedcover senja king ready 10?"],
      ["sales", 4 * DAY + 14, "Ada Kak. Bedcover Senja King tersedia saat ini 24 buah. Mau pesan berapa?"],
      ["customer", 4 * DAY + 11, "nanti aku kabari lagi ya kak"],
    ],
    messages: [
      ["customer", 6, "Mba, kirim sprei bunga biru 20, sama bedcover senja king 10"],
      ["sales", 3, "Untuk sprei bunga biru, maksudnya Melati Biru atau Mawar Biru? Ukurannya King 180x200 atau Queen 160x200?"],
      ["customer", 1, "Yang melati, king"],
    ],
    card: {
      type: "ORDER",
      lines: [
        { sku: "SPR-MLB-180", quantity: 20, sourceText: "sprei bunga biru 20" },
        { sku: "BDC-SNJ-180", quantity: 10, sourceText: "bedcover senja king 10" },
      ],
      offers: [{ sku: "SPR-LTB-160", discountPercent: 10, reason: "Sering membeli sprei biru" }],
      term: { term: "bunga biru", product: "Sprei Melati Biru" },
    },
  },
  {
    shop: "Toko Anggrek",
    label: "ORDER",
    status: "WAITING_APPROVAL",
    unread: 1,
    messages: [["customer", 4, "Kak, sprei bunga biru 5 ya"]],
    card: {
      type: "QUESTION",
      replyText:
        "Untuk sprei bunga biru, maksudnya Melati Biru atau Mawar Biru? Ukurannya King 180x200 atau Queen 160x200?",
    },
  },
  {
    shop: "Toko Kenanga",
    label: "ORDER",
    status: "WAITING_APPROVAL",
    unread: 1,
    messages: [["customer", 9, "Pagi, minta sprei melati biru king 10 sama mawar biru queen 20"]],
    card: {
      type: "ORDER",
      lines: [
        { sku: "SPR-MLB-180", quantity: 10, sourceText: "sprei melati biru king 10" },
        { sku: "SPR-MWB-160", quantity: 20, sourceText: "mawar biru queen 20" },
      ],
      offers: [
        {
          sku: "SPR-LTB-160",
          discountPercent: 10,
          reason: "Pengganti sejenis dan seukuran untuk Mawar Biru yang kurang",
        },
      ],
    },
  },
  {
    shop: "Toko Kamboja",
    label: "ORDER",
    status: "WAITING_APPROVAL",
    messages: [["customer", 13, "Kak, mawar king 6 lagi ya, sama bedcover senja queen 3"]],
    card: {
      type: "ORDER",
      lines: [
        { sku: "SPR-MWB-180", quantity: 6, sourceText: "mawar king 6", learnedTerm: "mawar" },
        { sku: "BDC-SNJ-160", quantity: 3, sourceText: "bedcover senja queen 3" },
      ],
    },
  },
  {
    shop: "Toko Cempaka",
    label: "QUESTION",
    status: "WAITING_APPROVAL",
    messages: [["customer", 16, "Melati biru king ada kak?"]],
    card: {
      type: "ANSWER",
      replyText: "Ada Kak. Sprei Melati Biru King tersedia saat ini 25 buah. Mau pesan berapa?",
      facts: [
        { label: "Barang", value: "Sprei Melati Biru King (SPR-MLB-180)", source: SYSTEM },
        { label: "Stok bebas", value: "25 buah", source: SYSTEM },
      ],
    },
  },
  {
    shop: "Toko Flamboyan",
    label: "MANUAL",
    status: "WAITING_APPROVAL",
    messages: [
      ["customer", 26, "Siang kak"],
      ["customer", 25, "Barangnya cacat, saya mau retur"],
    ],
  },
  {
    shop: "Toko Dahlia",
    label: "ORDER",
    status: "WAITING_CUSTOMER",
    messages: [
      ["customer", 45, "bedcover senja 8 ya kak"],
      ["sales", 38, "Untuk bedcover senja, ukurannya King 180x200 atau Queen 160x200?"],
    ],
    card: {
      type: "QUESTION",
      replyText: "Untuk bedcover senja, ukurannya King 180x200 atau Queen 160x200?",
    },
  },
  {
    shop: "Toko Melur",
    label: "ORDER",
    status: "FAILED",
    earlier: [
      ["customer", 60, "Sprei mawar biru king ada kak?"],
      ["sales", 56, "Ada Kak. Sprei Mawar Biru King tersedia saat ini 18 buah. Mau pesan berapa?"],
    ],
    messages: [["customer", 52, "oke kirim 10"]],
    failure: "Dihentikan karena melewati batas 60 detik.",
  },
  {
    shop: "Toko Teratai",
    label: "QUESTION",
    status: "ANSWERED",
    messages: [
      ["customer", 80, "Buka sampai jam berapa?"],
      ["sales", 75, "Kami buka sampai jam 17.00, Kak."],
    ],
  },
  {
    shop: "Toko Cendana",
    label: "ORDER",
    status: "COMPLETED",
    messages: [
      ["customer", DAY + 12, "Pesan sprei laut biru queen 12 kak"],
      ["sales", DAY - 1, "Baik, pesanannya kami siapkan ya."],
    ],
    card: {
      type: "ORDER",
      lines: [{ sku: "SPR-LTB-160", quantity: 12, sourceText: "sprei laut biru queen 12" }],
    },
    orderNumber: "SO-0007",
  },
  {
    shop: "Toko Anyelir",
    label: "QUESTION",
    status: "WAITING_APPROVAL",
    messages: [["customer", 95, "Makasih kak"]],
    card: { type: "ANSWER", replyText: "Sama-sama Kak.", facts: [] },
  },
  {
    shop: "Toko Seruni",
    label: "QUESTION",
    status: "ANSWERED",
    messages: [
      ["customer", 3 * DAY + 7, "Ada gorden merah?"],
      ["sales", 3 * DAY, "Maaf Kak, kami tidak menjual gorden."],
    ],
  },
  {
    shop: "Toko Kemuning",
    label: "ORDER",
    status: "REJECTED",
    messages: [["customer", 5 * DAY, "sprei polos abu king 200, bisa kirim hari ini?"]],
    card: {
      type: "QUESTION",
      replyText: "Maaf Kak, sprei polos abu belum ada. Mau lihat motif lain?",
    },
    rejectReason: "Barang tidak ada di katalog",
  },
];

// Toko Mawar juga pernah chat dengan dua penjual lain.
export const OTHER_CHATS: { company: string; messages: SeedMessage[] }[] = [
  {
    company: "linen",
    messages: [
      ["customer", 1.01 * DAY, "Handuk putih besar 12, masih ada?"],
      ["sales", DAY, "Masih ada, Kak. Mau dikirim besok?"],
    ],
  },
  {
    company: "kapas",
    messages: [
      ["customer", 4.1 * DAY, "Bantal tidur 10 ya"],
      ["sales", 4 * DAY, "Siap, Kak. 10 bantal tidur sudah dikirim siang ini."],
    ],
  },
];

export type SeedPromotion = {
  shop: string;
  items: [sku: string, discountPercent: number][];
  reason: string;
  status: "PROPOSED" | "REJECTED_BY_SALES" | "SENT" | "SEND_FAILED" | "DECLINED" | "USED" | "EXPIRED";
  // Untuk promosi yang gagal, ini waktu percobaan kirimnya.
  sentDaysAgo?: number;
  answer?: string;
  reply?: string;
  rejectReason?: string;
  orderNumber?: string;
};

export const PROMOTIONS: SeedPromotion[] = [
  { shop: "Toko Mawar", items: [["SPR-LTB-160", 10]], reason: "Sprei biru ada di semua pesanannya.", status: "PROPOSED" },
  { shop: "Toko Cendana", items: [["SPR-LTB-180", 10], ["BDC-LTB-160", 15]], reason: "Sprei biru ada di 3 dari 3 pesanannya.", status: "PROPOSED" },
  { shop: "Toko Anggrek", items: [["SPR-LTB-160", 10]], reason: "Sprei biru ukuran Queen ada di 3 dari 4 pesanannya.", status: "PROPOSED" },
  { shop: "Toko Cempaka", items: [["SPR-LTB-180", 10]], reason: "Sprei biru ukuran King ada di semua pesanannya.", status: "SENT", sentDaysAgo: 3 },
  { shop: "Toko Teratai", items: [["BDC-LTB-160", 15]], reason: "Pernah membeli bedcover.", status: "SEND_FAILED", sentDaysAgo: 2 },
  { shop: "Toko Kenanga", items: [["BDC-LTB-160", 15]], reason: "Sering memesan ukuran Queen.", status: "USED", sentDaysAgo: 15, answer: "Mau", orderNumber: "INV-0436" },
  { shop: "Toko Anggrek", items: [["BDC-LTB-160", 15]], reason: "Pernah membeli bedcover.", status: "REJECTED_BY_SALES", rejectReason: "Pelanggan baru saja memesan" },
  { shop: "Toko Kemuning", items: [["SPR-LTB-180", 10]], reason: "Sprei biru ukuran King ada di semua pesanannya.", status: "DECLINED", sentDaysAgo: 4, answer: "Tidak dulu", reply: "Baik Kak, terima kasih. Kabari saja kalau butuh." },
  { shop: "Toko Dahlia", items: [["SPR-LTB-160", 10]], reason: "Sprei biru ada di semua pesanannya.", status: "EXPIRED", sentDaysAgo: 19 },
];

export const TERMS: {
  shop: string;
  term: string;
  product: string;
  source: "LEARNED" | "MANUAL";
  daysAgo: number;
}[] = [
  { shop: "Toko Kamboja", term: "mawar", product: "Sprei Mawar Biru", source: "LEARNED", daysAgo: 28 },
  { shop: "Toko Kenanga", term: "bc senja", product: "Bedcover Senja", source: "MANUAL", daysAgo: 21 },
  { shop: "Toko Cendana", term: "motif ombak", product: "Sprei Laut Biru", source: "LEARNED", daysAgo: 12 },
];
