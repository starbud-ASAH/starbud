import "server-only";
import { randomUUID } from "node:crypto";
import { SignJWT } from "jose";
import { NextResponse, type NextRequest } from "next/server";
import type { MenuItem, PromoBeranda } from "@/lib/data";
import {
  loadActivityLogs,
  persistActivityLog,
} from "@/lib/repositories/activity";
import { loadAiArchive, persistAiArchive } from "@/lib/repositories/ai";
import {
  loadHeroSlides,
  loadPromo,
  saveHeroSlides,
  savePromo,
  type HeroSlideRecord,
} from "@/lib/repositories/content";
import {
  createGalleryItem,
  deleteGalleryItem,
  loadGallery,
  updateGalleryItem,
} from "@/lib/repositories/gallery";
import { loadMenu, persistMenu } from "@/lib/repositories/menu";
import {
  createNews,
  deleteNews as deleteNewsRecord,
  loadNews,
  NewsNotFoundError,
  updateNews,
  type NewsInput,
} from "@/lib/repositories/news";
import {
  loadSiteSettings,
  loadStorySteps,
  persistSiteSettings,
  persistStorySteps,
  type StoryStepRecord,
} from "@/lib/repositories/settings";
import { requireAdmin } from "../auth";
import { getBootstrapData } from "../content";
import { serverEnv } from "../env";
import { HttpError, readJson } from "../http";
import { mediaConfig } from "../media";
import {
  assertArray,
  assertRecord,
  assertString,
  optionalBoolean,
  optionalString,
  parseId,
} from "../validators";
import { supabaseAdmin } from "../supabase-admin";

const DASHBOARD_BASE_URL =
  "https://dashboard-starbud-capstone-a26.streamlit.app/?embed=true";

function parseNewsInput(value: unknown): NewsInput {
  const body = assertRecord(value, "Body");
  const title = assertString(body.title, "Judul");
  const slug = assertString(body.slug, "Slug").toLowerCase();
  const summary = assertString(body.summary, "Ringkasan");
  const content = assertString(body.body, "Isi berita");
  const imageUrl = assertString(body.imageUrl, "Gambar utama");
  const category = assertString(body.category, "Kategori");
  const status = assertString(body.status, "Status");

  if (title.length > 200) {
    throw new HttpError(400, "Judul maksimal 200 karakter.", "VALIDATION_ERROR");
  }
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
    throw new HttpError(
      400,
      "Slug hanya boleh berisi huruf kecil, angka, dan tanda hubung.",
      "VALIDATION_ERROR",
    );
  }
  if (summary.length > 500) {
    throw new HttpError(
      400,
      "Ringkasan maksimal 500 karakter.",
      "VALIDATION_ERROR",
    );
  }
  if (content.length > 50_000) {
    throw new HttpError(
      400,
      "Isi berita maksimal 50.000 karakter.",
      "VALIDATION_ERROR",
    );
  }
  if (category.length > 80) {
    throw new HttpError(
      400,
      "Kategori maksimal 80 karakter.",
      "VALIDATION_ERROR",
    );
  }
  if (status !== "draft" && status !== "published") {
    throw new HttpError(400, "Status berita tidak valid.", "VALIDATION_ERROR");
  }

  let validImageUrl = imageUrl.startsWith("/images/") && !imageUrl.startsWith("//");
  if (!validImageUrl) {
    try {
      const parsed = new URL(imageUrl);
      const supabaseOrigin = new URL(serverEnv.supabaseUrl).origin;
      validImageUrl =
        parsed.origin === supabaseOrigin &&
        (parsed.protocol === "https:" ||
          parsed.hostname === "localhost" ||
          parsed.hostname === "127.0.0.1");
    } catch {
      validImageUrl = false;
    }
  }
  if (!validImageUrl) {
    throw new HttpError(
      400,
      "Gambar harus berasal dari media Starbud.",
      "VALIDATION_ERROR",
    );
  }

  return { title, slug, summary, body: content, imageUrl, category, status };
}

