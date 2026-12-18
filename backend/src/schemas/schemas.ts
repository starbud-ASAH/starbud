import { z } from "zod";
import { IMAGES, MAX_STORY_STEPS, type ImageKey } from "../lib/data.js";
import { serverEnv } from "../config/env.js";
import { HttpError } from "../middlewares/http.js";

const SUPABASE_ORIGIN = new URL(serverEnv.supabaseUrl).origin;

const IMAGE_KEYS = Object.keys(IMAGES) as [ImageKey, ...ImageKey[]];

export const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export function isAllowedMediaUrl(value: string): boolean {
  if (
    /^\/images\/[A-Za-z0-9._~\-/]+$/.test(value) &&
    !value.includes("..") &&
    !value.startsWith("//")
  ) {
    return true;
  }
  try {
    const url = new URL(value);
    return url.origin === SUPABASE_ORIGIN && url.protocol !== "javascript:";
  } catch {
    return false;
  }
}

function requiredText(label: string, max: number) {
  return z
    .string({
      required_error: `${label} wajib diisi.`,
      invalid_type_error: `${label} harus berupa teks.`,
    })
    .trim()
    .min(1, `${label} wajib diisi.`)
    .max(max, `${label} maksimal ${max} karakter.`);
}

function optionalText(label: string, max: number) {
  return z.preprocess(
    (value) => (value === undefined || value === null ? "" : value),
    z
      .string({ invalid_type_error: `${label} harus berupa teks.` })
      .trim()
      .max(max, `${label} maksimal ${max} karakter.`),
  );
}

function requiredMediaUrl(label: string) {
  return z
    .string({
      required_error: `${label} wajib diisi.`,
      invalid_type_error: `${label} harus berupa tautan gambar.`,
    })
    .trim()
    .min(1, `${label} wajib diisi.`)
    .max(2048, `${label} terlalu panjang.`)
    .refine(isAllowedMediaUrl, {
      message: `${label} harus diunggah melalui panel admin Starbud.`,
    });
}

function optionalMediaUrl(label: string) {
  return requiredMediaUrl(label).optional();
}

export function parseWith<S extends z.ZodTypeAny>(
  schema: S,
  value: unknown,
): z.infer<S> {
  const parsed = schema.safeParse(value);
  if (!parsed.success) {
    const message =
      parsed.error.issues[0]?.message || "Data yang dikirim tidak valid.";
    throw new HttpError(400, message, "VALIDATION_ERROR");
  }
  return parsed.data;
}

export const loginSchema = z.object({
  email: z
    .string({
      required_error: "Email wajib diisi.",
      invalid_type_error: "Email harus berupa teks.",
    })
    .trim()
    .min(1, "Email wajib diisi.")
    .max(254, "Email maksimal 254 karakter.")
    .email("Format email tidak valid."),
  password: z
    .string({
      required_error: "Kata sandi wajib diisi.",
      invalid_type_error: "Kata sandi harus berupa teks.",
    })
    .min(1, "Kata sandi wajib diisi.")
    .max(200, "Kata sandi maksimal 200 karakter."),
});

export const chatSchema = z.object({
  pertanyaan: requiredText("Pertanyaan", 300),
});

export const visitorIdSchema = z
  .string({
    required_error: "visitorId wajib diisi.",
    invalid_type_error: "visitorId harus berupa UUID.",
  })
  .trim()
  .regex(UUID_PATTERN, "visitorId tidak valid.");

export const favoriteSchema = z.object({
  visitorId: visitorIdSchema,
  menuId: z.coerce
    .number({ invalid_type_error: "Menu tidak valid." })
    .int("Menu tidak valid.")
    .positive("Menu tidak valid."),
});

export const slugSchema = z
  .string({ invalid_type_error: "Slug tidak valid." })
  .trim()
  .min(1, "Slug wajib diisi.")
  .max(200, "Slug maksimal 200 karakter.")
  .regex(
    /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
    "Slug hanya boleh berisi huruf kecil, angka, dan tanda hubung.",
  );

const menuVariantOptionSchema = z.object({
  name: requiredText("Nama opsi", 60),
  priceAdjustment: z
    .number({ invalid_type_error: "Penyesuaian harga harus berupa angka." })
    .int("Penyesuaian harga harus bilangan bulat.")
    .min(-1_000_000_000, "Potongan harga terlalu besar.")
    .max(1_000_000_000, "Tambahan harga terlalu besar."),
});

const menuVariantGroupSchema = z.object({
  name: requiredText("Nama grup varian", 60),
  options: z
    .array(menuVariantOptionSchema, {
      required_error: "Opsi dalam grup wajib diisi.",
      invalid_type_error: "Daftar opsi tidak valid.",
    })
    .min(1, "Setiap grup varian harus memiliki minimal satu opsi.")
    .max(20, "Setiap grup maksimal 20 opsi."),
});

