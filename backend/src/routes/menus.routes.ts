import { Router } from "express";
import { bridge } from "../middlewares/express-bridge.js";
import {
  getMenuHandler as getAdminMenuHandler,
  putMenuHandler,
} from "../controllers/admin.controller.js";
import { getMenuHandler as getPublicMenuHandler } from "../controllers/public.controller.js";

export const menusRouter = Router();

// RESTful resource routes
menusRouter.get("/menus", bridge(() => getPublicMenuHandler()));
menusRouter.put("/menus", bridge((req) => putMenuHandler(req)));

// Role-scoped compatibility routes
menusRouter.get("/public/menu", bridge(() => getPublicMenuHandler()));
menusRouter.get("/admin/menu", bridge((req) => getAdminMenuHandler(req)));
menusRouter.put("/admin/menu", bridge((req) => putMenuHandler(req)));