async function withNewsErrors<T>(operation: () => Promise<T>): Promise<T> {
  try {
    return await operation();
  } catch (error) {
    if (error instanceof NewsNotFoundError) {
      throw new HttpError(404, error.message, "NOT_FOUND");
    }
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "23505"
    ) {
      throw new HttpError(409, "Slug berita sudah digunakan.", "SLUG_CONFLICT");
    }
    throw error;
  }
}

export async function getBootstrapHandler(request: NextRequest) {
  await requireAdmin(request);
  return NextResponse.json(await getBootstrapData());
}

export async function getMenuHandler(request: NextRequest) {
  await requireAdmin(request);
  const data = await loadMenu(supabaseAdmin);
  return NextResponse.json({ items: data.items, categories: data.categories });
}

export async function putMenuHandler(request: NextRequest) {
  await requireAdmin(request);
  const body = assertRecord(await readJson(request), "Body");
  const items = assertArray(body.items, "items") as MenuItem[];
  const current = await loadMenu(supabaseAdmin);
  const saved = await persistMenu(supabaseAdmin, current.items, items);
  return NextResponse.json({ items: saved, categories: current.categories });
}

export async function getNewsHandler(request: NextRequest) {
  await requireAdmin(request);
  return NextResponse.json({ items: await loadNews(supabaseAdmin) });
}

export async function postNewsHandler(request: NextRequest) {
  await requireAdmin(request);
  const input = parseNewsInput(await readJson(request));
  const item = await withNewsErrors(() => createNews(supabaseAdmin, input));
  return NextResponse.json({ item }, { status: 201 });
}

export async function patchNewsHandler(request: NextRequest, idParam: string) {
  await requireAdmin(request);
  const id = parseId(idParam);
  const input = parseNewsInput(await readJson(request));
  const item = await withNewsErrors(() => updateNews(supabaseAdmin, id, input));
  return NextResponse.json({ item });
}

export async function deleteNewsHandler(request: NextRequest, idParam: string) {
  await requireAdmin(request);
  const id = parseId(idParam);
  await withNewsErrors(() => deleteNewsRecord(supabaseAdmin, id));
  return new NextResponse(null, { status: 204 });
}

export async function getSettingsHandler(request: NextRequest) {
  await requireAdmin(request);
  return NextResponse.json({
    settings: await loadSiteSettings(supabaseAdmin),
  });
}

export async function putSettingsHandler(request: NextRequest) {
  await requireAdmin(request);
  const body = assertRecord(await readJson(request), "Body");
  const input = assertRecord(body.settings, "settings");
  const settings = Object.fromEntries(
    Object.entries(input).map(([key, value]) => [
      key,
      typeof value === "string" ? value : String(value ?? ""),
    ]),
  );
  const previous = await loadSiteSettings(supabaseAdmin);
  await persistSiteSettings(supabaseAdmin, settings, previous);
  return NextResponse.json({
    settings: await loadSiteSettings(supabaseAdmin),
  });
}

export async function getGalleryHandler(request: NextRequest) {
  await requireAdmin(request);
  return NextResponse.json({ items: await loadGallery(supabaseAdmin) });
}

export async function postGalleryHandler(request: NextRequest) {
  await requireAdmin(request);
  const body = assertRecord(await readJson(request), "Body");
  const src = assertString(body.src, "src");
  const title = optionalString(body.title, "title") ?? "";
  await createGalleryItem(supabaseAdmin, src, title);
  return NextResponse.json(
    { items: await loadGallery(supabaseAdmin) },
    { status: 201 },
  );
}

export async function patchGalleryHandler(
  request: NextRequest,
  idParam: string,
) {
  await requireAdmin(request);
  const id = parseId(idParam);
  const body = assertRecord(await readJson(request), "Body");
  await updateGalleryItem(supabaseAdmin, id, {
    title: optionalString(body.title, "title"),
    aktif: optionalBoolean(body.aktif, "aktif"),
    src: optionalString(body.src, "src"),
    time: optionalString(body.time, "time"),
    aspect: optionalString(body.aspect, "aspect"),
    rotate: optionalString(body.rotate, "rotate"),
  });
  return NextResponse.json({ items: await loadGallery(supabaseAdmin) });
}

