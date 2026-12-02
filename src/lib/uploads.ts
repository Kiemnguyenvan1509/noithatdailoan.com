import "server-only";
import { randomBytes } from "node:crypto";
import { mkdir, unlink } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const UPLOAD_DIR = path.resolve(/*turbopackIgnore: true*/ process.env.UPLOAD_DIR ?? "./uploads");
const MAX_BYTES = 15 * 1024 * 1024; // 15MB / ảnh (ảnh chụp điện thoại)
const ALLOWED = ["image/jpeg", "image/png", "image/webp", "image/avif", "image/heic", "image/heif", "image/gif"];

export class UploadError extends Error {}

/**
 * Lưu 1 ảnh upload: kiểm tra loại & dung lượng, xoay đúng chiều, thu về tối đa 1600px, nén WebP.
 * Trả về đường dẫn công khai /uploads/<folder>/<tên-ngẫu-nhiên>.webp
 * (tên mới mỗi lần nên cache trình duyệt "immutable" vẫn an toàn khi thay ảnh).
 */
export async function saveImage(file: File, folder: string, maxWidth = 1600) {
  if (!(file instanceof File) || file.size === 0) throw new UploadError("Chưa chọn ảnh");
  if (file.size > MAX_BYTES) throw new UploadError(`Ảnh "${file.name}" lớn hơn 15MB`);
  if (file.type && !ALLOWED.includes(file.type)) throw new UploadError(`"${file.name}" không phải ảnh hợp lệ`);

  const safeFolder = folder.replace(/[^a-z0-9/-]/gi, "").replace(/\.\./g, "");
  const dir = path.join(UPLOAD_DIR, safeFolder);
  await mkdir(dir, { recursive: true });
  const name = `${Date.now().toString(36)}-${randomBytes(4).toString("hex")}.webp`;

  try {
    await sharp(Buffer.from(await file.arrayBuffer()))
      .rotate()
      .resize({ width: maxWidth, withoutEnlargement: true })
      .webp({ quality: 80 })
      .toFile(path.join(dir, name));
  } catch {
    throw new UploadError(`Không đọc được ảnh "${file.name}"`);
  }
  return `/uploads/${safeFolder}/${name}`;
}

/** Xoá file ảnh trên đĩa (bỏ qua nếu không phải ảnh upload hoặc đã mất). */
export async function deleteUpload(url: string | null | undefined) {
  if (!url?.startsWith("/uploads/")) return;
  const file = path.resolve(/*turbopackIgnore: true*/ UPLOAD_DIR, url.slice("/uploads/".length));
  if (!file.startsWith(UPLOAD_DIR + path.sep)) return;
  await unlink(file).catch(() => {});
}

export function filesFrom(formData: FormData, key: string) {
  return formData.getAll(key).filter((f): f is File => f instanceof File && f.size > 0);
}
