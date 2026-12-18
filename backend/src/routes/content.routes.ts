import { Router } from "express";
import { bridge } from "../middlewares/express-bridge.js";
import {
  getActivityHandler,
  getBootstrapHandler as getAdminBootstrapHandler,
  getDashboardTicketHandler,
  getHeroSlidesHandler as getAdminHeroSlidesHandler,
  getPromoHandler as getAdminPromoHandler,
  getSettingsHandler as getAdminSettingsHandler,
  getStoryStepsHandler as getAdminStoryStepsHandler,
  postActivityHandler,
  postUploadHandler,
  putHeroSlidesHandler,
  putPromoHandler,
  putSettingsHandler,
  putStoryStepsHandler,
} from "../controllers/admin.controller.js";
import {
  deleteFavoriteHandler,
  getBootstrapHandler as getPublicBootstrapHandler,
  getFavoritesHandler,
  getHeroSlidesHandler as getPublicHeroSlidesHandler,
  getPromoHandler as getPublicPromoHandler,
  getSettingsHandler as getPublicSettingsHandler,
  getStoryStepsHandler as getPublicStoryStepsHandler,
  postFavoriteHandler,
} from "../controllers/public.controller.js";

export const contentRouter = Router();

// RESTful resource routes
contentRouter.get("/settings", bridge(() => getPublicSettingsHandler()));
contentRouter.put("/settings", bridge((req) => putSettingsHandler(req)));
contentRouter.get("/promos", bridge(() => getPublicPromoHandler()));
contentRouter.put("/promos", bridge((req) => putPromoHandler(req)));
contentRouter.get("/hero-slides", bridge(() => getPublicHeroSlidesHandler()));
contentRouter.put("/hero-slides", bridge((req) => putHeroSlidesHandler(req)));
contentRouter.get("/story-steps", bridge(() => getPublicStoryStepsHandler()));
contentRouter.put("/story-steps", bridge((req) => putStoryStepsHandler(req)));
contentRouter.get(
  "/favorites/:visitorId",
  bridge((_req, raw) => getFavoritesHandler(String(raw.params.visitorId ?? ""))),
);
contentRouter.post("/favorites", bridge((req) => postFavoriteHandler(req)));
contentRouter.delete(
  "/favorites/:visitorId/:menuId",
  bridge((req, raw) =>
    deleteFavoriteHandler(
      req,
      String(raw.params.visitorId ?? ""),
      String(raw.params.menuId ?? ""),
    ),
  ),
);
contentRouter.post("/uploads", bridge((req) => postUploadHandler(req)));
contentRouter.get("/dashboard-ticket", bridge((req) => getDashboardTicketHandler(req)));

// Role-scoped compatibility routes
contentRouter.get("/public/bootstrap", bridge((req) => getPublicBootstrapHandler(req)));
contentRouter.get("/public/settings", bridge(() => getPublicSettingsHandler()));
contentRouter.get("/public/promo", bridge(() => getPublicPromoHandler()));
contentRouter.get("/public/hero-slides", bridge(() => getPublicHeroSlidesHandler()));
contentRouter.get("/public/story-steps", bridge(() => getPublicStoryStepsHandler()));
contentRouter.get(
  "/public/favorites/:visitorId",
  bridge((_req, raw) => getFavoritesHandler(String(raw.params.visitorId ?? ""))),
);
contentRouter.post("/public/favorites", bridge((req) => postFavoriteHandler(req)));
contentRouter.delete(
  "/public/favorites/:visitorId/:menuId",
  bridge((req, raw) =>
    deleteFavoriteHandler(
      req,
      String(raw.params.visitorId ?? ""),
      String(raw.params.menuId ?? ""),
    ),
  ),
);

contentRouter.get("/admin/bootstrap", bridge((req) => getAdminBootstrapHandler(req)));
contentRouter.get("/admin/settings", bridge((req) => getAdminSettingsHandler(req)));
contentRouter.put("/admin/settings", bridge((req) => putSettingsHandler(req)));
contentRouter.get("/admin/promo", bridge((req) => getAdminPromoHandler(req)));
contentRouter.put("/admin/promo", bridge((req) => putPromoHandler(req)));
contentRouter.get("/admin/hero-slides", bridge((req) => getAdminHeroSlidesHandler(req)));
contentRouter.put("/admin/hero-slides", bridge((req) => putHeroSlidesHandler(req)));
contentRouter.get("/admin/story-steps", bridge((req) => getAdminStoryStepsHandler(req)));
contentRouter.put("/admin/story-steps", bridge((req) => putStoryStepsHandler(req)));
contentRouter.get("/admin/activity", bridge((req) => getActivityHandler(req)));
contentRouter.post("/admin/activity", bridge((req) => postActivityHandler(req)));
contentRouter.post("/admin/uploads", bridge((req) => postUploadHandler(req)));
contentRouter.get("/admin/dashboard-ticket", bridge((req) => getDashboardTicketHandler(req)));
