import { serverEnv } from "../config/env.js";
import { HttpError } from "../middlewares/http.js";

interface ContentIdeaPayload {
  success?: boolean;
  message?: unknown;
  error_code?: unknown;
  data?: {
    caption?: unknown;
  };
  meta?: {
    model?: unknown;
  };
}

function readMessage(payload: unknown): string | null {
  if (!payload || typeof payload !== "object") return null;
  const body = payload as ContentIdeaPayload;
  if (typeof body.message === "string" && body.message.trim()) {
    return body.message.trim();
  }
  return null;
}

function extensionFor(mimeType: string): string {
  if (mimeType === "image/png") return "png";
  if (mimeType === "image/webp") return "webp";
  if (mimeType === "image/gif") return "gif";
  return "jpg";
}

export async function requestContentIdea(
  image: ArrayBuffer,
  mimeType: string,
  brief: string,
): Promise<{ caption: string; model: string | null }> {
  const serviceUrl = serverEnv.aiContent.serviceUrl;
  if (!serviceUrl) {
    throw new HttpError(
      503,
      "Layanan AI Ide Konten belum dikonfigurasi di server.",
      "AI_NOT_CONFIGURED",
    );
  }

  const form = new FormData();
  form.append(
    "image",
    new Blob([image], { type: mimeType }),
    `upload.${extensionFor(mimeType)}`,
  );
  if (brief.trim()) form.append("brief", brief.trim().slice(0, 1000));

  const controller = new AbortController();
  const timeout = setTimeout(
    () => controller.abort(),
    serverEnv.aiContent.timeoutMs,
  );

  let response: Response;
  try {
    response = await fetch(`${serviceUrl}/api/v1/content-ideas/generate`, {
      method: "POST",
      headers: serverEnv.aiContent.serviceToken
        ? { "x-chatbot-token": serverEnv.aiContent.serviceToken }
        : undefined,
      body: form,
      signal: controller.signal,
    });
  } catch (error) {
    const aborted =
      error instanceof Error &&
      (error.name === "AbortError" || error.name === "TimeoutError");
    throw new HttpError(
      aborted ? 504 : 502,
      aborted
        ? "Layanan AI membutuhkan waktu terlalu lama. Coba lagi."
        : "Layanan AI Ide Konten tidak dapat dihubungi. Pastikan layanan AI berjalan.",
      aborted ? "AI_TIMEOUT" : "AI_CONNECTION_ERROR",
    );
  } finally {
    clearTimeout(timeout);
  }

  let payload: unknown = null;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }

  if (!response.ok) {
    const message =
      readMessage(payload) ??
      (response.status === 429
        ? "Kuota AI sedang penuh. Coba beberapa saat lagi."
        : "Layanan AI gagal membuat ide konten. Coba lagi.");
    const status =
      response.status === 400 ||
      response.status === 413 ||
      response.status === 422 ||
      response.status === 429
        ? response.status
        : 502;
    throw new HttpError(status, message, "AI_GENERATION_FAILED");
  }

  const body = payload as ContentIdeaPayload | null;
  const caption =
    typeof body?.data?.caption === "string" ? body.data.caption.trim() : "";
  if (!caption) {
    throw new HttpError(
      502,
      "Layanan AI tidak menghasilkan caption. Coba lagi.",
      "AI_EMPTY_OUTPUT",
    );
  }

  return {
    caption,
    model: typeof body?.meta?.model === "string" ? body.meta.model : null,
  };
}
