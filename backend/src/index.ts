import cors from "cors";
import express, { Router } from "express";
import { corsOptions } from "./config/cors.js";
import { aiRouter } from "./routes/ai.routes.js";
import { authRouter } from "./routes/auth.routes.js";
import { contentRouter } from "./routes/content.routes.js";
import { galleriesRouter } from "./routes/galleries.routes.js";
import { menusRouter } from "./routes/menus.routes.js";
import { newsRouter } from "./routes/news.routes.js";

const PORT = Number(process.env.PORT || process.env.BACKEND_PORT || 4000);

const app = express();
app.disable("x-powered-by");
app.set("trust proxy", 1);

app.use(cors(corsOptions));

// Preserve raw body so both JSON and multipart FormData requests bridge cleanly
app.use(
  express.raw({
    type: "*/*",
    limit: "10mb",
  }),
);

const v1Router = Router();
v1Router.get("/health", (_req, res) => {
  res.json({
    status: "ok",
    service: "starbud-backend",
    architecture: "decoupled-express",
  });
});

v1Router.use(authRouter);
v1Router.use(menusRouter);
v1Router.use(newsRouter);
v1Router.use(galleriesRouter);
v1Router.use(contentRouter);
v1Router.use(aiRouter);

app.get("/health", (_req, res) => {
  res.json({
    status: "ok",
    service: "starbud-backend",
    architecture: "decoupled-express",
  });
});

app.use("/api/v1", v1Router);
app.use("/api", v1Router);

app.use((_req, res) => {
  res.status(404).json({
    error: {
      code: "NOT_FOUND",
      message: "Endpoint API tidak ditemukan.",
    },
  });
});

if (!process.env.VERCEL) {
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[backend] Starbud Express API listening on http://0.0.0.0:${PORT}`);
  });
}

export default app;
