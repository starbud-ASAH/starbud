import type { NextFunction, Request, Response } from "express";
import { HttpError } from "../utils/httpErrors";

interface Bucket {
  count: number;
  resetAt: number;
}

export function chatRateLimit(limit = 30, windowMs = 60_000) {
  const buckets = new Map<string, Bucket>();

  return (request: Request, response: Response, next: NextFunction) => {
    const now = Date.now();
    const key = request.ip || "unknown";

    if (buckets.size > 5000) {
      for (const [bucketKey, bucket] of buckets) {
        if (bucket.resetAt <= now) buckets.delete(bucketKey);
      }
    }

    const current = buckets.get(key);
    if (!current || current.resetAt <= now) {
      buckets.set(key, { count: 1, resetAt: now + windowMs });
      next();
      return;
    }

    if (current.count >= limit) {
      const retryAfter = Math.max(1, Math.ceil((current.resetAt - now) / 1000));
      response.setHeader("Retry-After", String(retryAfter));
      next(
        new HttpError(
          429,
          "Terlalu banyak pertanyaan. Coba lagi sebentar lagi.",
          "RATE_LIMITED",
        ),
      );
      return;
    }

    current.count += 1;
    next();
  };
}
