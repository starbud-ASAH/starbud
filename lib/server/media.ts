import "server-only";

export const mediaConfig = {
  bucket: "starbud-media",
  maxFileSizeBytes: 10 * 1024 * 1024,
  allowedMimeTypes: new Set([
    "image/jpeg",
    "image/png",
    "image/webp",
    "image/gif",
    "image/avif",
  ]),
  allowedFolders: new Set([
    "menu",
    "galeri",
    "hero",
    "logo",
    "cerita",
    "settings",
    "promo",
    "slides",
    "news",
  ]),
  mimeToExtension: {
    "image/jpeg": "jpg",
    "image/png": "png",
    "image/webp": "webp",
    "image/gif": "gif",
    "image/avif": "avif",
  } as Record<string, string>,
} as const;
