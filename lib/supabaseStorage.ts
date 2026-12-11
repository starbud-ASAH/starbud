import { uploadMediaFile } from "@/lib/api/client";

const MAX_IMAGE_DIMENSION = 1920;
const WEBP_QUALITY = 0.9;

async function optimizeImageUpload(file: File): Promise<File> {
  if (file.type !== "image/jpeg" && file.type !== "image/png") return file;
  if (typeof createImageBitmap !== "function") return file;

  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch (error) {
    console.warn("[image] kompresi gambar dilewati:", error);
    return file;
  }

  try {
    const longestSide = Math.max(bitmap.width, bitmap.height);
    if (file.size <= 150 * 1024 && longestSide <= MAX_IMAGE_DIMENSION) {
      return file;
    }

    const scale = Math.min(1, MAX_IMAGE_DIMENSION / longestSide);
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    const context = canvas.getContext("2d");
    if (!context) return file;
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);

    let optimized: Blob | null;
    try {
      optimized = await new Promise((resolve) =>
        canvas.toBlob(resolve, "image/webp", WEBP_QUALITY),
      );
    } catch (error) {
      console.warn("[image] kompresi gambar dilewati:", error);
      return file;
    }

    if (
      !optimized ||
      optimized.type !== "image/webp" ||
      optimized.size >= file.size
    ) {
      return file;
    }

    return new File(
      [optimized],
      file.name.replace(/\.(?:jpe?g|png)$/i, ".webp"),
      { type: "image/webp", lastModified: file.lastModified },
    );
  } finally {
    bitmap.close();
  }
}

export async function imageFileToPublicUrl(
  file: File,
  folder: "menu" | "galeri" | "hero" | "logo" | "cerita" | "settings" | "promo" | "slides" | "news" = "menu",
): Promise<string> {
  const data = await uploadMediaFile(await optimizeImageUpload(file), folder);
  return data.url;
}
