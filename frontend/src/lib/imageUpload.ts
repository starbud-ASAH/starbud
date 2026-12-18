const MAX_IMAGE_FILE_SIZE = 10 * 1024 * 1024;
const MAX_STORED_IMAGE_SIZE = 2 * 1024 * 1024;
const MAX_IMAGE_DIMENSION = 1600;

export async function compressImageFile(file: File): Promise<Blob> {
  if (!file.type.startsWith("image/")) {
    throw new Error("Pilih file gambar yang valid.");
  }
  if (file.size > MAX_IMAGE_FILE_SIZE) {
    throw new Error("Ukuran gambar maksimal 10 MB.");
  }

  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch {
    throw new Error("Format gambar tidak dapat dibaca oleh browser.");
  }

  const scale = Math.min(
    1,
    MAX_IMAGE_DIMENSION / Math.max(bitmap.width, bitmap.height),
  );
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));

  try {
    const context = canvas.getContext("2d");
    if (!context) {
      throw new Error("Browser tidak dapat memproses gambar.");
    }
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  } finally {
    bitmap.close();
  }

  const blob = await new Promise<Blob | null>((resolve) => {
    canvas.toBlob(resolve, "image/webp", 0.82);
  });
  if (!blob) {
    throw new Error("Gambar gagal dikompresi.");
  }
  if (blob.size > MAX_STORED_IMAGE_SIZE) {
    throw new Error("Ukuran gambar setelah kompresi masih terlalu besar.");
  }

  return blob;
}

export function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        resolve(reader.result);
      } else {
        reject(new Error("Gambar gagal dibaca."));
      }
    };
    reader.onerror = () =>
      reject(reader.error ?? new Error("Gambar gagal dibaca."));
    reader.onabort = () => reject(new Error("Pembacaan gambar dibatalkan."));
    reader.readAsDataURL(blob);
  });
}