export async function deleteGalleryHandler(
  request: NextRequest,
  idParam: string,
) {
  await requireAdmin(request);
  const id = parseId(idParam);
  await deleteGalleryItem(supabaseAdmin, id);
  return NextResponse.json({ items: await loadGallery(supabaseAdmin) });
}

export async function getPromoHandler(request: NextRequest) {
  await requireAdmin(request);
  return NextResponse.json({ promo: await loadPromo(supabaseAdmin) });
}

export async function putPromoHandler(request: NextRequest) {
  await requireAdmin(request);
  const body = assertRecord(await readJson(request), "Body");
  const input = assertRecord(body.promo, "promo");
  const promo: PromoBeranda = {
    aktif: optionalBoolean(input.aktif, "promo.aktif") ?? false,
    badge: optionalString(input.badge, "promo.badge") ?? "",
    diskon: optionalString(input.diskon, "promo.diskon") ?? "",
    judul: optionalString(input.judul, "promo.judul") ?? "",
    deskripsi: optionalString(input.deskripsi, "promo.deskripsi") ?? "",
    kode: optionalString(input.kode, "promo.kode") ?? "",
    catatan: optionalString(input.catatan, "promo.catatan") ?? "",
    bannerUrl: optionalString(input.bannerUrl, "promo.bannerUrl") ?? "",
  };
  await savePromo(supabaseAdmin, promo);
  return NextResponse.json({ promo: await loadPromo(supabaseAdmin) });
}

export async function getHeroSlidesHandler(request: NextRequest) {
  await requireAdmin(request);
  return NextResponse.json({ items: await loadHeroSlides(supabaseAdmin) });
}

export async function putHeroSlidesHandler(request: NextRequest) {
  await requireAdmin(request);
  const body = assertRecord(await readJson(request), "Body");
  const input = assertArray(body.slides, "slides");
  const slides: HeroSlideRecord[] = input.map((value, index) => {
    const slide = assertRecord(value, `slides[${index}]`);
    return {
      id: Number(slide.id) || index + 1,
      src: assertString(slide.src, `slides[${index}].src`),
      alt: optionalString(slide.alt, `slides[${index}].alt`) ?? "",
      urutan: Number(slide.urutan) || index + 1,
      aktif: optionalBoolean(slide.aktif, `slides[${index}].aktif`) ?? true,
    };
  });
  await saveHeroSlides(supabaseAdmin, slides);
  return NextResponse.json({ items: await loadHeroSlides(supabaseAdmin) });
}

export async function getStoryStepsHandler(request: NextRequest) {
  await requireAdmin(request);
  return NextResponse.json({ items: await loadStorySteps(supabaseAdmin) });
}

export async function putStoryStepsHandler(request: NextRequest) {
  await requireAdmin(request);
  const body = assertRecord(await readJson(request), "Body");
  const input = assertArray(body.steps, "steps");
  const steps: StoryStepRecord[] = input.map((value, index) => {
    const step = assertRecord(value, `steps[${index}]`);
    return {
      id: Number(step.id) || index + 1,
      title: optionalString(step.title, `steps[${index}].title`) ?? "",
      subtitle: optionalString(step.subtitle, `steps[${index}].subtitle`) ?? "",
      description:
        optionalString(step.description, `steps[${index}].description`) ?? "",
      footer: optionalString(step.footer, `steps[${index}].footer`) ?? "",
      mediaUrl:
        optionalString(step.mediaUrl, `steps[${index}].mediaUrl`) ?? "",
      urutan: Number(step.urutan) || index + 1,
    };
  });
  await persistStorySteps(supabaseAdmin, steps);
  return NextResponse.json({ items: await loadStorySteps(supabaseAdmin) });
}

