"use server";

import { requireAdmin } from "@/lib/auth/dal";
import { UploadError, saveImage } from "@/lib/uploads";

/** Upload 1 ảnh chèn vào nội dung bài viết / trang (trình soạn thảo). */
export async function uploadEditorImage(fd: FormData): Promise<{ url?: string; error?: string }> {
  await requireAdmin();
  const file = fd.get("file");
  if (!(file instanceof File)) return { error: "Chưa chọn ảnh" };
  try {
    return { url: await saveImage(file, "content", 1400) };
  } catch (e) {
    return { error: e instanceof UploadError ? e.message : "Không lưu được ảnh" };
  }
}
