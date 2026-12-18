import { Router } from "express";
import { bridge } from "../middlewares/express-bridge.js";
import {
  loginHandler,
  logoutHandler,
  meHandler,
  refreshHandler,
} from "../controllers/auth.controller.js";

export const authRouter = Router();

authRouter.post("/auth/login", bridge((req) => loginHandler(req)));
authRouter.post("/auth/refresh", bridge((req) => refreshHandler(req)));
authRouter.post("/auth/logout", bridge(() => logoutHandler()));
authRouter.get("/auth/me", bridge((req) => meHandler(req)));
