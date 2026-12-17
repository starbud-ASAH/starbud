import {
  getMenuStartingPrice,
  getMenuVariantGroups,
  type MenuItem,
} from "./data.js";
import { rp } from "./utils.js";

export const CHATBOT_GREETING =
  "Halo! Saya asisten Starbud. Tanya jam buka, lokasi, menu, atau minta rekomendasi seduhan.";

export const CHATBOT_STARTERS = [
  "Menu & harga apa saja?",
  "Di mana lokasi Starbud?",
  "Buka jam berapa?",
  "Apakah ada Wi-Fi dan colokan?",
  "Bisa bayar pakai QRIS?",
  "Ada promo atau diskon?",
] as const;

export const CHATBOT_FALLBACK_SUGGESTIONS = [
  "Menu & harga apa saja?",
  "Di mana lokasi Starbud?",
  "Fasilitas apa yang tersedia?",
];

export function getChatbotReply(query: string, menu: MenuItem[]): string {
  const q = query.toLowerCase();
  const pick = (name: string) => menu.find((m) => m.n.includes(name));

  if (/melek|begadang|ngantuk/.test(q)) {
    const kopiHitam = pick("Kopi Hitam");
    const name = kopiHitam?.n ?? "Kopi Hitam Original";
    const price = rp(kopiHitam?.p ?? 5000);
    return `Untuk melek begadang: ${name} (${price}) — pekat, robusta smokey. Tambah Pisang Goreng Pasir biar tahan sampai dini hari.`;
  }

  if (/hangat|dingin|hujan|ngobrol|santai/.test(q)) {
    return "Santai & menghangatkan: Kopi Jahe Bara (Rp 10.000) atau Kopi Telur — hangat badan, enak untuk ngobrol lama.";
  }

  if (/jam|buka|tutup/.test(q)) {
    return "Buka setiap hari, Senin sampai Minggu, pukul 06.00 — 17.00 WITA.";
  }

  if (/lokasi|alamat|dimana|di mana|arah/.test(q)) {
    return "Kawasan Cagar Budaya Citra Niaga Blok B-14, Samarinda. Lihat halaman Lokasi & Info untuk petunjuk arah.";
  }

  if (/harga|murah|berapa/.test(q)) {
    return "Harga mulai Rp 4.000 sampai sekitar Rp 12.000 untuk sebagian besar menu, tanpa pajak tersembunyi.";
  }

  if (/^(halo|hai|hi|hello|pagi|siang|sore|malam)\b/.test(q)) {
    return "Halo! Selamat datang di Kedai Kopi Starbud Samarinda. Mau tanya menu, harga, lokasi, jam buka, atau fasilitas?";
  }

  if (/menu|kopi|teh|makanan|minum|varian|rekomen/.test(q)) {
    const sample = menu
      .filter((m) => m.on)
      .slice(0, 4)
      .map(
        (m) =>
          `${m.n} (${getMenuVariantGroups(m).length ? "mulai " : ""}${rp(getMenuStartingPrice(m))})`,
      )
      .join(", ");
    return sample
      ? `Beberapa menu andalan kami: ${sample}. Cek halaman Menu untuk daftar lengkapnya.`
      : "Kami menyediakan beragam kopi kayu bakar, minuman non-kopi, dan camilan. Cek halaman Menu untuk daftar lengkapnya.";
  }

  if (/promo|diskon|potongan/.test(q)) {
    return "Info promo aktif bisa dilihat langsung di banner Beranda atau tanyakan ke kasir saat memesan.";
  }

  if (/qris|bayar|pembayaran|cash|tunai|pesan|order/.test(q)) {
    return "Pembayaran di Starbud mendukung tunai dan QRIS di kasir kedai.";
  }

  if (/wifi|colok|parkir|musholla|toilet|\bwc\b/.test(q)) {
    return "Ada WiFi 150 Mbps, colokan tiap sudut, parkir motor 40+, dan toilet.";
  }

  return "Coba tanya: jam buka, lokasi, harga, fasilitas, atau sebut suasana hatimu (melek, santai, kedinginan).";
}
