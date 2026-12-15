import { randomUUID } from "node:crypto";
import { SignJWT } from "jose";
import { revalidateTag } from "../web-http";
import { AppResponse as NextResponse, type AppRequest as NextRequest } from "../web-http";
import {
  loadActivityLogs,
  persistActivityLog,
} from "@/lib/repositories/activity";
import {
  loadAiArchive,
  loadChatInferences,
  persistAiArchive,
} from "@/lib/repositories/ai";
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
} from "@/lib/repositories/news";
import {
  loadSiteSettings,
  loadStorySteps,
  persistSiteSettings,
  persistStorySteps,
  type StoryStepRecord,
} from "@/lib/repositories/settings";
import { requireAdmin } from "../auth";
import { requestContentIdea } from "../ai-content";
import { getBootstrapData } from "../content";
import { serverEnv } from "../env";
import { HttpError, readJson } from "../http";
import { detectImageMime, mediaConfig } from "../media";
import { clientIp, rateLimit, rateLimitResponse } from "../rate-limit";
import {
  activitySchema,
  aiArchiveSchema,
  galleryCreateSchema,
  galleryUpdateSchema,
  heroSlidesPayloadSchema,
  menuPayloadSchema,
  newsSchema,
  parseWith,
  promoPayloadSchema,
  settingsPayloadSchema,
  storyStepsPayloadSchema,
} from "../schemas";
import { parseId } from "../validators";
import { supabaseAdmin } from "../supabase-admin";

const DASHBOARD_BASE_URL =
  "https://dashboard-starbud-capstone-a26-cs029.streamlit.app/?embed=true";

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
  return NextResponse.json(
    await getBootstrapData(undefined, { includePrivate: true }),
  );
}

export async function getMenuHandler(request: NextRequest) {
  await requireAdmin(request);
  const data = await loadMenu(supabaseAdmin);
  return NextResponse.json({ items: data.items, categories: data.categories });
}

export async function putMenuHandler(request: NextRequest) {
  await requireAdmin(request);
  const { items } = parseWith(menuPayloadSchema, await readJson(request));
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
  const input = parseWith(newsSchema, await readJson(request));
  const item = await withNewsErrors(() => createNews(supabaseAdmin, input));
  revalidateTag("news-articles", "max");
  return NextResponse.json({ item }, { status: 201 });
}

export async function patchNewsHandler(request: NextRequest, idParam: string) {
  await requireAdmin(request);
  const id = parseId(idParam);
  const input = parseWith(newsSchema, await readJson(request));
  const item = await withNewsErrors(() => updateNews(supabaseAdmin, id, input));
  revalidateTag("news-articles", "max");
  return NextResponse.json({ item });
}

