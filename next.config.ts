import type { NextConfig } from "next";

const supabaseUrl =
  process.env.NEXT_PUBLIC_SUPABASE_URL ?? process.env.SUPABASE_URL;
const supabaseImageRemotePattern = supabaseUrl
  ? new URL(
      `${supabaseUrl.replace(/\/+$/, "")}/storage/v1/object/public/**`,
    )
  : undefined;
const publicNewsCacheControl =
  "public, max-age=0, s-maxage=30, stale-while-revalidate=60";

const nextConfig: NextConfig = {
  /* config options here */
  images: {
    remotePatterns: supabaseImageRemotePattern
      ? [supabaseImageRemotePattern]
      : [],
    formats: ["image/webp"],
  },
  experimental: {
    agentFeedback: true,
    instantInsights: {
      validationLevel: "manual-warning",
    },
  },
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async headers() {
    return [
      {
        source: "/api/public/news",
        headers: [{ key: "Cache-Control", value: publicNewsCacheControl }],
      },
      {
        source: "/api/public/news/:slug",
        headers: [{ key: "Cache-Control", value: publicNewsCacheControl }],
      },
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "DENY" },
          {
            key: "Content-Security-Policy",
            value:
              "object-src 'none'; base-uri 'self'; frame-ancestors 'none'; form-action 'self'",
          },
          {
            key: "Strict-Transport-Security",
            value: "max-age=31536000; includeSubDomains",
          },
          {
            key: "Permissions-Policy",
            value:
              "camera=(), microphone=(), geolocation=(), payment=(), usb=()",
          },
          { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
          { key: "X-Permitted-Cross-Domain-Policies", value: "none" },
        ],
      },
    ];
  },
};

export default nextConfig;
