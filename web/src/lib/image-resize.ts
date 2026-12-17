/**
 * 在瀏覽器裡把要上傳的圖片縮小、轉成 WebP 再上傳，避免手機直出的原始大圖
 * （常見到好幾 MB）直接變成訪客要下載的封面圖，拖慢網站載入速度。
 *
 * 只處理「寬度超過上限」的圖片；已經夠小的圖片、GIF、SVG，或瀏覽器剛好
 * 不支援解碼／轉檔的情況，一律安全退回原始檔案本身，不會擋住上傳流程。
 */
export async function resizeImageForUpload(
  file: File,
  { maxWidth = 1080, quality = 0.85 }: { maxWidth?: number; quality?: number } = {}
): Promise<File> {
  if (!file.type.startsWith("image/") || file.type === "image/svg+xml" || file.type === "image/gif") {
    return file;
  }

  const bitmap = await createImageBitmap(file).catch(() => null);
  if (!bitmap) return file;

  if (bitmap.width <= maxWidth) return file;

  const scale = maxWidth / bitmap.width;
  const width = maxWidth;
  const height = Math.round(bitmap.height * scale);

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) return file;
  ctx.drawImage(bitmap, 0, 0, width, height);

  const blob: Blob | null = await new Promise((resolve) => canvas.toBlob(resolve, "image/webp", quality));
  if (!blob) return file;

  const newName = file.name.replace(/\.[^.]+$/, "") + ".webp";
  return new File([blob], newName, { type: "image/webp" });
}
