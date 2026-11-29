import type { MenuItem } from "./data";
import { rp } from "./utils";

export const CHATBOT_GREETING =
  "Halo! Saya asisten Starbud. Tanya jam buka, lokasi, menu, atau minta rekomendasi seduhan.";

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
    return "Buka setiap hari 16.00 — 01.00 WITA (Jumat sampai 01.30, akhir pekan sampai 02.00).";
  }

  if (/lokasi|alamat|dimana|di mana|arah/.test(q)) {
    return "Kawasan Cagar Budaya Citra Niaga Blok B-14, Samarinda. Lihat halaman Lokasi & Info untuk petunjuk arah.";
  }

  if (/harga|murah|berapa/.test(q)) {
    return "Harga mulai Rp 4.000 sampai sekitar Rp 12.000 untuk sebagian besar menu, tanpa pajak tersembunyi.";
  }

  if (/wifi|colok|parkir|musholla/.test(q)) {
    return "Ada WiFi 150 Mbps, colokan tiap sudut, parkir motor 40+, dan musholla bersih.";
  }

  return "Coba tanya: jam buka, lokasi, harga, fasilitas, atau sebut suasana hatimu (melek, santai, kedinginan).";
}
