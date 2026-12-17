import type { SupabaseClient } from "@supabase/supabase-js";
import {
  DEFAULT_FACILITIES,
  DEFAULT_SITE_SETTINGS,
  IMAGES,
  STORY_STEPS,
  type SiteSettings,
} from "../../lib/data.js";

const LEGACY_STORY_TITLE = "Mengenal Kopi Starbud Lebih Dekat";
const LEGACY_STORY_QUOTE =
  "Proses sederhana dan cara tradisional menjadi bagian dari setiap sajian kopi Starbud.";
const LEGACY_STORY_CONTENT =
  "Starbud menghadirkan sajian kopi dengan cara tradisional yang tetap dipertahankan. Dari proses sangrai menggunakan kayu bakar hingga kopi diracik saat dipesan, setiap tahap menjadi bagian dari karakter kopi yang disajikan.";
const LEGACY_STORY_CLOSING =
  "Setiap tahap pengolahan menjadi bagian dari cara Starbud mempertahankan tradisi dalam menyajikan kopi, dari proses sangrai hingga sampai ke meja pelanggan.";

const INFO_ID = 1;
const HERO_ID = 1;

interface InfoWarkopRow {
  id: number;
  nama: string | null;
  tagline: string | null;
  alamat: string | null;
  lat: number | null;
  lng: number | null;
  maps_url: string | null;
  whatsapp: string | null;
  instagram_url: string | null;
  jam_ringkas: string | null;
  patokan: string | null;
  status_badge: string | null;
  footer_kutipan: string | null;
  footer_deskripsi: string | null;
}

interface HeroRow {
  id: number;
  judul: string | null;
  tagline: string | null;
  deskripsi: string | null;
  teks_tombol: string | null;
  media_url: string | null;
}

interface CeritaRow {
  id: number;
  jenis: string;
  urutan: number;
  judul: string | null;
  subjudul: string | null;
  isi: string | null;
  kutipan: string | null;
  footer: string | null;
  media_url: string | null;
}

interface JamBukaRow {
  id: number;
  hari: number;
  buka: string | null;
  tutup: string | null;
  libur: boolean;
}

interface FasilitasRow {
  id: number;
  nama: string;
  deskripsi: string | null;
  urutan: number;
  aktif: boolean;
}

export interface StoryStepRecord {
  id: number;
  title: string;
  subtitle: string;
  description: string;
  footer: string;
  mediaUrl: string;
  urutan: number;
}

export interface LocationHoursRecord {
  hari: number;
  buka: string;
  tutup: string;
  libur: boolean;
}

export interface LocationFacilityRecord {
  id: number;
  nama: string;
  deskripsi: string | null;
  urutan: number;
  aktif: boolean;
}

export interface LocationInfoPatch {
  nama?: string;
  alamat?: string;
  patokan?: string;
  koordinat?: string;
  mapsUrl?: string;
  whatsapp?: string;
}

interface CeritaSeed {
  jenis: "beranda" | "cerita_intro" | "langkah" | "cerita_penutup";
  urutan: number;
  judul: string;
  subjudul?: string;
  isi?: string;
  kutipan?: string;
  footer?: string;
  media_url?: string;
  media_tipe?: string;
  aktif: boolean;
}

function splitList(value: string): string[] {
  return value
    .split("|")
    .map((item) => item.trim())
    .filter(Boolean);
}

