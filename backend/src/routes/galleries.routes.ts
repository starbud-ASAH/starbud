import { Router } from "express";
import { bridge } from "../middlewares/express-bridge.js";
import {
  deleteGalleryHandler,
  getGalleryHandler as getAdminGalleryHandler,
  patchGalleryHandler,
  postGalleryHandler,
} from "../controllers/admin.controller.js";
import { getGalleryHandler as getPublicGalleryHandler } from "../controllers/public.controller.js";

export const galleriesRouter = Router();

// RESTful resource routes
galleriesRouter.get("/galleries", bridge(() => getPublicGalleryHandler()));
galleriesRouter.post("/galleries", bridge((req) => postGalleryHandler(req)));
galleriesRouter.patch(
  "/galleries/:id",
  bridge((req, raw) => patchGalleryHandler(req, String(raw.params.id ?? ""))),
);
galleriesRouter.delete(
  "/galleries/:id",
  bridge((req, raw) => deleteGalleryHandler(req, String(raw.params.id ?? ""))),
);

// Role-scoped compatibility routes
galleriesRouter.get("/public/gallery", bridge(() => getPublicGalleryHandler()));
galleriesRouter.get("/admin/gallery", bridge((req) => getAdminGalleryHandler(req)));
galleriesRouter.post("/admin/gallery", bridge((req) => postGalleryHandler(req)));
galleriesRouter.patch(
  "/admin/gallery/:id",
  bridge((req, raw) => patchGalleryHandler(req, String(raw.params.id ?? ""))),
);
galleriesRouter.delete(
  "/admin/gallery/:id",
  bridge((req, raw) => deleteGalleryHandler(req, String(raw.params.id ?? ""))),
);
