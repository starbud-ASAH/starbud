import { randomUUID } from "node:crypto";
import { AppResponse as NextResponse, type AppRequest as NextRequest } from "../lib/web-http.js";

export const MAX_JSON_BYTES = 512 * 1024;

const UNSAFE_METHODS = new Set(["POST", "PUT", "PATCH", "DELETE"]);

export class HttpError extends Error {
  readonly status: number;
  readonly code: string;

  constructor(status: number, message: string, code = "REQUEST_ERROR") {
    super(message);
    this.name = "HttpError";
    this.status = status;
    this.code = code;
  }
}

export type RouteParams = Record<string, string | string[]>;

export interface RouteContext<P extends RouteParams = RouteParams> {
  params: Promise<P>;
}

export function jsonError(error: unknown): NextResponse {
  if (error instanceof HttpError) {
    return NextResponse.json(
      { error: { code: error.code, message: error.message } },
      { status: error.status },
    );
  }

  const detail =
    error instanceof Error ? error.message : "Kesalahan tidak dikenal.";
  const requestId = randomUUID();
  console.error(`[api] unhandled error (${requestId}):`, detail);

  return NextResponse.json(
    {
      error: {
        code: "INTERNAL_ERROR",
        message:
          "Terjadi kesalahan pada layanan backend. Coba lagi beberapa saat lagi.",
        requestId,
      },
    },
    { status: 500 },
  );
}

function getTrustedOrigins(): Set<string> {
  const raw =
    process.env.CORS_ORIGIN ??
    process.env.FRONTEND_ORIGIN ??
    "http://localhost:3000,http://127.0.0.1:3000";
  return new Set(
    raw
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean),
  );
}

export function assertTrustedRequest(request: NextRequest): void {
  if (!UNSAFE_METHODS.has(request.method)) return;

  const origin = request.headers.get("origin");
  const trustedOrigins = getTrustedOrigins();
  if (origin && trustedOrigins.has(origin)) return;

  const fetchSite = request.headers.get("sec-fetch-site");
  if (fetchSite === "cross-site") {
    throw new HttpError(
      403,
      "Permintaan lintas situs tidak diizinkan.",
      "CROSS_SITE_REQUEST",
    );
  }

  if (!origin) return;

  const host = request.headers.get("host");
  let originHost: string | null = null;
  try {
    originHost = new URL(origin).host;
  } catch {
    originHost = null;
  }

  if (!host || originHost !== host) {
    throw new HttpError(
      403,
      "Permintaan lintas situs tidak diizinkan.",
      "CROSS_SITE_REQUEST",
    );
  }
}

export async function readJson(request: NextRequest): Promise<unknown> {
  const contentType = request.headers.get("content-type") ?? "";
  if (!contentType.toLowerCase().includes("application/json")) {
    throw new HttpError(
      415,
      "Body harus dikirim dalam format JSON.",
      "UNSUPPORTED_MEDIA_TYPE",
    );
  }

  let raw: string;
  try {
    raw = await request.text();
  } catch {
    throw new HttpError(
      400,
      "Body permintaan tidak dapat dibaca.",
      "INVALID_JSON",
    );
  }

  const byteLength = new TextEncoder().encode(raw).length;
  if (byteLength > MAX_JSON_BYTES) {
    throw new HttpError(
      413,
      "Ukuran data terlalu besar. Maksimal 512 KB.",
      "PAYLOAD_TOO_LARGE",
    );
  }

  if (!raw.trim()) {
    throw new HttpError(
      400,
      "Body permintaan tidak boleh kosong.",
      "INVALID_JSON",
    );
  }

  try {
    return JSON.parse(raw);
  } catch {
    throw new HttpError(
      400,
      "Body harus berupa JSON yang valid.",
      "INVALID_JSON",
    );
  }
}

export function handle<P extends RouteParams = RouteParams>(
  handler: (request: NextRequest, context: RouteContext<P>) => Promise<Response>,
) {
  return async (
    request: NextRequest,
    context: RouteContext<P>,
  ): Promise<Response> => {
        try {
      assertTrustedRequest(request);
      return await handler(request, context);
    } catch (error) {
      return jsonError(error);
    }
  };
}
