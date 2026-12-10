import { z } from "zod";

function cleanEnv(value: string | undefined): string | undefined {
  if (value === undefined) return undefined;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : undefined;
}

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  API_PORT: z.coerce.number().int().positive().default(4000),
  SUPABASE_URL: z.string().url().optional(),
  NEXT_PUBLIC_SUPABASE_URL: z.string().url().optional(),
  SUPABASE_SERVICE_ROLE_KEY: z.string().min(1).optional(),
  API_JWT_SECRET: z.string().min(32).default("dev-only-jwt-secret-change-me-please-32chars"),
  JWT_ISSUER: z.string().default("starbud-api"),
  JWT_AUDIENCE: z.string().default("starbud-admin"),
  CORS_ORIGINS: z.string().default("http://localhost:3000"),
  DASHBOARD_TICKET_SECRET: z.string().min(32).optional(),
  CHATBOT_SERVICE_URL: z.string().url().optional(),
  CHATBOT_SERVICE_TOKEN: z.string().min(1).optional(),
  CHATBOT_TIMEOUT_MS: z.coerce.number().int().min(500).max(30000).default(12000),
}).superRefine((value, ctx) => {
  if (!value.SUPABASE_URL && !value.NEXT_PUBLIC_SUPABASE_URL) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: "SUPABASE_URL atau NEXT_PUBLIC_SUPABASE_URL wajib diisi di .env.local.",
      path: ["SUPABASE_URL"],
    });
  }
  if (!value.SUPABASE_SERVICE_ROLE_KEY) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: "SUPABASE_SERVICE_ROLE_KEY wajib diisi di .env.local (Project Settings → API).",
      path: ["SUPABASE_SERVICE_ROLE_KEY"],
    });
  }
});

const parsed = envSchema.safeParse({
  NODE_ENV: cleanEnv(process.env.NODE_ENV),
  API_PORT: cleanEnv(process.env.API_PORT),
  SUPABASE_URL: cleanEnv(process.env.SUPABASE_URL),
  NEXT_PUBLIC_SUPABASE_URL: cleanEnv(process.env.NEXT_PUBLIC_SUPABASE_URL),
  SUPABASE_SERVICE_ROLE_KEY: cleanEnv(process.env.SUPABASE_SERVICE_ROLE_KEY),
  API_JWT_SECRET: cleanEnv(process.env.API_JWT_SECRET),
  JWT_ISSUER: cleanEnv(process.env.JWT_ISSUER),
  JWT_AUDIENCE: cleanEnv(process.env.JWT_AUDIENCE),
  CORS_ORIGINS: cleanEnv(process.env.CORS_ORIGINS),
  DASHBOARD_TICKET_SECRET: cleanEnv(process.env.DASHBOARD_TICKET_SECRET),
  CHATBOT_SERVICE_URL: cleanEnv(process.env.CHATBOT_SERVICE_URL),
  CHATBOT_SERVICE_TOKEN: cleanEnv(process.env.CHATBOT_SERVICE_TOKEN),
  CHATBOT_TIMEOUT_MS: cleanEnv(process.env.CHATBOT_TIMEOUT_MS),
});

if (!parsed.success) {
  const details = parsed.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join("; ");
  throw new Error(`[config] Variabel lingkungan tidak valid: ${details}`);
}

const env = parsed.data;

export const appConfig = {
  nodeEnv: env.NODE_ENV,
  isProduction: env.NODE_ENV === "production",
  port: env.API_PORT,
  supabaseUrl: (env.SUPABASE_URL ?? env.NEXT_PUBLIC_SUPABASE_URL)!,
  supabaseServiceRoleKey: env.SUPABASE_SERVICE_ROLE_KEY as string,
  jwt: {
    secret: env.API_JWT_SECRET,
    issuer: env.JWT_ISSUER,
    audience: env.JWT_AUDIENCE,
    expiresIn: "8h" as const,
  },
  corsOrigins: env.CORS_ORIGINS.split(",").map((o) => o.trim()).filter(Boolean),
  cookies: { name: "starbud_admin" },
  dashboardTicketSecret: env.DASHBOARD_TICKET_SECRET,
  chatbot: {
    serviceUrl:
      env.CHATBOT_SERVICE_URL?.replace(/\/$/, "") ??
      (env.NODE_ENV === "production" ? undefined : "http://127.0.0.1:8000"),
    serviceToken: env.CHATBOT_SERVICE_TOKEN,
    timeoutMs: env.CHATBOT_TIMEOUT_MS,
  },
  media: {
    bucket: "starbud-media",
    maxFileSizeBytes: 10 * 1024 * 1024,
    allowedMimeTypes: new Set(["image/jpeg", "image/png", "image/webp", "image/gif", "image/avif"]),
    allowedFolders: new Set(["menu", "galeri", "hero", "logo", "cerita", "settings", "promo", "slides", "news"]),
    mimeToExtension: { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "image/gif": "gif", "image/avif": "avif" } as Record<string, string>,
  },
} as const;