function parseTimeRange(value: string): { buka: string; tutup: string } {
  const matches = Array.from(value.matchAll(/(\d{1,2})[.:](\d{2})/g));
  if (matches.length < 2) return { buka: "06:00:00", tutup: "17:00:00" };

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

function formatRange(
  buka: string | null | undefined,
  tutup: string | null | undefined,
): string | null {
  if (!buka || !tutup) return null;
  const short = (time: string) => time.slice(0, 5).replace(":", ".");
  return `${short(buka)} — ${short(tutup)} WITA`;
}

function defaultCeritaRows(): CeritaSeed[] {
  const d = DEFAULT_SITE_SETTINGS;
  const stepTitles = splitList(d.s4);

  const rows: CeritaSeed[] = [
    {
      jenis: "beranda",
      urutan: 0,
      judul: d.h6,
      isi: d.h7,
      media_url: d.h10,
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
    {
      jenis: "cerita_penutup",
      urutan: 0,
      judul: d.s5,
      isi: d.s6,
      media_url: d.s7,
      aktif: true,
    },
  ];

  STORY_STEPS.forEach((step, index) => {
    rows.push({
      jenis: "langkah",
      urutan: index + 1,
      judul: stepTitles[index] ?? step.title,
      subjudul: step.subtitle,
      isi: step.description,
      footer: step.footer,
      media_url: IMAGES[step.image],
      media_tipe: "foto",
      aktif: true,
    });
  });

  return rows;
}

async function ensureCoreRows(sb: SupabaseClient): Promise<void> {
  const [info, hero, cerita, jam, fasilitas] = await Promise.all([
    sb.from("info_warkop").select("id").eq("id", INFO_ID).maybeSingle(),
    sb.from("hero_beranda").select("id").eq("id", HERO_ID).maybeSingle(),
    sb.from("cerita_section").select("id").limit(1),
    sb.from("jam_buka").select("id").limit(1),
    sb.from("fasilitas").select("id").limit(1),
  ]);

  const d = DEFAULT_SITE_SETTINGS;

  if (!info.error && !info.data) {
    const { error } = await sb.from("info_warkop").insert({
      id: INFO_ID,
      nama: d.g1,
      tagline: d.g2,
      alamat: d.h5,
      whatsapp: d.l7.replace(/\D/g, ""),
      instagram_url: d.g6,
      maps_url: d.g7,
      zona_waktu: "Asia/Makassar",
      jam_ringkas: d.h4,
      patokan: d.l2,
      status_badge: d.g3,
      footer_kutipan: d.g4,
      footer_deskripsi: d.g5,
    });
    if (error) {
      console.error("[supabase] gagal menyemai info kedai:", error.message);
    }
  }

  if (!hero.error && !hero.data) {
    const { error } = await sb.from("hero_beranda").insert({
      id: HERO_ID,
      judul: d.h1,
      tagline: d.h2,
      deskripsi: d.h3,
      teks_tombol: d.h8,
      tautan_tombol: "/cerita",
      media_url: d.h9,
      media_tipe: "foto",
    });
    if (error) {
      console.error("[supabase] gagal menyemai hero:", error.message);
    }
  }

  if (!cerita.error && (cerita.data ?? []).length === 0) {
    const { error } = await sb
      .from("cerita_section")
      .insert(defaultCeritaRows());
    if (error) {
      console.error("[supabase] gagal menyemai cerita:", error.message);
    }
  }

  if (!jam.error && (jam.data ?? []).length === 0) {
    const schedule = [d.l4, d.l4, d.l4, d.l4, d.l5, d.l6, d.l6];
    const rows = schedule.map((range, hari) => {
      const { buka, tutup } = parseTimeRange(range);
      return { info_id: INFO_ID, hari, buka, tutup, libur: false };
    });
    const { error } = await sb.from("jam_buka").insert(rows);
    if (error) {
      console.error("[supabase] gagal menyemai jam buka:", error.message);
    }
  }

  if (!fasilitas.error && (fasilitas.data ?? []).length === 0) {
    const rows = DEFAULT_FACILITIES.map(([nama, deskripsi], index) => ({
      nama,
      deskripsi,
      urutan: index + 1,
      aktif: true,
    }));
    const { error } = await sb.from("fasilitas").insert(rows);
    if (error) {
      console.error("[supabase] gagal menyemai fasilitas:", error.message);
    }
  }
}

export async function loadSiteSettings(
  sb: SupabaseClient,
): Promise<SiteSettings> {
  await ensureCoreRows(sb);

  const [infoRes, heroRes, ceritaRes, jamRes, fasilitasRes] = await Promise.all([
    sb
      .from("info_warkop")
      .select(
        "id,nama,tagline,alamat,lat,lng,maps_url,whatsapp,instagram_url,jam_ringkas,patokan,status_badge,footer_kutipan,footer_deskripsi",
      )
      .eq("id", INFO_ID)
      .maybeSingle(),
    sb
      .from("hero_beranda")
      .select("id,judul,tagline,deskripsi,teks_tombol,media_url")
      .eq("id", HERO_ID)
      .maybeSingle(),
    sb
      .from("cerita_section")
      .select("id,jenis,urutan,judul,subjudul,isi,kutipan,footer,media_url")
      .eq("aktif", true)
      .order("urutan", { ascending: true }),
    sb
      .from("jam_buka")
      .select("id,hari,buka,tutup,libur")
      .eq("info_id", INFO_ID)
      .order("hari", { ascending: true }),
    sb
      .from("fasilitas")
      .select("id,nama,deskripsi,urutan,aktif")
      .eq("aktif", true)
      .order("urutan", { ascending: true }),
  ]);

  if (infoRes.error) {
    console.error("[supabase] gagal memuat info:", infoRes.error.message);
  }
  if (heroRes.error) {
    console.error("[supabase] gagal memuat hero:", heroRes.error.message);
  }
  if (ceritaRes.error) {
    console.error("[supabase] gagal memuat cerita:", ceritaRes.error.message);
  }
  if (jamRes.error) {
    console.error("[supabase] gagal memuat jam buka:", jamRes.error.message);
  }
  if (fasilitasRes.error) {
    console.error(
      "[supabase] gagal memuat fasilitas:",
      fasilitasRes.error.message,
    );
  }

  const d = DEFAULT_SITE_SETTINGS;
  const info = (infoRes.data ?? null) as InfoWarkopRow | null;
  const hero = (heroRes.data ?? null) as HeroRow | null;
  const cerita = (ceritaRes.data ?? []) as CeritaRow[];
  const jam = (jamRes.data ?? []) as JamBukaRow[];
  const fasilitas = (fasilitasRes.data ?? []) as FasilitasRow[];

  const byJenis = new Map<string, CeritaRow[]>();
  for (const row of cerita) {
    const list = byJenis.get(row.jenis) ?? [];
    list.push(row);
    byJenis.set(row.jenis, list);
  }

  const beranda = byJenis.get("beranda")?.[0];
  const intro = byJenis.get("cerita_intro")?.[0];
  const penutup = byJenis.get("cerita_penutup")?.[0];
  const langkah = byJenis.get("langkah") ?? [];

  const byDay = new Map<number, JamBukaRow>();
  for (const row of jam) byDay.set(Number(row.hari), row);

  const l4 =
    formatRange(byDay.get(0)?.buka, byDay.get(0)?.tutup) ?? d.l4;
  const l5 =
    formatRange(byDay.get(4)?.buka, byDay.get(4)?.tutup) ?? d.l5;
  const l6 =
    formatRange(byDay.get(5)?.buka, byDay.get(5)?.tutup) ?? d.l6;

  const coords =
    info?.lat !== null &&
    info?.lat !== undefined &&
    info?.lng !== null &&
    info?.lng !== undefined
      ? `${info.lat}, ${info.lng}`
      : d.l3;

  const s4 = langkah.length
    ? langkah.map((row) => row.judul ?? "").join("|")
    : d.s4;

  const l8 = fasilitas.length
    ? fasilitas.map((row) => row.nama).join("|")
    : d.l8;

  return {
    h1: hero?.judul ?? d.h1,
    h2: hero?.tagline ?? d.h2,
    h3: hero?.deskripsi ?? d.h3,
    h4: info?.jam_ringkas ?? d.h4,
    h5: info?.alamat ?? d.h5,
    h6: beranda?.judul ?? d.h6,
    h7: beranda?.isi ?? d.h7,
    h8: hero?.teks_tombol ?? d.h8,
    h9: hero?.media_url ?? d.h9,
    h10: beranda?.media_url ?? d.h10,
    s1: intro?.judul === LEGACY_STORY_TITLE ? d.s1 : intro?.judul ?? d.s1,
    s2: intro?.kutipan === LEGACY_STORY_QUOTE ? d.s2 : intro?.kutipan ?? d.s2,
    s3: intro?.isi === LEGACY_STORY_CONTENT ? d.s3 : intro?.isi ?? d.s3,
    s4,
    s5: penutup?.judul ?? d.s5,
    s6:
      penutup?.isi === LEGACY_STORY_CLOSING
        ? d.s6
        : penutup?.isi ?? d.s6,
    s7: penutup?.media_url ?? d.s7,
    l1: info?.alamat ?? d.l1,
    l2: info?.patokan ?? d.l2,
    l3: coords,
    l4,
    l5,
    l6,
    l7: info?.whatsapp ?? d.l7,
    l8,
    g1: info?.nama ?? d.g1,
    g2: info?.tagline ?? d.g2,
    g3: info?.status_badge ?? d.g3,
    g4: info?.footer_kutipan ?? d.g4,
    g5: info?.footer_deskripsi ?? d.g5,
    g6: info?.instagram_url ?? d.g6,
    g7: info?.maps_url ?? d.g7,
  };
}

function defaultStorySteps(): StoryStepRecord[] {
  return STORY_STEPS.map((step, index) => ({
    id: index + 1,
    title: step.title,
    subtitle: step.subtitle,
    description: step.description,
    footer: step.footer,
    mediaUrl: IMAGES[step.image],
    urutan: index + 1,
  }));
}

export async function loadStorySteps(
  sb: SupabaseClient,
): Promise<StoryStepRecord[]> {
  await ensureCoreRows(sb);

  const { data, error } = await sb
    .from("cerita_section")
    .select("id,jenis,urutan,judul,subjudul,isi,footer,media_url")
    .eq("jenis", "langkah")
    .eq("aktif", true)
    .order("urutan", { ascending: true })
    .order("id", { ascending: true });

  if (error) {
    console.error("[supabase] gagal memuat langkah cerita:", error.message);
    return defaultStorySteps();
  }

  const rows = (data ?? []) as CeritaRow[];
  if (!rows.length) return defaultStorySteps();

  return rows.map((row, index) => ({
    id: Number(row.id),
    title: row.judul ?? STORY_STEPS[index]?.title ?? "",
    subtitle: row.subjudul ?? "",
    description: row.isi ?? "",
    footer: row.footer ?? "",
    mediaUrl: row.media_url ?? IMAGES[STORY_STEPS[index]?.image ?? "p1"],
    urutan: Number(row.urutan) || index + 1,
  }));
}

export async function persistStorySteps(
  sb: SupabaseClient,
  steps: StoryStepRecord[],
): Promise<void> {
  await ensureCoreRows(sb);

  const { error: deleteError } = await sb
    .from("cerita_section")
    .delete()
    .eq("jenis", "langkah");
  if (deleteError) {
    throw new Error(
      `[supabase] gagal menghapus langkah cerita: ${deleteError.message}`,
    );
  }

  const rows = steps.map((step, index) => ({
    jenis: "langkah",
    urutan: index + 1,
    judul: step.title,
    subjudul: step.subtitle,
    isi: step.description,
    footer: step.footer,
    media_url: step.mediaUrl,
    media_tipe: "foto",
    aktif: true,
  }));

  const { error } = await sb.from("cerita_section").insert(rows);
  if (error) {
    throw new Error(
      `[supabase] gagal menyimpan langkah cerita: ${error.message}`,
    );
  }
}

export async function persistSiteSettings(
  sb: SupabaseClient,
  settings: SiteSettings,
  previous: SiteSettings,
): Promise<void> {
  await ensureCoreRows(sb);

  const d = DEFAULT_SITE_SETTINGS;
  const get = (key: keyof typeof d) => settings[key] ?? previous[key] ?? d[key];

  const alamat =
    settings.h5 !== previous.h5
      ? get("h5")
      : settings.l1 !== previous.l1
        ? get("l1")
        : get("h5");

  const coords = get("l3").match(/(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)/);
  const lat = coords ? Number(coords[1]) : null;
  const lng = coords ? Number(coords[2]) : null;

  const { error: infoError } = await sb
    .from("info_warkop")
    .update({
      nama: get("g1"),
      tagline: get("g2"),
      alamat,
      lat,
      lng,
      maps_url: get("g7"),
      whatsapp: get("l7").replace(/\D/g, ""),
      instagram_url: get("g6"),
      jam_ringkas: get("h4"),
      patokan: get("l2"),
      status_badge: get("g3"),
      footer_kutipan: get("g4"),
      footer_deskripsi: get("g5"),
    })
    .eq("id", INFO_ID);
  if (infoError) {
    console.error("[supabase] gagal menyimpan info:", infoError.message);
  }

  const { error: heroError } = await sb
    .from("hero_beranda")
    .update({
      judul: get("h1"),
      tagline: get("h2"),
      deskripsi: get("h3"),
      teks_tombol: get("h8"),
      tautan_tombol: "/cerita",
      media_url: get("h9"),
      media_tipe: "foto",
    })
    .eq("id", HERO_ID);
  if (heroError) {
    console.error("[supabase] gagal menyimpan hero:", heroError.message);
  }

  const ceritaRows: CeritaSeed[] = [
    {
      jenis: "beranda",
      urutan: 0,
      judul: get("h6"),
      isi: get("h7"),
      media_url: get("h10"),
      aktif: true,
    },
    {
      jenis: "cerita_intro",
      urutan: 0,
      judul: get("s1"),
      kutipan: get("s2"),
      isi: get("s3"),
      aktif: true,
    },
    {
      jenis: "cerita_penutup",
      urutan: 0,
      judul: get("s5"),
      isi: get("s6"),
      media_url: get("s7"),
      aktif: true,
    },
  ];

  const { error: ceritaError } = await sb
    .from("cerita_section")
    .upsert(ceritaRows, { onConflict: "jenis,urutan" });
  if (ceritaError) {
    console.error("[supabase] gagal menyimpan cerita:", ceritaError.message);
  }

  const schedule = [
    get("l4"),
    get("l4"),
    get("l4"),
    get("l4"),
    get("l5"),
    get("l6"),
    get("l6"),
  ];
  const jamRows = schedule.map((range, hari) => {
    const { buka, tutup } = parseTimeRange(range);
    return { info_id: INFO_ID, hari, buka, tutup, libur: false };
  });
  const { error: jamError } = await sb
    .from("jam_buka")
    .upsert(jamRows, { onConflict: "info_id,hari" });
  if (jamError) {
    console.error("[supabase] gagal menyimpan jam buka:", jamError.message);
  }

  const names = splitList(get("l8"));
  if (names.length) {
    const { data: existing, error: existingError } = await sb
      .from("fasilitas")
      .select("id,nama");
    if (existingError) {
      console.error(
        "[supabase] gagal memuat fasilitas:",
        existingError.message,
      );
    }

    const { error: upsertError } = await sb.from("fasilitas").upsert(
      names.map((nama, index) => {
        const matched = DEFAULT_FACILITIES.find(
          ([title]) => title.toLowerCase() === nama.toLowerCase(),
        );
        return {
          nama,
          deskripsi:
            matched?.[1] ??
            DEFAULT_FACILITIES[index]?.[1] ??
            "Tersedia untuk kenyamanan pengunjung.",
          urutan: index + 1,
          aktif: true,
        };
      }),
      { onConflict: "nama" },
    );
    if (upsertError) {
      console.error(
        "[supabase] gagal menyimpan fasilitas:",
        upsertError.message,
      );
    }

    const keep = new Set(names);
    const remove = ((existing ?? []) as Array<{ id: number; nama: string }>)
      .filter((row) => !keep.has(row.nama))
      .map((row) => row.id);
    if (remove.length) {
      const { error: deleteError } = await sb
        .from("fasilitas")
        .delete()
        .in("id", remove);
      if (deleteError) {
        console.error(
          "[supabase] gagal menghapus fasilitas:",
          deleteError.message,
        );
      }
    }
  }
}

export async function loadLocationAdminData(
  sb: SupabaseClient,
): Promise<{
  hours: LocationHoursRecord[];
  facilities: LocationFacilityRecord[];
}> {
  const [hoursRes, facilitiesRes] = await Promise.all([
    sb
      .from("jam_buka")
      .select("hari,buka,tutup,libur")
      .eq("info_id", INFO_ID)
      .order("hari", { ascending: true }),
    sb
      .from("fasilitas")
      .select("id,nama,deskripsi,urutan,aktif")
      .eq("aktif", true)
      .order("urutan", { ascending: true })
      .order("id", { ascending: true }),
  ]);

  if (hoursRes.error) {
    throw new Error(
      `[supabase] gagal memuat jam operasional: ${hoursRes.error.message}`,
    );
  }
  if (facilitiesRes.error) {
    throw new Error(
      `[supabase] gagal memuat fasilitas: ${facilitiesRes.error.message}`,
    );
  }

  return {
    hours: ((hoursRes.data ?? []) as JamBukaRow[]).map((row) => ({
      hari: Number(row.hari),
      buka: row.buka ?? "",
      tutup: row.tutup ?? "",
      libur: Boolean(row.libur),
    })),
    facilities: ((facilitiesRes.data ?? []) as FasilitasRow[]).map((row) => ({
      id: Number(row.id),
      nama: row.nama,
      deskripsi: row.deskripsi,
      urutan: Number(row.urutan),
      aktif: row.aktif,
    })),
  };
}

export async function persistLocationInfo(
  sb: SupabaseClient,
  patch: LocationInfoPatch,
): Promise<void> {
  const update: Record<string, string | number | null> = {};
  if (patch.nama !== undefined) update.nama = patch.nama.trim();
  if (patch.alamat !== undefined) update.alamat = patch.alamat.trim();
  if (patch.patokan !== undefined) update.patokan = patch.patokan.trim();
  if (patch.mapsUrl !== undefined) update.maps_url = patch.mapsUrl.trim();
  if (patch.whatsapp !== undefined) {
    update.whatsapp = patch.whatsapp.replace(/\D/g, "");
  }
  if (patch.koordinat !== undefined) {
    const matches = patch.koordinat.match(
      /^\s*(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)\s*$/,
    );
    if (!matches) {
      throw new Error("Koordinat harus berformat latitude, longitude.");
    }
    update.lat = Number(matches[1]);
    update.lng = Number(matches[2]);
  }

  if (!Object.keys(update).length) return;

  const { error } = await sb
    .from("info_warkop")
    .update(update)
    .eq("id", INFO_ID);
  if (error) {
    throw new Error(`[supabase] gagal menyimpan lokasi: ${error.message}`);
  }
}

function getHoursSummary(hours: LocationHoursRecord[]): string {
  if (!hours.length || hours.every((hour) => hour.libur)) return "Tutup";
  const firstOpen = hours.find((hour) => !hour.libur);
  if (
    firstOpen &&
    hours.every(
      (hour) =>
        !hour.libur &&
        hour.buka === firstOpen.buka &&
        hour.tutup === firstOpen.tutup,
    )
  ) {
    return formatRange(firstOpen.buka, firstOpen.tutup) ?? "Sesuai jadwal";
  }
  return "Lihat jadwal harian";
}

export async function persistLocationHours(
  sb: SupabaseClient,
  hours: LocationHoursRecord[],
): Promise<string> {
  const byDay = new Map(hours.map((hour) => [hour.hari, hour]));
  if (
    hours.length !== 7 ||
    Array.from({ length: 7 }, (_, day) => day).some(
      (day) => !byDay.has(day),
    )
  ) {
    throw new Error("Jadwal harus memuat data Senin sampai Minggu.");
  }

  const rows = hours.map((hour) => {
    const timePattern = /^\d{2}:\d{2}(?::\d{2})?$/;
    if (!timePattern.test(hour.buka) || !timePattern.test(hour.tutup)) {
      throw new Error("Isi jam buka dan jam tutup dengan format yang valid.");
    }
    return {
      info_id: INFO_ID,
      hari: hour.hari,
      buka: hour.buka.length === 5 ? `${hour.buka}:00` : hour.buka,
      tutup: hour.tutup.length === 5 ? `${hour.tutup}:00` : hour.tutup,
      libur: hour.libur,
    };
  });

  const { error } = await sb
    .from("jam_buka")
    .upsert(rows, { onConflict: "info_id,hari" });
  if (error) {
    throw new Error(
      `[supabase] gagal menyimpan jam operasional: ${error.message}`,
    );
  }

  const summary = getHoursSummary(hours);
  const { error: infoError } = await sb
    .from("info_warkop")
    .update({ jam_ringkas: summary })
    .eq("id", INFO_ID);
  if (infoError) {
    throw new Error(
      `[supabase] jam tersimpan, tetapi ringkasan jam gagal diperbarui: ${infoError.message}`,
    );
  }

  return summary;
}

export async function persistLocationFacilityName(
  sb: SupabaseClient,
  id: number,
  name: string,
): Promise<void> {
  const { error } = await sb
    .from("fasilitas")
    .update({ nama: name.trim() })
    .eq("id", id);
  if (error) {
    throw new Error(`[supabase] gagal memperbarui fasilitas: ${error.message}`);
  }
}

export async function createLocationFacility(
  sb: SupabaseClient,
  name: string,
): Promise<LocationFacilityRecord> {
  const { data: last, error: orderError } = await sb
    .from("fasilitas")
    .select("urutan")
    .order("urutan", { ascending: false })
    .limit(1);
  if (orderError) {
    throw new Error(
      `[supabase] gagal membaca urutan fasilitas: ${orderError.message}`,
    );
  }

  const urutan =
    Number((last?.[0] as { urutan?: number } | undefined)?.urutan) + 1 || 1;
  const { data, error } = await sb
    .from("fasilitas")
    .insert({
      nama: name.trim(),
      deskripsi: null,
      urutan,
      aktif: true,
    })
    .select("id,nama,deskripsi,urutan,aktif")
    .single();
  if (error) {
    throw new Error(`[supabase] gagal menambahkan fasilitas: ${error.message}`);
  }

  const row = data as FasilitasRow;
  return {
    id: Number(row.id),
    nama: row.nama,
    deskripsi: row.deskripsi,
    urutan: Number(row.urutan),
    aktif: row.aktif,
  };
}

export async function deleteLocationFacility(
  sb: SupabaseClient,
  id: number,
): Promise<void> {
  const { error } = await sb.from("fasilitas").delete().eq("id", id);
  if (error) {
    throw new Error(`[supabase] gagal menghapus fasilitas: ${error.message}`);
  }
}
