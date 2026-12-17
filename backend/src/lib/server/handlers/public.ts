import type { AppRequest as NextRequest } from "../web-http.js";
import { AppResponse as NextResponse } from "../web-http.js";
import { CHATBOT_FALLBACK_SUGGESTIONS, getChatbotReply } from "../../../lib/chatbot.js";
import { INITIAL_MENU, type MenuItem } from "../../../lib/data.js";
import { recordChatInference } from "../../../lib/repositories/ai.js";
import { loadHeroSlides, loadPromo } from "../../../lib/repositories/content.js";
import {
  addFavorite,
  loadFavorites,
  removeFavorite,
} from "../../../lib/repositories/favorites.js";
import { loadGallery } from "../../../lib/repositories/gallery.js";
import { loadMenu } from "../../../lib/repositories/menu.js";
import { loadNews, loadPublishedNewsBySlug } from "../../../lib/repositories/news.js";
import {
  loadSiteSettings,
  loadStorySteps,
} from "../../../lib/repositories/settings.js";
import { requestChatbotReply } from "../chatbot.js";
import { getBootstrapData } from "../content.js";
import { HttpError, readJson } from "../http.js";
import { clientIp, rateLimit, rateLimitResponse } from "../rate-limit.js";
import {
  chatSchema,
  favoriteSchema,
  parseWith,
  slugSchema,
  visitorIdSchema,
} from "../schemas.js";
import { optionalVisitorId, parseId } from "../validators.js";
import { supabaseAdmin } from "../supabase-admin.js";

export async function getBootstrapHandler(request: NextRequest) {
  const visitorId = optionalVisitorId(
    request.nextUrl.searchParams.get("visitorId") ?? undefined,
  );
  return NextResponse.json(await getBootstrapData(visitorId));
}

export async function postChatHandler(request: NextRequest) {
  const limit = rateLimit(`chat:${clientIp(request)}`, 30, 60_000);
  if (limit.limited) {
    return rateLimitResponse(
      limit.retryAfter,
      "Terlalu banyak pertanyaan. Coba lagi sebentar lagi.",
    );
  }

  const { pertanyaan } = parseWith(chatSchema, await readJson(request));

  const aiReply = await requestChatbotReply(pertanyaan);
  if (aiReply) {
    const { reply, suggestions } = aiReply;
    const answerText = reply.jawaban ?? "";
    void recordChatInference(supabaseAdmin, {
      pertanyaan,
      jawaban: answerText,
      source: "ai",
      route: reply.route,
      intent: reply.intent,
      kategori: reply.kategori ?? null,
      skorKemiripan: reply.skor_kemiripan,
      generationMode: reply.generation_mode,
      latencyMs: reply.latency_ms,
    });
    return NextResponse.json({
      jawaban: answerText,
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

  const localAnswer = getChatbotReply(pertanyaan, menuItems);
  void recordChatInference(supabaseAdmin, {
    pertanyaan,
    jawaban: localAnswer,
    source: "local",
    route: "local_fallback",
    generationMode: "local_keyword_fallback",
  });

  return NextResponse.json({
    jawaban: localAnswer,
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
    parseWith(slugSchema, slug),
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

export async function getFavoritesHandler(visitorIdParam: string) {
  const visitorId = parseWith(visitorIdSchema, visitorIdParam);
  return NextResponse.json({
    favorites: await loadFavorites(supabaseAdmin, visitorId),
  });
}

export async function postFavoriteHandler(request: NextRequest) {
  const limit = rateLimit(`favorite:${clientIp(request)}`, 60, 60_000);
  if (limit.limited) {
    return rateLimitResponse(
      limit.retryAfter,
      "Terlalu banyak perubahan favorit. Coba lagi sebentar lagi.",
    );
  }

  const { visitorId, menuId } = parseWith(
    favoriteSchema,
    await readJson(request),
  );
  await addFavorite(supabaseAdmin, visitorId, menuId);
  return NextResponse.json({ ok: true }, { status: 201 });
}

export async function deleteFavoriteHandler(
  request: NextRequest,
  visitorIdParam: string,
  menuIdParam: string,
) {
  const limit = rateLimit(`favorite:${clientIp(request)}`, 60, 60_000);
  if (limit.limited) {
    return rateLimitResponse(
      limit.retryAfter,
      "Terlalu banyak perubahan favorit. Coba lagi sebentar lagi.",
    );
  }

  const visitorId = parseWith(visitorIdSchema, visitorIdParam);
  await removeFavorite(supabaseAdmin, visitorId, parseId(menuIdParam));
  return new NextResponse(null, { status: 204 });
}
