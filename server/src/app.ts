import cookieParser from "cookie-parser";
import cors from "cors";
import express from "express";
import { appConfig } from "./config/validateEnv";
import { errorHandler, notFoundHandler } from "./middlewares/errorHandler";
import { adminRoutes } from "./routes/adminRoutes";
import { authRoutes } from "./routes/authRoutes";
import { publicRoutes } from "./routes/publicRoutes";
import { HttpError } from "./utils/httpErrors";

export function createApp() {
  const app = express();

  app.disable("x-powered-by");
  app.set("trust proxy", 1);

  app.use((_request, response, next) => {
    response.setHeader("X-Content-Type-Options", "nosniff");
    response.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
    response.setHeader("X-Frame-Options", "DENY");
    if (appConfig.isProduction) {
      response.setHeader("Strict-Transport-Security", "max-age=31536000; includeSubDomains");
    }
    next();
  });

  app.use(
    cors({
      credentials: true,
      origin(origin, callback) {
        if (!origin || appConfig.corsOrigins.includes(origin)) {
          callback(null, true);
          return;
        }
        callback(new HttpError(403, `Origin ${origin} tidak diizinkan.`, "CORS_BLOCKED"));
      },
    }),
  );

  app.use(express.json({ limit: "1mb" }));
  app.use(cookieParser());

  app.get("/health", (_request, response) => {
    response.json({ ok: true, service: "starbud-api", environment: appConfig.nodeEnv });
  });

  app.use("/api/auth", authRoutes);
  app.use("/api/public", publicRoutes);
  app.use("/api/admin", adminRoutes);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
