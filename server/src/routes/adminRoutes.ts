import { Router } from "express";
import multer from "multer";
import { asyncHandler } from "../utils/asyncHandler";
import { requireAuth } from "../middlewares/requireAuth";
import { appConfig } from "../config/validateEnv";
import { HttpError } from "../utils/httpErrors";
import {
  deleteGallery,
  getActivity,
  getAiArchive,
  getBootstrap,
  getDashboardTicket,
  getGallery,
  getHeroSlides,
  getMenu,
  getNews,
  getPromo,
  getSettings,
  getStorySteps,
  patchGallery,
  postNews,
  postActivity,
  postAiArchive,
  postGallery,
  postUpload,
  putHeroSlides,
  putMenu,
  patchNews,
  deleteNews,
  putPromo,
  putSettings,
  putStorySteps,
} from "../controllers/adminController";

export const adminRoutes = Router();
adminRoutes.use(requireAuth);

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: appConfig.media.maxFileSizeBytes, files: 1 },
  fileFilter: (_req, file, cb) => {
    if (!appConfig.media.allowedMimeTypes.has(file.mimetype)) {
      cb(new HttpError(400, "File harus berupa gambar.", "INVALID_FILE"));
      return;
    }
    cb(null, true);
  },
});

adminRoutes.get("/bootstrap", asyncHandler(getBootstrap));
adminRoutes.get("/menu", asyncHandler(getMenu));
adminRoutes.put("/menu", asyncHandler(putMenu));
adminRoutes.get("/news", asyncHandler(getNews));
adminRoutes.post("/news", asyncHandler(postNews));
adminRoutes.patch("/news/:id", asyncHandler(patchNews));
adminRoutes.delete("/news/:id", asyncHandler(deleteNews));
adminRoutes.get("/settings", asyncHandler(getSettings));
adminRoutes.put("/settings", asyncHandler(putSettings));
adminRoutes.get("/gallery", asyncHandler(getGallery));
adminRoutes.post("/gallery", asyncHandler(postGallery));
adminRoutes.patch("/gallery/:id", asyncHandler(patchGallery));
adminRoutes.delete("/gallery/:id", asyncHandler(deleteGallery));
adminRoutes.get("/promo", asyncHandler(getPromo));
adminRoutes.put("/promo", asyncHandler(putPromo));
adminRoutes.get("/hero-slides", asyncHandler(getHeroSlides));
adminRoutes.put("/hero-slides", asyncHandler(putHeroSlides));
adminRoutes.get("/story-steps", asyncHandler(getStorySteps));
adminRoutes.put("/story-steps", asyncHandler(putStorySteps));
adminRoutes.get("/activity", asyncHandler(getActivity));
adminRoutes.post("/activity", asyncHandler(postActivity));
adminRoutes.get("/ai", asyncHandler(getAiArchive));
adminRoutes.post("/ai", asyncHandler(postAiArchive));
adminRoutes.post("/uploads", upload.single("file"), asyncHandler(postUpload));
adminRoutes.get("/dashboard-ticket", asyncHandler(getDashboardTicket));
