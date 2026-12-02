"use server";

import { refresh, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth/dal";
import { db } from "@/lib/db";
import { TAGS } from "@/lib/queries";
import { bool, int, str } from "@/lib/admin";
import { hashPassword, verifyPassword } from "@/lib/auth/password";
import { UploadError, deleteUpload, saveImage } from "@/lib/uploads";
import type { ActionResult } from "@/components/admin/client";
import type { Contact } from "@/lib/contact";

async function putSetting(key: string, value: object | string) {
  await db.setting.upsert({ where: { key }, update: { value }, create: { key, value } });
}

function done(message: string): ActionResult {
  updateTag(TAGS.settings);
  refresh();
  return { ok: true, message };
}

// ---------- Thông tin liên hệ ----------

export async function saveContact(_prev: ActionResult, fd: FormData): Promise<ActionResult> {
  await requireAdmin();
  const phone = (k: string) => str(fd, k, 20).replace(/[^\d+]/g, "");
  const contact: Contact = {
    hotline: phone("hotline"),
    hotline2: phone("hotline2"),
    zalo: phone("zalo"),
    email: str(fd, "email", 120),
    address: str(fd, "address", 250),
    workingHours: str(fd, "workingHours", 100),
    facebook: str(fd, "facebook", 300),
    mapUrl: str(fd, "mapUrl", 500),
  };
  const fieldErrors: Record<string, string> = {};
  if (!/^(0|\+84)\d{9,10}$/.test(contact.hotline)) fieldErrors.hotline = "Số hotline chưa đúng.";
  if (contact.hotline2 && !/^(0|\+84)\d{9,10}$/.test(contact.hotline2)) fieldErrors.hotline2 = "Số chưa đúng.";
  if (!/^(0|\+84)\d{9,10}$/.test(contact.zalo)) fieldErrors.zalo = "Số Zalo chưa đúng.";
  if (contact.email && !/^\S+@\S+\.\S+$/.test(contact.email)) fieldErrors.email = "Email chưa đúng.";
  for (const k of ["facebook", "mapUrl"] as const) {
    if (contact[k] && !/^https:\/\//.test(contact[k])) fieldErrors[k] = "Link phải bắt đầu bằng https://";
  }
  if (Object.keys(fieldErrors).length) return { ok: false, message: "Vui lòng kiểm tra lại.", fieldErrors };
  await putSetting("contact", contact);
  return done("Đã lưu thông tin liên hệ. Website đã cập nhật.");
}

// ---------- Số liệu (hero trang chủ) ----------

export async function saveStats(_prev: ActionResult, fd: FormData): Promise<ActionResult> {
  await requireAdmin();
  const values = fd.getAll("statValue").map((v) => String(v).trim().slice(0, 20));
  const labels = fd.getAll("statLabel").map((v) => String(v).trim().slice(0, 60));
  const stats = values.map((value, i) => ({ value, label: labels[i] ?? "" })).filter((s) => s.value && s.label);
  if (!stats.length) return { ok: false, message: "Cần ít nhất 1 số liệu." };
  await putSetting("stats", stats);
  return done("Đã lưu số liệu.");
}

// ---------- Ảnh lớn trang chủ ----------

export async function saveHeroImage(_prev: ActionResult, fd: FormData): Promise<ActionResult> {
  await requireAdmin();
  const current = await db.setting.findUnique({ where: { key: "heroImage" } });
  const currentUrl = typeof current?.value === "string" ? current.value : null;
  if (bool(fd, "reset")) {
    await db.setting.deleteMany({ where: { key: "heroImage" } });
    await deleteUpload(currentUrl);
    return done("Đã dùng lại ảnh mặc định.");
  }
  const file = fd.get("image");
  if (!(file instanceof File) || file.size === 0) return { ok: false, message: "Chưa chọn ảnh." };
  try {
    const url = await saveImage(file, "site", 1800);
    await putSetting("heroImage", url);
    await deleteUpload(currentUrl);
  } catch (e) {
    return { ok: false, message: e instanceof UploadError ? e.message : "Không lưu được ảnh." };
  }
  return done("Đã đổi ảnh trang chủ.");
}

// ---------- Đánh giá khách hàng ----------

export async function saveTestimonial(_prev: ActionResult, fd: FormData): Promise<ActionResult> {
  await requireAdmin();
  const id = int(fd, "id") || undefined;
  const data = {
    name: str(fd, "name", 80),
    area: str(fd, "area", 80) || null,
    content: str(fd, "content", 800),
    rating: Math.min(5, Math.max(1, int(fd, "rating", 5))),
    order: int(fd, "order"),
  };
  const fieldErrors: Record<string, string> = {};
  if (data.name.length < 2) fieldErrors.name = "Nhập tên khách.";
  if (data.content.length < 10) fieldErrors.content = "Nhập nội dung đánh giá.";
  if (Object.keys(fieldErrors).length) return { ok: false, message: "Vui lòng kiểm tra lại.", fieldErrors };
  if (id) await db.testimonial.update({ where: { id }, data });
  else await db.testimonial.create({ data });
  updateTag(TAGS.settings);
  if (!id) redirect("/admin/danh-gia");
  return done("Đã lưu đánh giá.");
}

export async function deleteTestimonial(id: number) {
  await requireAdmin();
  await db.testimonial.delete({ where: { id } }).catch(() => {});
  updateTag(TAGS.settings);
  redirect("/admin/danh-gia");
}

// ---------- Công trình thực tế ----------

export async function saveProject(_prev: ActionResult, fd: FormData): Promise<ActionResult> {
  await requireAdmin();
  const id = int(fd, "id") || undefined;
  const title = str(fd, "title", 120);
  if (title.length < 2) return { ok: false, message: "Nhập tên công trình.", fieldErrors: { title: "Nhập tên công trình." } };
  const current = id ? await db.project.findUnique({ where: { id }, select: { image: true } }) : null;
  let image = current?.image ?? "";
  const file = fd.get("image");
  try {
    if (file instanceof File && file.size > 0) {
      const url = await saveImage(file, "projects", 1400);
      await deleteUpload(current?.image);
      image = url;
    }
  } catch (e) {
    return { ok: false, message: e instanceof UploadError ? e.message : "Không lưu được ảnh." };
  }
  if (!image) return { ok: false, message: "Công trình cần có ảnh.", fieldErrors: { image: "Chọn ảnh công trình." } };
  const data = { title, location: str(fd, "location", 120) || null, image, order: int(fd, "order") };
  if (id) await db.project.update({ where: { id }, data });
  else await db.project.create({ data });
  updateTag(TAGS.settings);
  if (!id) redirect("/admin/cong-trinh");
  return done("Đã lưu công trình.");
}

export async function deleteProject(id: number) {
  await requireAdmin();
  const p = await db.project.delete({ where: { id } }).catch(() => null);
  await deleteUpload(p?.image);
  updateTag(TAGS.settings);
  redirect("/admin/cong-trinh");
}

// ---------- Tài khoản ----------

export async function changePassword(_prev: ActionResult, fd: FormData): Promise<ActionResult> {
  const user = await requireAdmin();
  const current = String(fd.get("current") ?? "");
  const next = String(fd.get("next") ?? "");
  const confirm = String(fd.get("confirm") ?? "");
  const full = await db.user.findUnique({ where: { id: user.id } });
  if (!full || !(await verifyPassword(current, full.passwordHash))) {
    return { ok: false, message: "Mật khẩu hiện tại không đúng.", fieldErrors: { current: "Không đúng." } };
  }
  if (next.length < 10) return { ok: false, message: "Mật khẩu mới cần ít nhất 10 ký tự.", fieldErrors: { next: "Ít nhất 10 ký tự." } };
  if (next !== confirm) return { ok: false, message: "Hai lần nhập không khớp.", fieldErrors: { confirm: "Không khớp." } };
  await db.user.update({ where: { id: user.id }, data: { passwordHash: await hashPassword(next) } });
  return { ok: true, message: "Đã đổi mật khẩu." };
}

export async function updateProfile(_prev: ActionResult, fd: FormData): Promise<ActionResult> {
  const user = await requireAdmin();
  await db.user.update({ where: { id: user.id }, data: { name: str(fd, "name", 80) || null } });
  refresh();
  return { ok: true, message: "Đã lưu." };
}
