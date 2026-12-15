import { Router } from "express";
import { bridge } from "@/lib/express-bridge";
import {
  loginHandler,
  logoutHandler,
  meHandler,
} from "@/lib/server/handlers/auth";

export const authRouter = Router();

authRouter.post("/auth/login", bridge((req) => loginHandler(req)));
authRouter.post("/auth/logout", bridge(() => logoutHandler()));
authRouter.get("/auth/me", bridge((req) => meHandler(req)));
