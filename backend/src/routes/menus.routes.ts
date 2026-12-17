import { Router } from "express";
import { bridge } from "../lib/express-bridge";
import {
  getMenuHandler as getAdminMenuHandler,
  putMenuHandler,
} from "../lib/server/handlers/admin";
import { getMenuHandler as getPublicMenuHandler } from "../lib/server/handlers/public";

export const menusRouter = Router();

// RESTful resource routes
menusRouter.get("/menus", bridge(() => getPublicMenuHandler()));
menusRouter.put("/menus", bridge((req) => putMenuHandler(req)));

// Role-scoped compatibility routes
menusRouter.get("/public/menu", bridge(() => getPublicMenuHandler()));
menusRouter.get("/admin/menu", bridge((req) => getAdminMenuHandler(req)));
menusRouter.put("/admin/menu", bridge((req) => putMenuHandler(req)));
