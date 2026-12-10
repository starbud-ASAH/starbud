import "server-only";
import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { CHATBOT_FALLBACK_SUGGESTIONS, getChatbotReply } from "@/lib/chatbot";
import { INITIAL_MENU, type MenuItem } from "@/lib/data";
import { loadActivityLogs } from "@/lib/repositories/activity";
import { loadAiArchive } from "@/lib/repositories/ai";
import { loadHeroSlides, loadPromo } from "@/lib/repositories/content";
import {
  addFavorite,
  loadFavorites,
  removeFavorite,
} from "@/lib/repositories/favorites";
import { loadGallery } from "@/lib/repositories/gallery";
import { loadMenu } from "@/lib/repositories/menu";
import { loadNews, loadPublishedNewsBySlug } from "@/lib/repositories/news";
import {
  loadSiteSettings,
  loadStorySteps,
} from "@/lib/repositories/settings";
import { requestChatbotReply } from "../chatbot";
import { getBootstrapData } from "../content";
import { HttpError, readJson } from "../http";
import { clientIp, rateLimit } from "../rate-limit";
import {
  assertRecord,
  assertString,
  optionalVisitorId,
  parseId,
} from "../validators";
import { supabaseAdmin } from "../supabase-admin";

export async function getBootstrapHandler(request: NextRequest) {
  const visitorId = optionalVisitorId(
    request.nextUrl.searchParams.get("visitorId") ?? undefined,
  );
  return NextResponse.json(await getBootstrapData(visitorId));
}

export async function postChatHandler(request: NextRequest) {
  const limit = rateLimit(`chat:${clientIp(request)}`);
  if (limit.limited) {
    return NextResponse.json(
      {
        error: {
          code: "RATE_LIMITED",
          message: "Terlalu banyak pertanyaan. Coba lagi sebentar lagi.",
        },
      },
      {
        status: 429,
        headers: { "Retry-After": String(limit.retryAfter) },
      },
    );
  }

  const body = assertRecord(await readJson(request), "Body");
  const question = assertString(body.pertanyaan, "Pertanyaan");
  if (question.length > 300) {
    throw new HttpError(
      400,
      "Pertanyaan maksimal 300 karakter.",
      "VALIDATION_ERROR",
    );
  }

  const aiReply = await requestChatbotReply(question);
  if (aiReply) {
    const { reply, suggestions } = aiReply;
    return NextResponse.json({
      jawaban: reply.jawaban,
      suggestions: suggestions.length
        ? suggestions
        : [...CHATBOT_FALLBACK_SUGGESTIONS],
      source: "ai",
      meta: {
        route: reply.route,
        intent: reply.intent,
        kategori: reply.kategori,
        score: reply.skor_kemiripan,
        generationMode: reply.generation_mode,
        latencyMs: reply.latency_ms,
      },
    });
  }

  let menuItems: MenuItem[] = INITIAL_MENU;
  try {
    const data = await loadMenu(supabaseAdmin);
    if (data.items.length) menuItems = data.items;
  } catch {
    /* fallback memakai menu bawaan */
  }

  return NextResponse.json({
    jawaban: getChatbotReply(question, menuItems),
    suggestions: [...CHATBOT_FALLBACK_SUGGESTIONS],
    source: "local",
  });
}

export async function getMenuHandler() {
  const data = await loadMenu(supabaseAdmin);
  return NextResponse.json({ items: data.items, categories: data.categories });
}

export async function getNewsHandler() {
  return NextResponse.json({ items: await loadNews(supabaseAdmin, true) });
}

export async function getNewsBySlugHandler(slug: string) {
  const item = await loadPublishedNewsBySlug(
    supabaseAdmin,
    assertString(slug, "Slug"),
  );
  if (!item) {
    throw new HttpError(404, "Berita tidak ditemukan.", "NOT_FOUND");
  }
  return NextResponse.json({ item });
}

export async function getSettingsHandler() {
  return NextResponse.json({
    settings: await loadSiteSettings(supabaseAdmin),
  });
}

export async function getGalleryHandler() {
  return NextResponse.json({ items: await loadGallery(supabaseAdmin) });
}

export async function getPromoHandler() {
  return NextResponse.json({ promo: await loadPromo(supabaseAdmin) });
}

export async function getHeroSlidesHandler() {
  return NextResponse.json({ items: await loadHeroSlides(supabaseAdmin) });
}

export async function getStoryStepsHandler() {
  return NextResponse.json({ items: await loadStorySteps(supabaseAdmin) });
}

export async function getActivityHandler() {
  return NextResponse.json({ items: await loadActivityLogs(supabaseAdmin) });
}

export async function getAiArchiveHandler() {
  return NextResponse.json({ items: await loadAiArchive(supabaseAdmin) });
}

export async function getFavoritesHandler(visitorIdParam: string) {
  const visitorId = optionalVisitorId(visitorIdParam);
  if (!visitorId) {
    throw new HttpError(400, "visitorId tidak valid.", "VALIDATION_ERROR");
  }
  return NextResponse.json({
    favorites: await loadFavorites(supabaseAdmin, visitorId),
  });
}

export async function postFavoriteHandler(request: NextRequest) {
  const body = assertRecord(await readJson(request), "Body");
  const visitorId = optionalVisitorId(body.visitorId);
  if (!visitorId) {
    throw new HttpError(400, "visitorId tidak valid.", "VALIDATION_ERROR");
  }
  const menuId = parseId(String(body.menuId ?? ""));
  await addFavorite(supabaseAdmin, visitorId, menuId);
  return NextResponse.json({ ok: true }, { status: 201 });
}

export async function deleteFavoriteHandler(
  visitorIdParam: string,
  menuIdParam: string,
) {
  const visitorId = optionalVisitorId(visitorIdParam);
  if (!visitorId) {
    throw new HttpError(400, "visitorId tidak valid.", "VALIDATION_ERROR");
  }
  await removeFavorite(supabaseAdmin, visitorId, parseId(menuIdParam));
  return new NextResponse(null, { status: 204 });
}
