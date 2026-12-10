import type { Request, Response } from "express";
import {
  CHATBOT_FALLBACK_SUGGESTIONS,
  getChatbotReply,
} from "../../../lib/chatbot";
import { INITIAL_MENU, type MenuItem } from "../../../lib/data";
import { loadActivityLogs } from "../../../lib/repositories/activity";
import { loadAiArchive } from "../../../lib/repositories/ai";
import { loadHeroSlides, loadPromo } from "../../../lib/repositories/content";
import { loadGallery } from "../../../lib/repositories/gallery";
import { addFavorite, loadFavorites, removeFavorite } from "../../../lib/repositories/favorites";
import { loadMenu } from "../../../lib/repositories/menu";
import {
  loadNews,
  loadPublishedNewsBySlug,
} from "../../../lib/repositories/news";
import { loadSiteSettings, loadStorySteps } from "../../../lib/repositories/settings";
import { supabaseAdmin } from "../lib/supabaseAdmin";
import { requestChatbotReply } from "../services/chatbotService";
import { assertRecord, assertString, optionalVisitorId, parseId } from "../utils/validators";
import { HttpError } from "../utils/httpErrors";
import { getBootstrapData } from "../services/contentService";

export async function getBootstrap(request: Request, response: Response) {
  const visitorId = optionalVisitorId(request.query.visitorId);
  response.json(await getBootstrapData(visitorId));
}

export async function postChat(request: Request, response: Response) {
  const body = assertRecord(request.body, "Body");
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
    response.json({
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
    return;
  }

  let menuItems: MenuItem[] = INITIAL_MENU;
  try {
    const data = await loadMenu(supabaseAdmin);
    if (data.items.length) menuItems = data.items;
  } catch {
    /* fallback memakai menu bawaan */
  }

  response.json({
    jawaban: getChatbotReply(question, menuItems),
    suggestions: [...CHATBOT_FALLBACK_SUGGESTIONS],
    source: "local",
  });
}

export async function getMenu(_request: Request, response: Response) {
  const data = await loadMenu(supabaseAdmin);
  response.json({ items: data.items, categories: data.categories });
}

export async function getNews(_request: Request, response: Response) {
  response.json({ items: await loadNews(supabaseAdmin, true) });
}

export async function getNewsBySlug(request: Request, response: Response) {
  const slug = assertString(request.params.slug, "Slug");
  const item = await loadPublishedNewsBySlug(supabaseAdmin, slug);
  if (!item) {
    throw new HttpError(404, "Berita tidak ditemukan.", "NOT_FOUND");
  }
  response.json({ item });
}

export async function getSettings(_request: Request, response: Response) {
  response.json({ settings: await loadSiteSettings(supabaseAdmin) });
}

export async function getGallery(_request: Request, response: Response) {
  response.json({ items: await loadGallery(supabaseAdmin) });
}

export async function getPromo(_request: Request, response: Response) {
  response.json({ promo: await loadPromo(supabaseAdmin) });
}

export async function getHeroSlides(_request: Request, response: Response) {
  response.json({ items: await loadHeroSlides(supabaseAdmin) });
}

export async function getStorySteps(_request: Request, response: Response) {
  response.json({ items: await loadStorySteps(supabaseAdmin) });
}

export async function getActivity(_request: Request, response: Response) {
  response.json({ items: await loadActivityLogs(supabaseAdmin) });
}

export async function getAiArchive(_request: Request, response: Response) {
  response.json({ items: await loadAiArchive(supabaseAdmin) });
}

export async function getFavorites(request: Request, response: Response) {
  const visitorId = optionalVisitorId(request.params.visitorId);
  if (!visitorId) {
    response.status(400).json({ error: { code: "VALIDATION_ERROR", message: "visitorId tidak valid." } });
    return;
  }
  response.json({ favorites: await loadFavorites(supabaseAdmin, visitorId) });
}

export async function postFavorite(request: Request, response: Response) {
  const body = assertRecord(request.body, "Body");
  const visitorId = optionalVisitorId(body.visitorId);
  if (!visitorId) {
    response.status(400).json({ error: { code: "VALIDATION_ERROR", message: "visitorId tidak valid." } });
    return;
  }
  const menuId = parseId(String(body.menuId ?? ""));
  await addFavorite(supabaseAdmin, visitorId, menuId);
  response.status(201).json({ ok: true });
}

export async function deleteFavorite(request: Request, response: Response) {
  const visitorId = optionalVisitorId(request.params.visitorId);
  if (!visitorId) {
    response.status(400).json({ error: { code: "VALIDATION_ERROR", message: "visitorId tidak valid." } });
    return;
  }
  const menuId = parseId(request.params.menuId);
  await removeFavorite(supabaseAdmin, visitorId, menuId);
  response.status(204).end();
}
