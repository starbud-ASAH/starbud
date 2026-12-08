import type { ErrorRequestHandler, Request, Response } from "express";
import { HttpError } from "../utils/httpErrors";

export const notFoundHandler = (request: Request, response: Response) => {
  response.status(404).json({ error: { code: "NOT_FOUND", message: `Route ${request.method} ${request.originalUrl} tidak ditemukan.` } });
};

export const errorHandler: ErrorRequestHandler = (error, _request, response, next) => {
  void next;
  if (error instanceof HttpError) {
    response.status(error.status).json({ error: { code: error.code, message: error.message } });
    return;
  }
  if (typeof error === "object" && error !== null && "code" in error && error.code === "LIMIT_FILE_SIZE") {
    response.status(413).json({ error: { code: "FILE_TOO_LARGE", message: "Ukuran file maksimal 10 MB." } });
    return;
  }
  const message = error instanceof Error ? error.message : "Terjadi kesalahan yang tidak dikenal.";
  console.error("[api] unhandled error:", message);
  response.status(500).json({ error: { code: "INTERNAL_ERROR", message: "Terjadi kesalahan pada layanan backend." } });
};
