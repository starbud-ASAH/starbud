import { Router } from "express";
import { bridge } from "../lib/express-bridge.js";
import {
  loginHandler,
  logoutHandler,
  meHandler,
  refreshHandler,
} from "../lib/server/handlers/auth.js";

export const authRouter = Router();

authRouter.post("/auth/login", bridge((req) => loginHandler(req)));
authRouter.post("/auth/refresh", bridge((req) => refreshHandler(req)));
authRouter.post("/auth/logout", bridge(() => logoutHandler()));
authRouter.get("/auth/me", bridge((req) => meHandler(req)));
