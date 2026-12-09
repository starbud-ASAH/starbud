import { blobToDataUrl, compressImageFile } from "./imageUpload";
import { getSupabaseBrowserClient } from "./supabase/client";

const MEDIA_BUCKET = "starbud-media";

type UploadFolder =
  | "menu"
  | "galeri"
  | "hero"
  | "logo"
  | "cerita"
  | "settings"
  | "promo"
  | "slides";

function createFileName(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export async function imageFileToPublicUrl(
  file: File,
  folder: UploadFolder,
): Promise<string> {
  const blob = await compressImageFile(file);
  const supabase = getSupabaseBrowserClient();

  if (!supabase) {
    return blobToDataUrl(blob);
  }

  const path = `${folder}/${createFileName()}.webp`;
  const { error } = await supabase.storage
    .from(MEDIA_BUCKET)
    .upload(path, blob, {
      cacheControl: "31536000",
      contentType: "image/webp",
      upsert: false,
    });

  if (error) {
    throw new Error(`Gagal mengunggah gambar: ${error.message}`);
  }

  const { data } = supabase.storage.from(MEDIA_BUCKET).getPublicUrl(path);
  return data.publicUrl;
}