export const menuItemSchema = z.object({
  id: z
    .number({ invalid_type_error: "ID menu tidak valid." })
    .int("ID menu tidak valid.")
    .refine(Number.isSafeInteger, "ID menu tidak valid."),
  n: requiredText("Nama menu", 120),
  d: optionalText("Deskripsi menu", 1000),
  p: z
    .number({ invalid_type_error: "Harga menu harus berupa angka." })
    .int("Harga menu harus bilangan bulat.")
    .min(0, "Harga menu tidak boleh negatif.")
    .max(1_000_000_000, "Harga menu terlalu besar."),
  variants: z
    .array(menuVariantGroupSchema, {
      invalid_type_error: "Daftar grup varian tidak valid.",
    })
    .max(8, "Jumlah grup varian maksimal 8.")
    .optional(),
  c: z
    .number({ invalid_type_error: "Kategori menu tidak valid." })
    .int("Kategori menu tidak valid.")
    .min(0, "Kategori menu tidak valid.")
    .max(50, "Kategori menu tidak valid."),
  i: z.enum(IMAGE_KEYS, {
    errorMap: () => ({ message: "Gambar menu tidak valid." }),
  }),
  image: optionalText("Gambar menu", 2048).refine(
    (value) => value === "" || isAllowedMediaUrl(value),
    "Gambar menu harus diunggah melalui panel admin Starbud.",
  ),
  t: optionalText("Tag menu", 300),
  on: z.coerce
    .number({ invalid_type_error: "Status menu tidak valid." })
    .int("Status menu tidak valid.")
    .min(0, "Status menu tidak valid.")
    .max(1, "Status menu tidak valid."),
  fav: z.union([
    z.boolean(),
    z.coerce.number().int().min(0, "Status menu andalan tidak valid.").max(2),
  ]),
}).superRefine((item, ctx) => {
  const groupNames = new Set<string>();
  let minimumPrice = item.p;
  let maximumPrice = item.p;

  for (const [groupIndex, group] of (item.variants ?? []).entries()) {
    const normalizedGroupName = group.name.toLocaleLowerCase("id-ID");
    if (groupNames.has(normalizedGroupName)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["variants", groupIndex, "name"],
        message: "Nama setiap grup varian harus berbeda.",
      });
    }
    groupNames.add(normalizedGroupName);

    const optionNames = new Set<string>();
    for (const [optionIndex, option] of group.options.entries()) {
      const normalizedOptionName = option.name.toLocaleLowerCase("id-ID");
      if (optionNames.has(normalizedOptionName)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["variants", groupIndex, "options", optionIndex, "name"],
          message: "Nama opsi dalam grup harus berbeda.",
        });
      }
      optionNames.add(normalizedOptionName);
    }

    minimumPrice += Math.min(
      ...group.options.map((option) => option.priceAdjustment),
    );
    maximumPrice += Math.max(
      ...group.options.map((option) => option.priceAdjustment),
    );
  }

  if (minimumPrice < 0 || maximumPrice > 1_000_000_000) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["variants"],
      message: "Harga akhir setelah memilih varian harus Rp 0 sampai Rp 1.000.000.000.",
    });
  }
});

export const menuPayloadSchema = z.object({
  items: z
    .array(menuItemSchema, {
      required_error: "Daftar menu wajib diisi.",
      invalid_type_error: "Daftar menu tidak valid.",
    })
    .max(300, "Jumlah menu maksimal 300 item."),
});

const SETTINGS_KEY = /^[hgsl](?:[1-9]|10)$/;
const MEDIA_SETTING_KEYS = new Set(["h9", "h10", "s7"]);

export const settingsPayloadSchema = z.object({
  settings: z
    .object(
      {},
      {
        required_error: "Pengaturan wajib diisi.",
        invalid_type_error: "Pengaturan tidak valid.",
      },
    )
    .catchall(
      z
        .string({ invalid_type_error: "Nilai pengaturan harus berupa teks." })
        .max(5000, "Nilai pengaturan maksimal 5.000 karakter."),
    )
    .superRefine((value, ctx) => {
      const entries = Object.entries(value);
      if (entries.length > 100) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Jumlah pengaturan terlalu banyak.",
        });
        return;
      }
      for (const [key, entry] of entries) {
        if (!SETTINGS_KEY.test(key)) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: `Pengaturan "${key}" tidak dikenal.`,
          });
          continue;
        }
        if (!entry.trim()) continue;
        if (MEDIA_SETTING_KEYS.has(key) && !isAllowedMediaUrl(entry.trim())) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: "Tautan gambar pengaturan harus diunggah melalui panel admin Starbud.",
          });
        }
        if (key === "g7" && !/^https?:\/\//i.test(entry.trim())) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: "Tautan peta harus diawali http:// atau https://.",
          });
        }
        if (key === "g6") {
          const normalized = entry.trim();
          const isHandle = /^@?[A-Za-z0-9._]{1,60}$/.test(normalized);
          const isUrl = /^https?:\/\/\S+$/i.test(normalized);
          if (!isHandle && !isUrl) {
            ctx.addIssue({
              code: z.ZodIssueCode.custom,
              message: "Nama pengguna Instagram tidak valid.",
            });
          }
        }
      }
    }),
});

