import { uploadMediaFile } from "@/lib/api/client";

export async function imageFileToPublicUrl(
  file: File,
  folder: "menu" | "galeri" | "hero" | "logo" | "cerita" | "settings" | "promo" | "slides" | "news" = "menu",
): Promise<string> {
  const data = await uploadMediaFile(file, folder);
  return data.url;
}
