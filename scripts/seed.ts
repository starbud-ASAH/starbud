import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import {
  CATEGORIES,
  DEFAULT_FACILITIES,
  DEFAULT_LOGS,
  DEFAULT_PROMO,
  DEFAULT_SITE_SETTINGS,
  FAQ_ITEMS,
  GALLERY_ITEMS,
  HERO_SLIDES,
  IMAGES,
  INITIAL_MENU,
  STORY_STEPS,
} from "../lib/data.ts";

function requiredEnv(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`Environment variable ${name} belum diisi.`);
  return value;
}

function splitList(value: string): string[] {
  return value
    .split("|")
    .map((item) => item.trim())
    .filter(Boolean);
}

function parseTimeRange(value: string): { buka: string; tutup: string } {
  const matches = Array.from(value.matchAll(/(\d{1,2})[.:](\d{2})/g));
  if (matches.length < 2) return { buka: "16:00:00", tutup: "01:00:00" };

  const toTime = (hour: string, minute: string) => {
    const h = Math.min(23, Math.max(0, Number(hour) || 0));
    const m = Math.min(59, Math.max(0, Number(minute) || 0));
    return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:00`;
  };

  return {
    buka: toTime(matches[0][1], matches[0][2]),
    tutup: toTime(matches[1][1], matches[1][2]),
  };
}

function isMissingTable(error: { code?: string; message?: string }): boolean {
  const message = error.message?.toLowerCase() ?? "";
  return (
    error.code === "42P01" ||
    error.code === "PGRST205" ||
    message.includes("does not exist") ||
    message.includes("could not find the table") ||
    message.includes("schema cache")
  );
}

async function countRows(sb: SupabaseClient, table: string): Promise<number> {
  const { count, error } = await sb
    .from(table)
    .select("*", { count: "exact", head: true });
  if (error) return -1;
  return count ?? 0;
}

async function resetContent(sb: SupabaseClient) {
  const tables = [
    "activity_logs",
    "hero_slide",
    "promo_beranda",
    "faq",
    "galeri",
    "fasilitas",
    "jam_buka",
    "cerita_section",
    "hero_beranda",
    "info_warkop",
    "menu",
    "kategori_menu",
  ];

  for (const table of tables) {
    const { error } = await sb.from(table).delete().gte("id", 0);
    if (error && !isMissingTable(error)) {
      throw new Error(`Gagal mengosongkan ${table}: ${error.message}`);
    }
  }
}

async function seedCategories(sb: SupabaseClient): Promise<Map<string, number>> {
  const rows = CATEGORIES.map((nama, index) => ({
    nama,
    urutan: index + 1,
    aktif: true,
  }));

  const { error } = await sb
    .from("kategori_menu")
    .upsert(rows, { onConflict: "nama" });
  if (error) throw new Error(`Gagal menyemai kategori: ${error.message}`);

  const { data, error: readError } = await sb
    .from("kategori_menu")
    .select("id,nama,urutan")
    .order("urutan", { ascending: true })
    .order("id", { ascending: true });
  if (readError) throw new Error(`Gagal membaca kategori: ${readError.message}`);

  return new Map(
    ((data ?? []) as Array<{ id: number; nama: string }>).map((row) => [
      row.nama,
      Number(row.id),
    ]),
  );
}

async function seedMenu(
  sb: SupabaseClient,
  categoryIds: Map<string, number>,
) {
  const { data, error } = await sb.from("menu").select("id,nama");
  if (error) throw new Error(`Gagal membaca menu: ${error.message}`);

  const existing = new Map(
    ((data ?? []) as Array<{ id: number; nama: string }>).map((row) => [
      row.nama,
      Number(row.id),
    ]),
  );

  for (let index = 0; index < INITIAL_MENU.length; index += 1) {
    const item = INITIAL_MENU[index];
    const row = {
      nama: item.n,
      deskripsi: item.d,
      harga: item.p,
      kategori_id: categoryIds.get(CATEGORIES[item.c]) ?? 1,
      foto_url: IMAGES[item.i],
      urutan: index + 1,
      aktif: Boolean(item.on),
      is_favorit: Boolean(item.fav),
      tags: item.t,
    };
    const id = existing.get(item.n);

    if (id) {
      const { error: updateError } = await sb
        .from("menu")
        .update(row)
        .eq("id", id);
      if (updateError) {
        throw new Error(`Gagal memperbarui menu ${item.n}: ${updateError.message}`);
      }
    } else {
      const { error: insertError } = await sb.from("menu").insert(row);
      if (insertError) {
        throw new Error(`Gagal menambah menu ${item.n}: ${insertError.message}`);
      }
    }
  }
}

async function seedInfo(sb: SupabaseClient) {
  const d = DEFAULT_SITE_SETTINGS;
  const coords = d.l3.match(/(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)/);
  const { error } = await sb.from("info_warkop").upsert(
    {
      id: 1,
      nama: d.g1,
      tagline: d.g2,
      alamat: d.h5,
      lat: coords ? Number(coords[1]) : null,
      lng: coords ? Number(coords[2]) : null,
      maps_url: d.g7,
      whatsapp: d.l7.replace(/\D/g, ""),
      instagram_url: d.g6,
      zona_waktu: "Asia/Makassar",
      jam_ringkas: d.h4,
      patokan: d.l2,
      status_badge: d.g3,
      footer_kutipan: d.g4,
      footer_deskripsi: d.g5,
    },
    { onConflict: "id" },
  );
  if (error) throw new Error(`Gagal menyemai info kedai: ${error.message}`);
}

async function seedHero(sb: SupabaseClient) {
  const d = DEFAULT_SITE_SETTINGS;
  const { error } = await sb.from("hero_beranda").upsert(
    {
      id: 1,
      judul: d.h1,
      tagline: d.h2,
      deskripsi: d.h3,
      teks_tombol: d.h8,
      tautan_tombol: "/cerita",
      media_url: d.h9,
      media_tipe: "foto",
    },
    { onConflict: "id" },
  );
  if (error) throw new Error(`Gagal menyemai hero: ${error.message}`);
}

async function seedStory(sb: SupabaseClient) {
  const d = DEFAULT_SITE_SETTINGS;
  const stepTitles = splitList(d.s4);
  const rows = [
    {
      jenis: "beranda",
      urutan: 0,
      judul: d.h6,
      isi: d.h7,
      aktif: true,
    },
    {
      jenis: "cerita_intro",
      urutan: 0,
      judul: d.s1,
      kutipan: d.s2,
      isi: d.s3,
      aktif: true,
    },
    ...STORY_STEPS.map((step, index) => ({
      jenis: "langkah",
      urutan: index + 1,
      judul: stepTitles[index] ?? step.title,
      subjudul: step.subtitle,
      isi: step.description,
      footer: step.footer,
      media_url: IMAGES[step.image],
      media_tipe: "foto",
      aktif: true,
    })),
    {
      jenis: "cerita_penutup",
      urutan: 0,
      judul: d.s5,
      isi: d.s6,
      aktif: true,
    },
  ];

  const { error } = await sb
    .from("cerita_section")
    .upsert(rows, { onConflict: "jenis,urutan" });
  if (error) throw new Error(`Gagal menyemai cerita: ${error.message}`);
}

async function seedHours(sb: SupabaseClient) {
  const d = DEFAULT_SITE_SETTINGS;
  const schedule = [d.l4, d.l4, d.l4, d.l4, d.l5, d.l6, d.l6];
  const rows = schedule.map((range, hari) => {
    const { buka, tutup } = parseTimeRange(range);
    return { info_id: 1, hari, buka, tutup, libur: false };
  });
  const { error } = await sb
    .from("jam_buka")
    .upsert(rows, { onConflict: "info_id,hari" });
  if (error) throw new Error(`Gagal menyemai jam buka: ${error.message}`);
}

async function seedFacilities(sb: SupabaseClient) {
  const rows = DEFAULT_FACILITIES.map(([nama, deskripsi], index) => ({
    nama,
    deskripsi,
    urutan: index + 1,
    aktif: true,
  }));
  const { error } = await sb.from("fasilitas").upsert(rows, {
    onConflict: "nama",
  });
  if (error) throw new Error(`Gagal menyemai fasilitas: ${error.message}`);
}

async function seedGallery(sb: SupabaseClient) {
  const { data, error } = await sb.from("galeri").select("id,urutan");
  if (error) throw new Error(`Gagal membaca galeri: ${error.message}`);
  const existing = new Map(
    ((data ?? []) as Array<{ id: number; urutan: number }>).map((row) => [
      Number(row.urutan),
      Number(row.id),
    ]),
  );

  for (const item of GALLERY_ITEMS) {
    const row = {
      foto_url: IMAGES[item.key],
      alt_text: item.title,
      urutan: item.index,
      aktif: true,
      waktu: item.time,
      aspek: item.aspect,
      rotasi: item.rotate,
    };
    const id = existing.get(item.index);
    const result = id
      ? await sb.from("galeri").update(row).eq("id", id)
      : await sb.from("galeri").insert(row);
    if (result.error) {
      throw new Error(`Gagal menyemai galeri ${item.title}: ${result.error.message}`);
    }
  }
}

async function seedFaq(sb: SupabaseClient) {
  const { data, error } = await sb.from("faq").select("id,pertanyaan");
  if (error) throw new Error(`Gagal membaca FAQ: ${error.message}`);
  const existing = new Map(
    ((data ?? []) as Array<{ id: number; pertanyaan: string }>).map((row) => [
      row.pertanyaan,
      Number(row.id),
    ]),
  );

  for (let index = 0; index < FAQ_ITEMS.length; index += 1) {
    const [pertanyaan, jawaban] = FAQ_ITEMS[index];
    const row = {
      pertanyaan,
      jawaban,
      urutan: index + 1,
      aktif: true,
    };
    const id = existing.get(pertanyaan);
    const result = id
      ? await sb.from("faq").update(row).eq("id", id)
      : await sb.from("faq").insert(row);
    if (result.error) {
      throw new Error(`Gagal menyemai FAQ: ${result.error.message}`);
    }
  }
}

async function seedPromo(sb: SupabaseClient) {
  const p = DEFAULT_PROMO;
  const { error } = await sb.from("promo_beranda").upsert(
    {
      id: 1,
      aktif: p.aktif,
      badge: p.badge,
      diskon: p.diskon,
      judul: p.judul,
      deskripsi: p.deskripsi,
      kode: p.kode,
      catatan: p.catatan,
      banner_url: p.bannerUrl,
    },
    { onConflict: "id" },
  );
  if (error) {
    if (isMissingTable(error)) {
      console.warn("promo_beranda belum ada, migration belum diterapkan.");
      return;
    }
    throw new Error(`Gagal menyemai promo: ${error.message}`);
  }
}

async function seedHeroSlides(sb: SupabaseClient) {
  const rows = HERO_SLIDES.map((slide, index) => ({
    media_url: slide.src,
    alt: slide.alt,
    urutan: index + 1,
    aktif: true,
  }));
  const { error } = await sb
    .from("hero_slide")
    .upsert(rows, { onConflict: "urutan" });
  if (error) {
    if (isMissingTable(error)) {
      console.warn("hero_slide belum ada, migration belum diterapkan.");
      return;
    }
    throw new Error(`Gagal menyemai slide hero: ${error.message}`);
  }
}

async function seedLogs(sb: SupabaseClient) {
  const count = await countRows(sb, "activity_logs");
  if (count !== 0) return;
  const { error } = await sb
    .from("activity_logs")
    .insert(DEFAULT_LOGS.map((pesan) => ({ pesan })));
  if (error) throw new Error(`Gagal menyemai log: ${error.message}`);
}

async function main() {
  const url = requiredEnv("NEXT_PUBLIC_SUPABASE_URL");
  const serviceKey = requiredEnv("SUPABASE_SERVICE_ROLE_KEY");
  const reset = process.argv.includes("--reset");
  const sb = createClient(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  if (reset) {
    await resetContent(sb);
    console.log("Konten lama dikosongkan.");
  }

  const categoryIds = await seedCategories(sb);
  await seedMenu(sb, categoryIds);
  await seedInfo(sb);
  await seedHero(sb);
  await seedStory(sb);
  await seedHours(sb);
  await seedFacilities(sb);
  await seedGallery(sb);
  await seedFaq(sb);
  await seedPromo(sb);
  await seedHeroSlides(sb);
  await seedLogs(sb);

  const tables = [
    "kategori_menu",
    "menu",
    "info_warkop",
    "hero_beranda",
    "cerita_section",
    "jam_buka",
    "fasilitas",
    "galeri",
    "faq",
    "promo_beranda",
    "hero_slide",
    "activity_logs",
  ];

  for (const table of tables) {
    const count = await countRows(sb, table);
    console.log(`${table}: ${count < 0 ? "tidak tersedia" : count}`);
  }

  console.log("Seeder selesai.");
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
