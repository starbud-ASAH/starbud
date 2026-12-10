import { Router } from "express";
import { chatRateLimit } from "../middlewares/rateLimit";
import { asyncHandler } from "../utils/asyncHandler";
import {
  deleteFavorite,
  getActivity,
  getAiArchive,
  getBootstrap,
  getFavorites,
  getGallery,
  getHeroSlides,
  getMenu,
  getNews,
  getNewsBySlug,
  getPromo,
  getSettings,
  getStorySteps,
  postChat,
  postFavorite,
} from "../controllers/publicController";

export const publicRoutes = Router();

publicRoutes.get("/bootstrap", asyncHandler(getBootstrap));
publicRoutes.post("/chat", chatRateLimit(), asyncHandler(postChat));
publicRoutes.get("/menu", asyncHandler(getMenu));
publicRoutes.get("/news", asyncHandler(getNews));
publicRoutes.get("/news/:slug", asyncHandler(getNewsBySlug));
publicRoutes.get("/settings", asyncHandler(getSettings));
publicRoutes.get("/gallery", asyncHandler(getGallery));
publicRoutes.get("/promo", asyncHandler(getPromo));
publicRoutes.get("/hero-slides", asyncHandler(getHeroSlides));
publicRoutes.get("/story-steps", asyncHandler(getStorySteps));
publicRoutes.get("/activity", asyncHandler(getActivity));
publicRoutes.get("/ai", asyncHandler(getAiArchive));
publicRoutes.get("/favorites/:visitorId", asyncHandler(getFavorites));
publicRoutes.post("/favorites", asyncHandler(postFavorite));
publicRoutes.delete("/favorites/:visitorId/:menuId", asyncHandler(deleteFavorite));
