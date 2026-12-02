import { readFile } from "node:fs/promises";
import path from "node:path";

/**
 * Phục vụ ảnh upload từ UPLOAD_DIR khi dev.
 * Production: Nginx phục vụ /uploads trực tiếp từ ổ đĩa (nhanh hơn), route này chỉ là dự phòng.
 */
const UPLOAD_DIR = path.resolve(/*turbopackIgnore: true*/ process.env.UPLOAD_DIR ?? "./uploads");

const TYPES: Record<string, string> = {
  ".webp": "image/webp",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".avif": "image/avif",
  ".gif": "image/gif",
};

export async function GET(_req: Request, ctx: RouteContext<"/uploads/[...path]">) {
  const { path: parts } = await ctx.params;
  const file = path.resolve(/*turbopackIgnore: true*/ UPLOAD_DIR, ...parts);
  const type = TYPES[path.extname(file).toLowerCase()];

  // Chặn ../ ra ngoài thư mục upload và các loại file lạ
  if (!type || !file.startsWith(UPLOAD_DIR + path.sep)) {
    return new Response("Not found", { status: 404 });
  }

  try {
    const data = await readFile(file);
    return new Response(new Uint8Array(data), {
      headers: { "Content-Type": type, "Cache-Control": "public, max-age=31536000, immutable" },
    });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}