export const galleryCreateSchema = z.object({
  src: requiredMediaUrl("Gambar galeri"),
  title: optionalText("Judul galeri", 200),
});

export const galleryUpdateSchema = z
  .object({
    title: optionalText("Judul galeri", 200).optional(),
    aktif: z.boolean({ invalid_type_error: "Status galeri tidak valid." }).optional(),
    src: optionalMediaUrl("Gambar galeri"),
    time: optionalText("Waktu galeri", 100).optional(),
    aspect: optionalText("Rasio galeri", 20).optional(),
    rotate: optionalText("Rotasi galeri", 30).optional(),
  })
  .refine((value) => Object.values(value).some((entry) => entry !== undefined), {
    message: "Tidak ada perubahan yang dikirim.",
  });

export const promoPayloadSchema = z.object({
  promo: z.object(
    {
    aktif: z.preprocess(
      (value) => (value === undefined || value === null ? false : value),
      z.boolean({ invalid_type_error: "Status promo tidak valid." }),
    ),
    badge: optionalText("Label promo", 40),
    diskon: optionalText("Nilai diskon", 40),
    judul: optionalText("Judul promo", 160),
    deskripsi: optionalText("Deskripsi promo", 1000),
    kode: optionalText("Kode promo", 60),
    catatan: optionalText("Catatan promo", 500),
    bannerUrl: optionalText("Banner promo", 2048).refine(
      (value) => value === "" || isAllowedMediaUrl(value),
      "Banner promo harus diunggah melalui panel admin Starbud.",
    ),
  },
    {
      required_error: "Data promo wajib diisi.",
      invalid_type_error: "Data promo tidak valid.",
    },
  ),
});

const slideSchema = z.object({
  id: z.coerce.number().int().min(0).optional(),
  src: requiredMediaUrl("Gambar slide"),
  alt: optionalText("Teks alternatif slide", 200),
  urutan: z.coerce.number().int().min(0).optional(),
  aktif: z.preprocess(
    (value) => (value === undefined || value === null ? true : value),
    z.boolean({ invalid_type_error: "Status slide tidak valid." }),
  ),
});

export const heroSlidesPayloadSchema = z.object({
  slides: z
    .array(slideSchema, {
      required_error: "Daftar slide wajib diisi.",
      invalid_type_error: "Daftar slide tidak valid.",
    })
    .max(12, "Jumlah slide maksimal 12."),
});

const storyStepSchema = z.object({
  id: z.coerce.number().int().min(0).optional(),
  title: optionalText("Judul langkah", 160),
  subtitle: optionalText("Subjudul langkah", 200),
  description: optionalText("Deskripsi langkah", 2000),
  footer: optionalText("Footer langkah", 300),
  mediaUrl: optionalText("Gambar langkah", 2048).refine(
    (value) => value === "" || isAllowedMediaUrl(value),
    "Gambar langkah harus diunggah melalui panel admin Starbud.",
  ),
  urutan: z.coerce.number().int().min(0).optional(),
});

export const storyStepsPayloadSchema = z.object({
  steps: z
    .array(storyStepSchema, {
      required_error: "Daftar langkah cerita wajib diisi.",
      invalid_type_error: "Daftar langkah cerita tidak valid.",
    })
    .max(
      MAX_STORY_STEPS,
      `Jumlah langkah cerita maksimal ${MAX_STORY_STEPS}.`,
    ),
});

export const activitySchema = z.object({
  message: requiredText("Pesan aktivitas", 300),
});

export const aiArchiveSchema = z.object({
  item: z.object(
    {
    h: optionalText("Judul ide", 200),
    c: optionalText("Caption", 4000),
    t: optionalText("Hashtag", 1000),
    f: optionalText("Format", 100),
    },
    {
      required_error: "Data ide konten wajib diisi.",
      invalid_type_error: "Data ide konten tidak valid.",
    },
  ),
});

export const newsSchema = z.object({
  title: requiredText("Judul", 200),
  slug: z
    .string({ invalid_type_error: "Slug harus berupa teks." })
    .trim()
    .toLowerCase()
    .min(1, "Slug wajib diisi.")
    .max(200, "Slug maksimal 200 karakter.")
    .regex(
      /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
      "Slug hanya boleh berisi huruf kecil, angka, dan tanda hubung.",
    ),
  summary: requiredText("Ringkasan", 500),
  body: requiredText("Isi berita", 50_000),
  imageUrl: requiredMediaUrl("Gambar utama"),
  category: requiredText("Kategori", 80),
  status: z.enum(["draft", "published"], {
    errorMap: () => ({ message: "Status berita tidak valid." }),
  }),
});
