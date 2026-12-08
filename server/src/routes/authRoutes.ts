import { Router } from "express";
import { asyncHandler } from "../utils/asyncHandler";
import { requireAuth } from "../middlewares/requireAuth";
import { loginHandler, logoutHandler, meHandler } from "../controllers/authController";

export const authRoutes = Router();

authRoutes.post("/login", asyncHandler(loginHandler));
authRoutes.get("/me", requireAuth, meHandler);
authRoutes.post("/logout", logoutHandler);
