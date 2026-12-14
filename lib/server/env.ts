import "server-only";
import { z } from "zod";

function cleanEnv(value: string | undefined): string | undefined {
  if (value === undefined) return undefined;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : undefined;
}

const envSchema = z
  .object({
    NODE_ENV: z
      .enum(["development", "test", "production"])
      .default("development"),
    NEXT_PUBLIC_SUPABASE_URL: z.string().url().optional(),
    SUPABASE_URL: z.string().url().optional(),
    SUPABASE_SERVICE_ROLE_KEY: z.string().min(1),
    DASHBOARD_TICKET_SECRET: z.string().min(32).optional(),
    CHATBOT_SERVICE_URL: z.string().url().optional(),
    CHATBOT_SERVICE_TOKEN: z.string().min(1).optional(),
    CHATBOT_TIMEOUT_MS: z.coerce
      .number()
      .int()
      .min(500)
      .max(30_000)
      .default(12_000),
    AI_CONTENT_SERVICE_URL: z.string().url().optional(),
    AI_CONTENT_SERVICE_TOKEN: z.string().min(1).optional(),
    AI_CONTENT_TIMEOUT_MS: z.coerce
      .number()
      .int()
      .min(1_000)
      .max(120_000)
      .default(60_000),
  })
  .superRefine((value, ctx) => {
    if (!value.SUPABASE_URL && !value.NEXT_PUBLIC_SUPABASE_URL) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message:
          "SUPABASE_URL atau NEXT_PUBLIC_SUPABASE_URL wajib diisi di .env.local.",
        path: ["SUPABASE_URL"],
      });
    }
  });

const parsed = envSchema.safeParse({
  NODE_ENV: cleanEnv(process.env.NODE_ENV),
  NEXT_PUBLIC_SUPABASE_URL: cleanEnv(process.env.NEXT_PUBLIC_SUPABASE_URL),
  SUPABASE_URL: cleanEnv(process.env.SUPABASE_URL),
  SUPABASE_SERVICE_ROLE_KEY: cleanEnv(process.env.SUPABASE_SERVICE_ROLE_KEY),
  DASHBOARD_TICKET_SECRET: cleanEnv(process.env.DASHBOARD_TICKET_SECRET),
  CHATBOT_SERVICE_URL: cleanEnv(process.env.CHATBOT_SERVICE_URL),
  CHATBOT_SERVICE_TOKEN: cleanEnv(process.env.CHATBOT_SERVICE_TOKEN),
  CHATBOT_TIMEOUT_MS: cleanEnv(process.env.CHATBOT_TIMEOUT_MS),
  AI_CONTENT_SERVICE_URL: cleanEnv(process.env.AI_CONTENT_SERVICE_URL),
  AI_CONTENT_SERVICE_TOKEN: cleanEnv(process.env.AI_CONTENT_SERVICE_TOKEN),
  AI_CONTENT_TIMEOUT_MS: cleanEnv(process.env.AI_CONTENT_TIMEOUT_MS),
});

if (!parsed.success) {
  const details = parsed.error.issues
    .map((issue) => `${issue.path.join(".")}: ${issue.message}`)
    .join("; ");
  throw new Error(`[config] Variabel lingkungan tidak valid: ${details}`);
}

const env = parsed.data;

export const serverEnv = {
  nodeEnv: env.NODE_ENV,
  isProduction: env.NODE_ENV === "production",
  supabaseUrl: (env.SUPABASE_URL ?? env.NEXT_PUBLIC_SUPABASE_URL)!,
  supabaseServiceRoleKey: env.SUPABASE_SERVICE_ROLE_KEY,
  dashboardTicketSecret: env.DASHBOARD_TICKET_SECRET,
  chatbot: {
    serviceUrl:
      env.CHATBOT_SERVICE_URL?.replace(/\/$/, "") ??
      (env.NODE_ENV === "production" ? undefined : "http://127.0.0.1:8000"),
    serviceToken: env.CHATBOT_SERVICE_TOKEN,
    timeoutMs: env.CHATBOT_TIMEOUT_MS,
  },
  aiContent: {
    serviceUrl:
      env.AI_CONTENT_SERVICE_URL?.replace(/\/$/, "") ??
      env.CHATBOT_SERVICE_URL?.replace(/\/$/, "") ??
      (env.NODE_ENV === "production" ? undefined : "http://127.0.0.1:8000"),
    serviceToken: env.AI_CONTENT_SERVICE_TOKEN ?? env.CHATBOT_SERVICE_TOKEN,
    timeoutMs: env.AI_CONTENT_TIMEOUT_MS,
  },
} as const;