export async function deleteNewsHandler(request: NextRequest, idParam: string) {
  await requireAdmin(request);
  const id = parseId(idParam);
  await withNewsErrors(() => deleteNewsRecord(supabaseAdmin, id));
  revalidateTag("news-articles", "max");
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
  const { settings } = parseWith(
    settingsPayloadSchema,
    await readJson(request),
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
  const { src, title } = parseWith(
    galleryCreateSchema,
    await readJson(request),
  );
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
  const patch = parseWith(galleryUpdateSchema, await readJson(request));
  await updateGalleryItem(supabaseAdmin, id, {
    title: patch.title,
    aktif: patch.aktif,
    src: patch.src,
    time: patch.time,
    aspect: patch.aspect,
    rotate: patch.rotate,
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
  const { promo } = parseWith(promoPayloadSchema, await readJson(request));
  await savePromo(supabaseAdmin, promo);
  return NextResponse.json({ promo: await loadPromo(supabaseAdmin) });
}

export async function getHeroSlidesHandler(request: NextRequest) {
  await requireAdmin(request);
  return NextResponse.json({ items: await loadHeroSlides(supabaseAdmin) });
}

export async function putHeroSlidesHandler(request: NextRequest) {
  await requireAdmin(request);
  const { slides } = parseWith(
    heroSlidesPayloadSchema,
    await readJson(request),
  );
  const records: HeroSlideRecord[] = slides.map((slide, index) => ({
    id: slide.id || index + 1,
    src: slide.src,
    alt: slide.alt,
    urutan: slide.urutan || index + 1,
    aktif: slide.aktif,
  }));
  await saveHeroSlides(supabaseAdmin, records);
  return NextResponse.json({ items: await loadHeroSlides(supabaseAdmin) });
}

export async function getStoryStepsHandler(request: NextRequest) {
  await requireAdmin(request);
  return NextResponse.json({ items: await loadStorySteps(supabaseAdmin) });
}

export async function putStoryStepsHandler(request: NextRequest) {
  await requireAdmin(request);
  const { steps } = parseWith(
    storyStepsPayloadSchema,
    await readJson(request),
  );
  const records: StoryStepRecord[] = steps.map((step, index) => ({
    id: step.id || index + 1,
    title: step.title,
    subtitle: step.subtitle,
    description: step.description,
    footer: step.footer,
    mediaUrl: step.mediaUrl,
    urutan: step.urutan || index + 1,
  }));
  await persistStorySteps(supabaseAdmin, records);
  return NextResponse.json({ items: await loadStorySteps(supabaseAdmin) });
}

export async function getActivityHandler(request: NextRequest) {
  await requireAdmin(request);
  return NextResponse.json({ items: await loadActivityLogs(supabaseAdmin) });
}

export async function postActivityHandler(request: NextRequest) {
  await requireAdmin(request);
  const { message } = parseWith(activitySchema, await readJson(request));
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

export async function getChatInferenceHistoryHandler(request: NextRequest) {
  await requireAdmin(request);
  return NextResponse.json({ items: await loadChatInferences(supabaseAdmin) });
}

export async function postAiArchiveHandler(request: NextRequest) {
  await requireAdmin(request);
  const { item } = parseWith(aiArchiveSchema, await readJson(request));
  await persistAiArchive(supabaseAdmin, item);
  return NextResponse.json({ ok: true, item }, { status: 201 });
}

export async function postAiContentIdeaHandler(request: NextRequest) {
  await requireAdmin(request);

  const ip = clientIp(request);
  const limit = rateLimit(`ai-content:${ip}`, 8, 60_000);
  if (limit.limited) {
    return rateLimitResponse(
      limit.retryAfter,
      "Terlalu banyak permintaan ide konten. Coba lagi sebentar lagi.",
    );
  }

  const contentLength = Number(request.headers.get("content-length") ?? "0");
  if (contentLength > mediaConfig.maxRequestBytes) {
    throw new HttpError(
      413,
      "Ukuran file maksimal 10 MB.",
      "FILE_TOO_LARGE",
    );
  }

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    throw new HttpError(
      400,
      "Data unggahan tidak dapat dibaca. Coba unggah ulang.",
      "INVALID_FORM_DATA",
    );
  }

  const image = form.get("image");
  if (!(image instanceof File)) {
    throw new HttpError(400, "File gambar wajib dikirim.", "FILE_REQUIRED");
  }

  if (image.size > mediaConfig.maxFileSizeBytes) {
    throw new HttpError(
      413,
      "Ukuran file maksimal 10 MB.",
      "FILE_TOO_LARGE",
    );
  }

  const buffer = await image.arrayBuffer();
  if (buffer.byteLength > mediaConfig.maxFileSizeBytes) {
    throw new HttpError(
      413,
      "Ukuran file maksimal 10 MB.",
      "FILE_TOO_LARGE",
    );
  }

  const detectedMime = detectImageMime(new Uint8Array(buffer));
  const supportedMime =
    detectedMime === "image/jpeg" ||
    detectedMime === "image/png" ||
    detectedMime === "image/webp" ||
    detectedMime === "image/gif";
  if (!detectedMime || !supportedMime) {
    throw new HttpError(
      400,
      "Gunakan gambar JPG, PNG, WEBP, atau GIF yang valid.",
      "INVALID_FILE",
    );
  }

  const declaredMime =
    image.type === "image/jpg" ? "image/jpeg" : image.type.toLowerCase();
  if (declaredMime && declaredMime !== detectedMime) {
    throw new HttpError(
      400,
      "Format file tidak sesuai dengan isi gambarnya.",
      "INVALID_FILE",
    );
  }

  const briefValue = form.get("brief");
  const brief = typeof briefValue === "string" ? briefValue.trim() : "";
  if (brief.length > 1000) {
    throw new HttpError(
      422,
      "Brief promosi maksimal 1000 karakter.",
      "VALIDATION_ERROR",
    );
  }

  const result = await requestContentIdea(buffer, detectedMime, brief);
  return NextResponse.json(result);
}


export async function postUploadHandler(request: NextRequest) {
  await requireAdmin(request);

  const ip = clientIp(request);
  const limit = rateLimit(`upload:${ip}`, 20, 60_000);
  if (limit.limited) {
    return rateLimitResponse(
      limit.retryAfter,
      "Terlalu banyak unggahan. Coba lagi sebentar lagi.",
    );
  }

  const contentLength = Number(request.headers.get("content-length") ?? "0");
  if (contentLength > mediaConfig.maxRequestBytes) {
    throw new HttpError(
      413,
      "Ukuran file maksimal 10 MB.",
      "FILE_TOO_LARGE",
    );
  }

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    throw new HttpError(
      400,
      "Data unggahan tidak dapat dibaca. Coba unggah ulang.",
      "INVALID_FORM_DATA",
    );
  }

  const file = form.get("file");
  if (!(file instanceof File)) {
    throw new HttpError(400, "File gambar wajib dikirim.", "FILE_REQUIRED");
  }

  const folder = String(form.get("folder") ?? "settings");
  if (!mediaConfig.allowedFolders.has(folder)) {
    throw new HttpError(400, "Folder upload tidak valid.", "VALIDATION_ERROR");
  }
  if (file.size > mediaConfig.maxFileSizeBytes) {
    throw new HttpError(
      413,
      "Ukuran file maksimal 10 MB.",
      "FILE_TOO_LARGE",
    );
  }

  const buffer = new Uint8Array(await file.arrayBuffer());
  if (buffer.byteLength > mediaConfig.maxFileSizeBytes) {
    throw new HttpError(
      413,
      "Ukuran file maksimal 10 MB.",
      "FILE_TOO_LARGE",
    );
  }

  const detectedMime = detectImageMime(buffer);
  if (!detectedMime || !mediaConfig.allowedMimeTypes.has(detectedMime)) {
    throw new HttpError(
      400,
      "Isi file bukan gambar yang didukung. Gunakan JPG, PNG, WEBP, GIF, atau AVIF.",
      "INVALID_FILE",
    );
  }
  if (file.type && file.type !== detectedMime) {
    throw new HttpError(
      400,
      "Format file tidak sesuai dengan isi gambarnya.",
      "INVALID_FILE",
    );
  }

  const extension = mediaConfig.mimeToExtension[detectedMime];
  const path = `${folder}/${randomUUID()}.${extension}`;
  const { error } = await supabaseAdmin.storage
    .from(mediaConfig.bucket)
    .upload(path, buffer, {
      cacheControl: "31536000",
      contentType: detectedMime,
      upsert: false,
    });
  if (error) {
    console.error("[upload] gagal mengunggah media:", error.message);
    throw new HttpError(
      502,
      "Gagal mengunggah gambar. Coba lagi beberapa saat lagi.",
      "UPLOAD_FAILED",
    );
  }

  const { data } = supabaseAdmin.storage
    .from(mediaConfig.bucket)
    .getPublicUrl(path);
  return NextResponse.json({ url: data.publicUrl, path }, { status: 201 });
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
  const ticket = await new SignJWT({ role: "admin", email: admin.email })
    .setProtectedHeader({ alg: "HS256", typ: "JWT" })
    .setSubject(admin.sub)
    .setIssuer("starbud-website")
    .setAudience("starbud-dashboard")
    .setJti(randomUUID())
    .setIssuedAt()
    .setExpirationTime("120s")
    .sign(key);

  return NextResponse.json({
    url: `${DASHBOARD_BASE_URL}&tiket=${encodeURIComponent(ticket)}`,
    tiket: ticket,
  });
}