export async function getActivityHandler(request: NextRequest) {
  await requireAdmin(request);
  return NextResponse.json({ items: await loadActivityLogs(supabaseAdmin) });
}

export async function postActivityHandler(request: NextRequest) {
  await requireAdmin(request);
  const body = assertRecord(await readJson(request), "Body");
  const message = assertString(body.message, "message");
  await persistActivityLog(supabaseAdmin, message);
  return NextResponse.json(
    { items: await loadActivityLogs(supabaseAdmin) },
    { status: 201 },
  );
}

export async function getAiArchiveHandler(request: NextRequest) {
  await requireAdmin(request);
  return NextResponse.json({ items: await loadAiArchive(supabaseAdmin) });
}

export async function postAiArchiveHandler(request: NextRequest) {
  await requireAdmin(request);
  const body = assertRecord(await readJson(request), "Body");
  const input = assertRecord(body.item, "item");
  const item = {
    h: optionalString(input.h, "item.h") ?? "",
    c: optionalString(input.c, "item.c") ?? "",
    t: optionalString(input.t, "item.t") ?? "",
    f: optionalString(input.f, "item.f") ?? "",
  };
  await persistAiArchive(supabaseAdmin, item);
  return NextResponse.json({ ok: true, item }, { status: 201 });
}

export async function postUploadHandler(request: NextRequest) {
  await requireAdmin(request);

  const form = await request.formData();
  const file = form.get("file");
  if (!(file instanceof File)) {
    throw new HttpError(400, "File gambar wajib dikirim.", "FILE_REQUIRED");
  }

  const folder = String(form.get("folder") ?? "settings");
  if (!mediaConfig.allowedFolders.has(folder)) {
    throw new HttpError(400, "Folder upload tidak valid.", "VALIDATION_ERROR");
  }
  if (!mediaConfig.allowedMimeTypes.has(file.type)) {
    throw new HttpError(400, "File harus berupa gambar.", "INVALID_FILE");
  }
  if (file.size > mediaConfig.maxFileSizeBytes) {
    throw new HttpError(
      413,
      "Ukuran file maksimal 10 MB.",
      "FILE_TOO_LARGE",
    );
  }
  const extension = mediaConfig.mimeToExtension[file.type];
  if (!extension) {
    throw new HttpError(400, "Format gambar tidak didukung.", "INVALID_FILE");
  }

  const path = `${folder}/${randomUUID()}.${extension}`;
  const { error } = await supabaseAdmin.storage
    .from(mediaConfig.bucket)
    .upload(path, await file.arrayBuffer(), {
      cacheControl: "31536000",
      contentType: file.type,
      upsert: false,
    });
  if (error) {
    throw new HttpError(
      502,
      `Gagal mengunggah gambar: ${error.message}`,
      "UPLOAD_FAILED",
    );
  }

  const { data } = supabaseAdmin.storage
    .from(mediaConfig.bucket)
    .getPublicUrl(path);
  return NextResponse.json(
    { url: data.publicUrl, path },
    { status: 201 },
  );
}

export async function getDashboardTicketHandler(request: NextRequest) {
  const admin = await requireAdmin(request);

  const secret = serverEnv.dashboardTicketSecret;
  if (!secret || secret.length < 32) {
    throw new HttpError(
      500,
      "DASHBOARD_TICKET_SECRET belum diatur atau kurang dari 32 karakter.",
      "DASHBOARD_SECRET_MISSING",
    );
  }

  const key = new TextEncoder().encode(secret);
  const ticket = await new SignJWT({ role: "admin" })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(admin.sub)
    .setIssuer("starbud-website")
    .setAudience("starbud-dashboard")
    .setJti(randomUUID())
    .setIssuedAt()
    .setExpirationTime("90s")
    .sign(key);

  return NextResponse.json({
    url: `${DASHBOARD_BASE_URL}&tiket=${encodeURIComponent(ticket)}`,
    tiket: ticket,
  });
}
