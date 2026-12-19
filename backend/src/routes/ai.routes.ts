import { Router } from "express";
import { bridge } from "../middlewares/express-bridge.js";
import {
  deleteAiArchiveHandler,
  getAiArchiveHandler,
  getChatInferenceHistoryHandler,
  postAiArchiveHandler,
  postAiContentIdeaHandler,
} from "../controllers/admin.controller.js";
import { postChatHandler } from "../controllers/public.controller.js";

export const aiRouter = Router();

aiRouter.post("/chat", bridge((req) => postChatHandler(req)));
aiRouter.post("/public/chat", bridge((req) => postChatHandler(req)));

aiRouter.get("/ai", bridge((req) => getAiArchiveHandler(req)));
aiRouter.get("/ai/history", bridge((req) => getChatInferenceHistoryHandler(req)));
aiRouter.post("/ai", bridge((req) => postAiArchiveHandler(req)));
aiRouter.post("/ai/generate", bridge((req) => postAiContentIdeaHandler(req)));
aiRouter.delete(
  "/ai/:id",
  bridge((req, raw) => deleteAiArchiveHandler(req, String(raw.params.id ?? ""))),
);

aiRouter.get("/admin/ai", bridge((req) => getAiArchiveHandler(req)));
aiRouter.get("/admin/ai/history", bridge((req) => getChatInferenceHistoryHandler(req)));
aiRouter.post("/admin/ai", bridge((req) => postAiArchiveHandler(req)));
aiRouter.post("/admin/ai/generate", bridge((req) => postAiContentIdeaHandler(req)));
aiRouter.delete(
  "/admin/ai/:id",
  bridge((req, raw) => deleteAiArchiveHandler(req, String(raw.params.id ?? ""))),
);
