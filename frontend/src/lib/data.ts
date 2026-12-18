export const IMAGES = {
  logo: "/images/logo.webp",
  hero: "/images/hero.webp",
  heroBg: "/images/hero-bg.webp",
  heroSplash: "/images/hero-splash.webp",
  heroCup: "/images/hero-cup.webp",
  fav1: "/images/fav-1.webp",
  fav2: "/images/fav-2.webp",
  fav3: "/images/fav-3.webp",
  fav4: "/images/fav-4.webp",
  wajan: "/images/wajan.webp",
  cer: "/images/cer.webp",
  p1: "/images/p1.webp",
  p2: "/images/p2.webp",
  p3: "/images/p3.webp",
  p4: "/images/p4.webp",
  p5: "/images/p5.webp",
  a: "/images/a.webp",
  b: "/images/b.webp",
  c: "/images/c.webp",
  d: "/images/d.webp",
  e: "/images/e.webp",
  f: "/images/f.webp",
  g: "/images/g.webp",
  h: "/images/h.webp",
  map: "/images/map.webp",
  g1: "/images/g1.webp",
  g2: "/images/g2.webp",
  g3: "/images/g3.webp",
  g4: "/images/g4.webp",
  g5: "/images/g5.webp",
  g6: "/images/g6.webp",
  g7: "/images/g7.webp",
  g8: "/images/g8.webp",
  g9: "/images/g9.webp",
  g10: "/images/g10.webp",
} as const;

export type ImageKey = keyof typeof IMAGES;

export const MENU_IMAGE_KEYS = ["a", "b", "c", "d", "e", "f", "g", "h"] as const;

export interface MenuVariantOption {
  name: string;
  priceAdjustment: number;
}

export interface MenuVariantGroup {
  name: string;
  options: MenuVariantOption[];
}

export interface MenuItem {
  id: number;
  n: string;
  d: string;
  p: number;
  variants?: MenuVariantGroup[];
  c: number;
  i: ImageKey;
  image?: string;
  t: string;
  on: number;
  fav: boolean | number;
}

export function getMenuImageSrc(item: Pick<MenuItem, "i" | "image">): string {
  return item.image || IMAGES[item.i] || IMAGES.a;
}

export function getMenuStartingPrice(item: MenuItem): number {
  return (
    item.p +
    getMenuVariantGroups(item).reduce(
      (total, group) =>
        total +
        (group.options.length
          ? Math.min(
              ...group.options.map((option) => option.priceAdjustment),
            )
          : 0),
      0,
    )
  );
}

