export interface CookieOptions {
  httpOnly?: boolean;
  secure?: boolean;
  sameSite?: "lax" | "strict" | "none";
  path?: string;
  maxAge?: number;
}

function serializeCookie(
  name: string,
  value: string,
  options: CookieOptions = {},
): string {
  const parts = [`${encodeURIComponent(name)}=${encodeURIComponent(value)}`];
  if (options.maxAge !== undefined) parts.push(`Max-Age=${options.maxAge}`);
  if (options.path) parts.push(`Path=${options.path}`);
  if (options.httpOnly) parts.push("HttpOnly");
  if (options.secure) parts.push("Secure");
  if (options.sameSite) {
    const label =
      options.sameSite.charAt(0).toUpperCase() + options.sameSite.slice(1);
    parts.push(`SameSite=${label}`);
  }
  return parts.join("; ");
}

function parseCookies(cookieHeader: string | null): Map<string, string> {
  const map = new Map<string, string>();
  if (!cookieHeader) return map;
  for (const part of cookieHeader.split(";")) {
    const idx = part.indexOf("=");
    if (idx <= 0) continue;
    const key = decodeURIComponent(part.slice(0, idx).trim());
    const val = decodeURIComponent(part.slice(idx + 1).trim());
    map.set(key, val);
  }
  return map;
}

export class AppRequest extends Request {
  readonly nextUrl: URL;
  readonly cookies: { get: (name: string) => { value: string } | undefined };

  constructor(input: string | URL, init?: RequestInit) {
    super(input, init);
    this.nextUrl = new URL(this.url);
    const parsed = parseCookies(this.headers.get("cookie"));
    this.cookies = {
      get: (name: string) => {
        const value = parsed.get(name);
        return value !== undefined ? { value } : undefined;
      },
    };
  }
}

export class AppResponse extends Response {
  readonly cookies: {
    set: (name: string, value: string, options?: CookieOptions) => void;
  };

  constructor(body?: BodyInit | null, init?: ResponseInit) {
    super(body, init);
    this.cookies = {
      set: (name: string, value: string, options?: CookieOptions) => {
        this.headers.append("Set-Cookie", serializeCookie(name, value, options));
      },
    };
  }

  static json(data: unknown, init?: ResponseInit): AppResponse {
    const headers = new Headers(init?.headers);
    if (!headers.has("content-type")) {
      headers.set("content-type", "application/json; charset=utf-8");
    }
    return new AppResponse(JSON.stringify(data), {
      ...init,
      headers,
    });
  }
}

export function revalidateTag(_tag: string, _profile?: string): void {
  // No-op in standalone Express backend
}
