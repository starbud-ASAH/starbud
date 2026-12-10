import "server-only";
import { connection, NextResponse, type NextRequest } from "next/server";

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

  const message =
    error instanceof Error ? error.message : "Kesalahan tidak dikenal.";
  console.error("[api] unhandled error:", message);

  return NextResponse.json(
    {
      error: {
        code: "INTERNAL_ERROR",
        message: "Terjadi kesalahan pada layanan backend.",
      },
    },
    { status: 500 },
  );
}

export async function readJson(request: NextRequest): Promise<unknown> {
  try {
    return await request.json();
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
    await connection();
    try {
      return await handler(request, context);
    } catch (error) {
      return jsonError(error);
    }
  };
}