export function getMenuVariantGroups(item: MenuItem): MenuVariantGroup[] {
  if (item.variants?.length) return item.variants;

  const menuText = `${item.n} ${item.d} ${item.t}`
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .toLocaleLowerCase("id-ID");
  const groups: MenuVariantGroup[] = [];

  if (/\bkecil\b/.test(menuText) && /\bbesar\b/.test(menuText)) {
    groups.push({
      name: "Ukuran",
      options: ["Kecil", "Besar"].map((name) => ({
        name,
        priceAdjustment: 0,
      })),
    });
  }

  if (
    /\b(panas|hangat)\b/.test(menuText) &&
    /\b(dingin|es)\b/.test(menuText)
  ) {
    groups.push({
      name: "Penyajian",
      options: ["Hangat", "Es"].map((name) => ({
        name,
        priceAdjustment: 0,
      })),
    });
  }

  return groups;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isMenuVariantOption(value: unknown): value is MenuVariantOption {
  return (
    isRecord(value) &&
    typeof value.name === "string" &&
    typeof value.priceAdjustment === "number" &&
    Number.isSafeInteger(value.priceAdjustment)
  );
}

function isMenuVariantGroup(value: unknown): value is MenuVariantGroup {
  return (
    isRecord(value) &&
    typeof value.name === "string" &&
    Array.isArray(value.options) &&
    value.options.every(isMenuVariantOption)
  );
}

function isLegacyMenuVariant(
  value: unknown,
): value is { name: string; price: number } {
  return (
    isRecord(value) &&
    typeof value.name === "string" &&
    typeof value.price === "number" &&
    Number.isSafeInteger(value.price)
  );
}

export function normalizeMenuVariants(
  value: unknown,
  basePrice: number,
): MenuVariantGroup[] {
  if (!Array.isArray(value) || value.length === 0) return [];

  if (value.every(isMenuVariantGroup)) {
    return value.map((group) => {
      if (!isMenuVariantGroup(group)) {
        throw new Error("Format grup varian menu tidak valid.");
      }
      return group;
    });
  }

  if (value.every(isLegacyMenuVariant)) {
    return [
      {
        name: "Varian",
        options: value.map((variant) => {
          if (!isLegacyMenuVariant(variant)) {
            throw new Error("Format varian menu lama tidak valid.");
          }
          return {
            name: variant.name,
            priceAdjustment: variant.price - basePrice,
          };
        }),
      },
    ];
  }

  throw new Error("Format varian menu tidak valid.");
}

export const CATEGORIES = [
  "Kopi Kayu Bakar",
  "Teh & Susu",
  "Jeruk Segar & Minuman Lain",
  "Milo",
  "Makanan & Kudapan",
] as const;

const RAW_MENU: Array<
  [string, string, number, number, ImageKey, string, MenuVariantGroup[]?]
> = [
  [
    "Kopi Hitam Ori",
    "Panas atau dingin, tersedia kecil, besar, atau es.",
    20000,
    0,
    "h",
    "#Pahit #Tradisional",
    [
      {
        name: "Varian",
        options: [
          { name: "Kecil", priceAdjustment: 0 },
          { name: "Besar", priceAdjustment: 2000 },
          { name: "Es", priceAdjustment: 2000 },
        ],
      },
    ],
  ],
  [
    "Kopi Susu",
    "Kopi susu panas atau dingin, tersedia kecil, besar, atau es.",
    23000,
    0,
    "c",
    "#Creamy",
    [
      {
        name: "Varian",
        options: [
          { name: "Kecil", priceAdjustment: 0 },
          { name: "Besar", priceAdjustment: 2000 },
          { name: "Es", priceAdjustment: 2000 },
        ],
      },
    ],
  ],
  [
    "Kopi Telur",
    "Kopi telur dengan pilihan 1, 2, atau 3 telur.",
    30000,
    0,
    "a",
    "#Creamy #Hangat",
    [
      {
        name: "Jumlah telur",
        options: [
          { name: "1 Telur", priceAdjustment: 0 },
          { name: "2 Telur", priceAdjustment: 3000 },
          { name: "3 Telur", priceAdjustment: 6000 },
        ],
      },
    ],
  ],
  [
    "Teh",
    "Teh panas atau es, tersedia kecil dan besar.",
    10000,
    1,
    "f",
    "#Wangi #Hangat",
    [
      {
        name: "Varian",
        options: [
          { name: "Kecil", priceAdjustment: 0 },
          { name: "Besar", priceAdjustment: 2000 },
          { name: "Es", priceAdjustment: 2000 },
        ],
      },
    ],
  ],
  [
    "Teh Susu",
    "Teh susu panas atau es, tersedia kecil dan besar.",
    17000,
    1,
    "e",
    "#Creamy",
    [
      {
        name: "Varian",
        options: [
          { name: "Kecil", priceAdjustment: 0 },
          { name: "Besar", priceAdjustment: 2000 },
          { name: "Es", priceAdjustment: 2000 },
        ],
      },
    ],
  ],
  [
    "Lemon Tea Es",
    "Lemon tea dingin yang segar.",
    15000,
    1,
    "e",
    "#Segar",
  ],
  [
    "Ci Wa Cing",
    "Racikan segar herbal khas warkop, manis menyegarkan.",
    15000,
    1,
    "e",
    "#Herbal",
  ],
  [
    "Es Jeruk",
    "Jeruk peras asli, dingin dan segar.",
    15000,
    2,
    "b",
    "#Segar",
  ],
  [
    "Jeruk Hangat",
    "Jeruk peras hangat dengan sentuhan gula batu.",
    13000,
    2,
    "b",
    "#Hangat",
  ],
  [
    "Milo",
    "Milo klasik, tersedia panas atau es.",
    15000,
    3,
    "b",
    "#Manis",
    [
      {
        name: "Varian",
        options: [
          { name: "Kecil", priceAdjustment: 0 },
          { name: "Besar", priceAdjustment: 2000 },
          { name: "Es", priceAdjustment: 2000 },
        ],
      },
    ],
  ],
  [
    "Es Melon You C",
    "Minuman melon segar dengan perpaduan rasa manis dan sensasi menyegarkan.",
    17000,
    3,
    "b",
    "#Manis #Segar",
  ],
  [
    "Roti Bakar Srikaya",
    "Roti bantal tebal dipanggang di atas bara arang, dibalut srikaya pandan.",
    18000,
    4,
    "d",
    "#Srikaya",
  ],
  [
    "Roti Telur",
    "Roti panggang dengan isian telur gurih.",
    18000,
    4,
    "d",
    "#Gurih",
  ],
  [
    "Telur 1/2 Matang",
    "Telur setengah matang gurih ala kopitiam.",
    10000,
    4,
    "d",
    "#Gurih",
  ],
  [
    "Siomay",
    "Siomay lembut dan gurih, disajikan rebus atau goreng.",
    20000,
    4,
    "d",
    "#Gurih",
    [
      {
        name: "Penyajian",
        options: [
          { name: "Rebus", priceAdjustment: 0 },
          { name: "Goreng", priceAdjustment: 0 },
        ],
      },
    ],
  ],
  [
    "Pisang Goreng",
    "Potongan pisang dengan balutan tepung renyah dan rasa manis alami.",
    22000,
    4,
    "d",
    "#Gorengan #Renyah",
  ],
  [
    "Pisang Keju",
    "Pisang kepok manis renyah bertabur gula aren dan wijen sangrai.",
    25000,
    4,
    "d",
    "#Gorengan #Manis",
  ],
  [
    "Tahu Bakso",
    "Tahu isi adonan bakso yang gurih dengan tekstur lembut dan kenyal.",
    20000,
    4,
    "d",
    "#Gurih",
  ],
  [
    "Pempek",
    "Pempek gurih dengan kuah cuko khas.",
    25000,
    4,
    "d",
    "#Gorengan",
  ],
  [
    "Singkong Goreng",
    "Singkong goreng dengan tekstur empuk di dalam dan renyah di luar.",
    22000,
    4,
    "d",
    "#Gorengan #Gurih",
  ],
];

export const INITIAL_MENU: MenuItem[] = RAW_MENU.map((m, idx) => ({
  id: idx + 1,
  n: m[0],
  d: m[1],
  p: m[2],
  c: m[3],
  i: m[4],
  t: m[5],
  variants: m[6] ?? [],
  on: 1,
  fav: [0, 1, 11, 15].includes(idx),
}));

export const NAV_LINKS = [
  { href: "/", key: "", label: "Beranda" },
  { href: "/cerita", key: "cerita", label: "Cerita Kopi" },
  { href: "/menu", key: "menu", label: "Menu" },
  { href: "/berita", key: "berita", label: "Berita" },
  { href: "/galeri", key: "galeri", label: "Galeri Suasana" },
  { href: "/lokasi", key: "lokasi", label: "Lokasi & Info" },
  { href: "/faq", key: "faq", label: "FAQ" },
] as const;

export interface StoryStep {
  title: string;
  subtitle: string;
  image: ImageKey;
  description: string;
  footer: string;
}

export const MAX_STORY_STEPS = 20;

export const STORY_STEPS: StoryStep[] = [
  {
    title: "Biji Kopi Pilihan",
    subtitle: "Hulu Bahan",
    image: "p1",
    description:
      "Dipetik matang sempurna dari kebun dataran kepulauan, disortir cermat demi kemurnian rasa sebelum tersentuh api.",
    footer: "Robusta Berkarakter Tebal & Minim Asam",
  },
  {
    title: "Sangrai Kayu Bakar",
    subtitle: "Sentuhan Bara",
    image: "p2",
    description:
      "Biji kopi disangrai menggunakan kayu bakar; panas kuali tebal mengunci aroma manis karamel alami.",
    footer: "Bara Kayu Buah Rambutan & Asam Tua",
  },
  {
    title: "Penggilingan Bubuk Segar",
    subtitle: "Tekstur & Kesegaran",
    image: "p3",
    description:
      "Digiling medium-coarse khusus warkop, menjaga ampas mengendap tenang tanpa rasa pahit berlebih.",
    footer: "Giling Berkala dalam Porsi Pas Seduh",
  },
  {
    title: "Peracikan & Penyeduhan Langsung",
    subtitle: "Keterampilan Barista",
    image: "p4",
    description:
      "Kopi diracik dan diseduh ketika dipesan; air mendidih dari teko leher panjang dialirkan presisi.",
    footer: "Suhu Mendidih 95°C — Seduh Dadakan",
  },
  {
    title: "Siap Disajikan di Meja Ulin",
    subtitle: "Muara Pertemuan",
    image: "p5",
    description:
      "Secangkir kopi siap dinikmati. Sederhana, hangat, dan tetap mempertahankan karakter racikan Starbud.",
    footer: "Teman Ngobrol Warga Selasar Citra Niaga",
  },
];

export interface PromoBeranda {
  aktif: boolean;
  badge: string;
  diskon: string;
  judul: string;
  deskripsi: string;
  kode: string;
  catatan: string;
  bannerUrl: string;
}

export const DEFAULT_PROMO: PromoBeranda = {
  aktif: true,
  badge: "PROMO",
  diskon: "5%",
  judul: "Ngopi Asyik, Harga Menarik.",
  deskripsi:
    "Nikmati potongan spesial hari ini untuk setiap seduhan kopi kayu bakar dan kudapan hangat di kedai.",
  kode: "STARBUD5",
  catatan: "",
  bannerUrl: IMAGES.g2,
};

export interface HeroSlide {
  src: string;
  alt: string;
}

export const HERO_SLIDES: HeroSlide[] = [
  {
    src: IMAGES.g10,
    alt: "Seduhan kopi dengan teko tembaga di atas bara kayu bakar Starbud",
  },
  {
    src: IMAGES.wajan,
    alt: "Proses sangrai biji kopi tradisional di atas wajan kayu bakar",
  },
  {
    src: IMAGES.g2,
    alt: "Peracikan dan penuangan seduhan kopi Starbud secara langsung",
  },
  {
    src: IMAGES.cer,
    alt: "Peracik menyangrai kopi dengan alat tradisional di atas kayu bakar",
  },
  {
    src: IMAGES.p3,
    alt: "Bubuk kopi segar dan biji kopi yang siap diseduh",
  },
];

export interface GalleryItem {
  key: ImageKey;
  index: number;
  title: string;
  time: string;
  aspect: string;
  rotate: string;
}

export const GALLERY_ITEMS: GalleryItem[] = [
  { key: "g1", index: 1, title: "Pendar Lentera & Plang Kayu", time: "", aspect: "4/3", rotate: "-1.5deg" },
  { key: "g2", index: 2, title: "Seduh Kain Belacu & Uap Panas", time: "", aspect: "3/4", rotate: "1deg" },
  { key: "g3", index: 3, title: "Perjumpaan Tanpa Sekat", time: "", aspect: "4/3", rotate: "-.8deg" },
  { key: "g4", index: 4, title: "Sangrai Biji di Wajan Besi", time: "", aspect: "3/4", rotate: "1.2deg" },
  { key: "g5", index: 5, title: "Suasana Selasar Starbud", time: "", aspect: "4/3", rotate: "-1deg" },
  { key: "g6", index: 6, title: "Warga & Nada Akustik", time: "", aspect: "4/3", rotate: ".8deg" },
  { key: "g7", index: 7, title: "Gerimis di Paving Arkade", time: "", aspect: "4/3", rotate: "-1.2deg" },
  { key: "g8", index: 8, title: "Rak Kaleng Seng & Biji Kopi", time: "", aspect: "4/3", rotate: "1deg" },
  { key: "g9", index: 9, title: "Seduhan Cangkir Kaca Buram", time: "", aspect: "4/3", rotate: "-.6deg" },
  { key: "g10", index: 10, title: "Lentera Tembaga di Kedai", time: "", aspect: "4/3", rotate: "1deg" },
];

export const FAQ_ITEMS: Array<[string, string]> = [
  [
    "Di mana lokasi Warkop Starbud?",
    "Kawasan Cagar Budaya Citra Niaga Blok B-14, Jalan Niaga Utara, Pelabuhan, Kota Samarinda, Kalimantan Timur 75112. Letaknya di area selasar arkade kayu dengan deretan bangku ulin yang mudah dijangkau dari gerbang utama.",
  ],
  [
    "Kapan jam operasional Starbud?",
    "Setiap hari, Senin sampai Minggu, pukul 06.00 — 17.00 WITA. Pesanan terakhir 30 menit sebelum tutup.",
  ],
  [
    "Apa saja menu yang tersedia?",
    "Kopi kayu bakar, teh & susu, jeruk segar, Milo, serta makanan & kudapan. Lihat selengkapnya di halaman Menu.",
  ],
  [
    "Berapa kisaran harga menu di Starbud?",
    "Mulai Rp 10.000 hingga sekitar Rp 36.000, tanpa pajak tersembunyi.",
  ],
  [
    "Bagaimana proses pengolahan kopi menggunakan kayu bakar?",
    "Biji disangrai di atas bara kayu, digiling segar, lalu diracik dan diseduh saat dipesan. Lihat halaman Cerita Kopi.",
  ],
  [
    "Apa yang membuat kopi Starbud memiliki cita rasa khas?",
    "Sangrai kayu bakar mengunci aroma manis karamel alami dengan karakter robusta yang tebal dan minim asam.",
  ],
  [
    "Bagaimana cara menuju lokasi Starbud?",
    "Gunakan tombol Buka Petunjuk Arah di halaman Lokasi & Info.",
  ],
  [
    "Bagaimana cara menghubungi Starbud?",
    "WhatsApp +62 812-5890-1989 atau Instagram @warkopstarbud.",
  ],
];

export const DEFAULT_FACILITIES: Array<[string, string]> = [
  ["WiFi Cepat & Stabil", "Koneksi internet cepat dan stabil untuk bekerja maupun bersantai."],
  ["Area Duduk Nyaman", "Pilihan bangku kayu ulin dan bale santai untuk ngopi lebih lama."],
  ["Colokan Listrik di Setiap Area", "Stopkontak mudah dijangkau di setiap sudut meja pengunjung."],
  ["Ruangan Ber-AC", "Area dalam ruangan sejuk dan nyaman sepanjang hari."],
];

export const DEFAULT_LOGS = [
  "Pembaruan harga menu sajian — Es Kopi Susu Gula Aren disesuaikan menjadi Rp 11.000.",
  "Penambahan 1 foto dokumentasi baru.",
];

export interface SalesRow {
  n: string;
  q: number;
  s: number;
}

export const DEFAULT_SALES: SalesRow[] = [
  { n: "Kopi Hitam Original", q: 842, s: 842 * 5000 },
  { n: "Es Kopi Susu Gula Aren", q: 612, s: 612 * 12000 },
  { n: "Pisang Goreng Pasir", q: 480, s: 480 * 10000 },
  { n: "Kopi Jahe Bara", q: 180, s: 180 * 10000 },
];

export const AI_AUDIENCES = [
  "Mahasiswa Nugas",
  "Pekerja WFH / Remote",
  "Komunitas Motor / Nongkrong",
  "Penikmat Kopi Tradisional",
] as const;

export const AI_FORMATS = [
  "Edukasi Sangrai Kayu",
  "Promo / Diskon Malam",
  "Story Keseharian",
  "Behind The Pawon",
] as const;

export const AI_HOOKS = [
  "Bara Api Tak Pernah Padam, Deadline Skripsi Pasti Terlewati.",
  "Satu Tungku, Seribu Cerita Malam.",
  "Seduhan Arang yang Bikin Obrolan Lupa Waktu.",
] as const;

export type SiteSettings = Record<string, string>;

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  h1: "WARUNG KOPI STARBUD",
  h2: "Tempat Singgah,\nCerita Secangkir Kopi.",
  h3: "Warung kopi tradisional dengan aroma asap kayu pilihan dan biji kopi lokal yang disangrai dengan tangan. Tempat singgah hangat untuk satu cangkir atau sepanjang malam.",
  h4: "06.00 - 17.00 WITA",
  h5: "Citra Niaga Blok B-14, Pelabuhan, Kec. Samarinda Kota, Kota Samarinda",
  h6: "CERITA STARBUD",
  h7: "Di Starbud, kami memanggang biji kopi menggunakan kayu bakar. Cara ini sudah menjadi bagian dari tradisi, dan dipercaya mampu menghadirkan aroma khas serta rasa yang lebih dalam pada setiap cangkir.",
  h8: "Kisah Starbud",
  h9: "/images/hero-splash.webp",
  h10: IMAGES.wajan,
  s1: "SEJARAH KOPI STARBUD (WEB)",
  s2: "",
  s3: "Warkop Starbud berawal dari kecintaan terhadap kopi tradisional yang diwariskan secara turun-temurun dalam keluarga. Sebagai generasi ketiga, kami tetap mempertahankan resep dan cara pengolahan kopi yang telah dipelajari dari orang tua, mulai dari proses menyangrai biji kopi mentah hingga menjadi secangkir kopi siap disajikan.\n\nStarbud resmi berdiri pada 2 Februari 2022, setelah masa pandemi COVID-19 mulai mereda. Usaha ini menjadi langkah untuk bangkit kembali setelah usaha sebelumnya mengalami kegagalan akibat pandemi. Dengan dukungan seorang sahabat yang membantu menyediakan tempat usaha dan pendanaan awal, perjalanan Starbud pun dimulai.\n\nBerbekal pengalaman dan pengetahuan yang diwariskan keluarga, kami kembali menekuni pengolahan kopi tradisional sebagai bagian dari usaha ini. Setiap proses dikerjakan dengan tetap menjaga cara pengolahan yang telah diwariskan dari generasi ke generasi.\n\nHingga saat ini, Warkop Starbud terus berjalan dan mempertahankan cita rasa kopi tradisional sebagai bagian dari perjalanan dan identitas kami. Kami berharap Starbud dapat terus berkembang dan menjadi tempat bagi setiap orang untuk menikmati kopi serta kebersamaan.",
  s4: "Biji Kopi Pilihan|Sangrai Kayu Bakar|Penggilingan Bubuk Segar|Peracikan & Penyeduhan Langsung|Siap Disajikan di Meja Ulin",
  s5: "Satu Proses, Satu Cangkir Cerita.",
  s6: "Setiap proses pengolahan menjadi bagian dari tradisi Starbud dalam menyajikan kopi, dari sangrai hingga ke meja pelanggan.",
  s7: IMAGES.f,
  l1: "Jl. Rimba Kopi No. 12, Kawasan Budaya, Sleman, DI Yogyakarta",
  l2: "100m timur Gapura Gerbang Rimba, samping sanggar ukir bambu.",
  l3: "-6.2088, 106.8456",
  l4: "06.00 - 17.00 WITA",
  l5: "06.00 - 17.00 WITA",
  l6: "06.00 - 17.00 WITA",
  l7: "+62 812-5890-1989",
  l8: "WiFi Cepat & Stabil|Area Duduk Nyaman|Colokan Listrik di Setiap Area|Ruangan Ber-AC",
  g1: "STARBUD",
  g2: "Citra Niaga · Samarinda",
  g3: "Buka Sekarang · Sampai 11 pm",
  g4: "Selalu hangat saat senja berlabuh di tepian Mahakam.",
  g5: "Merawat tradisi tongkrongan warkop bersahaja lewat sangrai kayu arang, biji kopi kepulauan, dan keramahan meja panjang sejak 1989.",
  g6: "@warkopstarbud",
  g7: "https://maps.google.com/?q=Citra+Niaga+Samarinda+Warkop+Starbud",
};
