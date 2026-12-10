import { randomUUID } from "node:crypto";
import type { Request, Response } from "express";
import { SignJWT } from "jose";
import type { MenuItem, PromoBeranda } from "../../../lib/data";
import { loadActivityLogs, persistActivityLog } from "../../../lib/repositories/activity";
import { loadAiArchive, persistAiArchive, type AiArchiveRow } from "../../../lib/repositories/ai";
import { loadHeroSlides, loadPromo, saveHeroSlides, savePromo, type HeroSlideRecord } from "../../../lib/repositories/content";
import { createGalleryItem, deleteGalleryItem, loadGallery, updateGalleryItem } from "../../../lib/repositories/gallery";
import { loadMenu, persistMenu } from "../../../lib/repositories/menu";
import {
  createNews,
  deleteNews as deleteNewsRecord,
  loadNews,
  NewsNotFoundError,
  updateNews,
  type NewsInput,
} from "../../../lib/repositories/news";
import { loadSiteSettings, loadStorySteps, persistSiteSettings, persistStorySteps, type StoryStepRecord } from "../../../lib/repositories/settings";
import { appConfig } from "../config/validateEnv";
import { supabaseAdmin } from "../lib/supabaseAdmin";
import { HttpError } from "../utils/httpErrors";
import { assertArray, assertRecord, assertString, optionalBoolean, optionalString, parseId } from "../utils/validators";
import { getBootstrapData } from "../services/contentService";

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
    throw new HttpError(400, "Slug hanya boleh berisi huruf kecil, angka, dan tanda hubung.", "VALIDATION_ERROR");
  }
  if (summary.length > 500) {
    throw new HttpError(400, "Ringkasan maksimal 500 karakter.", "VALIDATION_ERROR");
  }
  if (content.length > 50000) {
    throw new HttpError(400, "Isi berita maksimal 50.000 karakter.", "VALIDATION_ERROR");
  }
  if (category.length > 80) {
    throw new HttpError(400, "Kategori maksimal 80 karakter.", "VALIDATION_ERROR");
  }
  if (status !== "draft" && status !== "published") {
    throw new HttpError(400, "Status berita tidak valid.", "VALIDATION_ERROR");
  }

  let validImageUrl = imageUrl.startsWith("/images/") && !imageUrl.startsWith("//");
  if (!validImageUrl) {
    try {
      const parsed = new URL(imageUrl);
      const supabaseOrigin = new URL(appConfig.supabaseUrl).origin;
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
    throw new HttpError(400, "Gambar harus berasal dari media Starbud.", "VALIDATION_ERROR");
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

export async function getBootstrap(_req: Request, res: Response) { res.json(await getBootstrapData()); }
export async function getMenu(_req: Request, res: Response) {
  const data = await loadMenu(supabaseAdmin);
  res.json({ items: data.items, categories: data.categories });
}
export async function putMenu(req: Request, res: Response) {
  const body = assertRecord(req.body, "Body");
  const items = assertArray(body.items, "items") as MenuItem[];
  const current = await loadMenu(supabaseAdmin);
  const saved = await persistMenu(supabaseAdmin, current.items, items);
  res.json({ items: saved, categories: current.categories });
}
export async function getNews(_req: Request, res: Response) {
  res.json({ items: await loadNews(supabaseAdmin) });
}
export async function postNews(req: Request, res: Response) {
  const input = parseNewsInput(req.body);
  const item = await withNewsErrors(() => createNews(supabaseAdmin, input));
  res.status(201).json({ item });
}
export async function patchNews(req: Request, res: Response) {
  const id = parseId(req.params.id);
  const input = parseNewsInput(req.body);
  const item = await withNewsErrors(() => updateNews(supabaseAdmin, id, input));
  res.json({ item });
}
export async function deleteNews(req: Request, res: Response) {
  const id = parseId(req.params.id);
  await withNewsErrors(() => deleteNewsRecord(supabaseAdmin, id));
  res.status(204).end();
}
export async function getSettings(_req: Request, res: Response) { res.json({ settings: await loadSiteSettings(supabaseAdmin) }); }
export async function putSettings(req: Request, res: Response) {
  const body = assertRecord(req.body, "Body");
  const input = assertRecord(body.settings, "settings");
  const settings = Object.fromEntries(Object.entries(input).map(([k, v]) => [k, typeof v === "string" ? v : String(v ?? "")]));
  const previous = await loadSiteSettings(supabaseAdmin);
  await persistSiteSettings(supabaseAdmin, settings, previous);
  res.json({ settings: await loadSiteSettings(supabaseAdmin) });
}
export async function getGallery(_req: Request, res: Response) { res.json({ items: await loadGallery(supabaseAdmin) }); }
export async function postGallery(req: Request, res: Response) {
  const body = assertRecord(req.body, "Body");
  const src = assertString(body.src, "src");
  const title = optionalString(body.title, "title") ?? "";
  await createGalleryItem(supabaseAdmin, src, title);
  res.status(201).json({ items: await loadGallery(supabaseAdmin) });
}
export async function patchGallery(req: Request, res: Response) {
  const id = parseId(req.params.id);
  const body = assertRecord(req.body, "Body");
  await updateGalleryItem(supabaseAdmin, id, {
    title: optionalString(body.title, "title"),
    aktif: optionalBoolean(body.aktif, "aktif"),
    src: optionalString(body.src, "src"),
    time: optionalString(body.time, "time"),
    aspect: optionalString(body.aspect, "aspect"),
    rotate: optionalString(body.rotate, "rotate"),
  });
  res.json({ items: await loadGallery(supabaseAdmin) });
}
export async function deleteGallery(req: Request, res: Response) {
  const id = parseId(req.params.id);
  await deleteGalleryItem(supabaseAdmin, id);
  res.json({ items: await loadGallery(supabaseAdmin) });
}
export async function getPromo(_req: Request, res: Response) { res.json({ promo: await loadPromo(supabaseAdmin) }); }
export async function putPromo(req: Request, res: Response) {
  const body = assertRecord(req.body, "Body");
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
  res.json({ promo: await loadPromo(supabaseAdmin) });
}
export async function getHeroSlides(_req: Request, res: Response) { res.json({ items: await loadHeroSlides(supabaseAdmin) }); }
export async function putHeroSlides(req: Request, res: Response) {
  const body = assertRecord(req.body, "Body");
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
  res.json({ items: await loadHeroSlides(supabaseAdmin) });
}
export async function getStorySteps(_req: Request, res: Response) { res.json({ items: await loadStorySteps(supabaseAdmin) }); }
export async function putStorySteps(req: Request, res: Response) {
  const body = assertRecord(req.body, "Body");
  const input = assertArray(body.steps, "steps");
  const steps: StoryStepRecord[] = input.map((value, index) => {
    const step = assertRecord(value, `steps[${index}]`);
    return {
      id: Number(step.id) || index + 1,
      title: optionalString(step.title, `steps[${index}].title`) ?? "",
      subtitle: optionalString(step.subtitle, `steps[${index}].subtitle`) ?? "",
      description: optionalString(step.description, `steps[${index}].description`) ?? "",
      footer: optionalString(step.footer, `steps[${index}].footer`) ?? "",
      mediaUrl: optionalString(step.mediaUrl, `steps[${index}].mediaUrl`) ?? "",
      urutan: Number(step.urutan) || index + 1,
    };
  });
  await persistStorySteps(supabaseAdmin, steps);
  res.json({ items: await loadStorySteps(supabaseAdmin) });
}
export async function getActivity(_req: Request, res: Response) { res.json({ items: await loadActivityLogs(supabaseAdmin) }); }
export async function postActivity(req: Request, res: Response) {
  const body = assertRecord(req.body, "Body");
  const message = assertString(body.message, "message");
  await persistActivityLog(supabaseAdmin, message);
  res.status(201).json({ items: await loadActivityLogs(supabaseAdmin) });
}
export async function getAiArchive(_req: Request, res: Response) { res.json({ items: await loadAiArchive(supabaseAdmin) }); }
export async function postAiArchive(req: Request, res: Response) {
  const body = assertRecord(req.body, "Body");
  const input = assertRecord(body.item, "item");
  const item = {
    h: optionalString(input.h, "item.h") ?? "",
    c: optionalString(input.c, "item.c") ?? "",
    t: optionalString(input.t, "item.t") ?? "",
    f: optionalString(input.f, "item.f") ?? "",
  };
  await persistAiArchive(supabaseAdmin, item);
  res.status(201).json({ ok: true, item });
}
export async function postUpload(req: Request, res: Response) {
  if (!req.file) throw new HttpError(400, "File gambar wajib dikirim.", "FILE_REQUIRED");
  const folder = String(req.body?.folder ?? "settings");
  if (!appConfig.media.allowedFolders.has(folder)) throw new HttpError(400, "Folder upload tidak valid.", "VALIDATION_ERROR");
  const extension = appConfig.media.mimeToExtension[req.file.mimetype];
  if (!extension) throw new HttpError(400, "Format gambar tidak didukung.", "INVALID_FILE");
  const path = `${folder}/${randomUUID()}.${extension}`;
  const { error } = await supabaseAdmin.storage.from(appConfig.media.bucket).upload(path, req.file.buffer, {
    cacheControl: "31536000", contentType: req.file.mimetype, upsert: false,
  });
  if (error) throw new HttpError(502, `Gagal mengunggah gambar: ${error.message}`, "UPLOAD_FAILED");
  const { data } = supabaseAdmin.storage.from(appConfig.media.bucket).getPublicUrl(path);
  res.status(201).json({ url: data.publicUrl, path });
}
export async function getDashboardTicket(req: Request, res: Response) {
  if (!appConfig.dashboardTicketSecret || appConfig.dashboardTicketSecret.length < 32) {
    throw new HttpError(500, "DASHBOARD_TICKET_SECRET belum diatur atau kurang dari 32 karakter.", "DASHBOARD_SECRET_MISSING");
  }
  const key = new TextEncoder().encode(appConfig.dashboardTicketSecret);
  const ticket = await new SignJWT({ role: "admin" })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(req.admin?.sub ?? "starbud-admin")
    .setIssuer("starbud-website")
    .setAudience("starbud-dashboard")
    .setJti(randomUUID())
    .setIssuedAt()
    .setExpirationTime("90s")
    .sign(key);
  res.json({
    url: `https://dashboard-starbud-capstone-a26.streamlit.app/?embed=true&tiket=${encodeURIComponent(ticket)}`,
    tiket: ticket,
  });
}
