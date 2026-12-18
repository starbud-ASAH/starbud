import { Router } from "express";
import { bridge } from "../middlewares/express-bridge.js";
import {
  deleteNewsHandler,
  getNewsHandler as getAdminNewsHandler,
  patchNewsHandler,
  postNewsHandler,
} from "../controllers/admin.controller.js";
import {
  getNewsBySlugHandler as getPublicNewsBySlugHandler,
  getNewsHandler as getPublicNewsHandler,
} from "../controllers/public.controller.js";

export const newsRouter = Router();

// RESTful resource routes
newsRouter.get("/news", bridge(() => getPublicNewsHandler()));
newsRouter.get(
  "/news/:slug",
  bridge((_req, raw) => getPublicNewsBySlugHandler(String(raw.params.slug ?? ""))),
);
newsRouter.post("/news", bridge((req) => postNewsHandler(req)));
newsRouter.patch(
  "/news/:id",
  bridge((req, raw) => patchNewsHandler(req, String(raw.params.id ?? ""))),
);
newsRouter.delete(
  "/news/:id",
  bridge((req, raw) => deleteNewsHandler(req, String(raw.params.id ?? ""))),
);

// Role-scoped compatibility routes
newsRouter.get("/public/news", bridge(() => getPublicNewsHandler()));
newsRouter.get(
  "/public/news/:slug",
  bridge((_req, raw) => getPublicNewsBySlugHandler(String(raw.params.slug ?? ""))),
);
newsRouter.get("/admin/news", bridge((req) => getAdminNewsHandler(req)));
newsRouter.post("/admin/news", bridge((req) => postNewsHandler(req)));
newsRouter.patch(
  "/admin/news/:id",
  bridge((req, raw) => patchNewsHandler(req, String(raw.params.id ?? ""))),
);
newsRouter.delete(
  "/admin/news/:id",
  bridge((req, raw) => deleteNewsHandler(req, String(raw.params.id ?? ""))),
);
