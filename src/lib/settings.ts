import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { db } from "./db";
import { TAGS } from "./queries";
import { DEFAULT_CONTACT, type Contact } from "./contact";

/** Cài đặt chung (bảng Setting, sửa ở /admin/cai-dat). Luôn có giá trị mặc định nếu chưa cài. */

export type Stat = { value: string; label: string };

export const DEFAULT_STATS: Stat[] = [
  { value: "10+ năm", label: "kinh nghiệm" },
  { value: "10 năm", label: "bảo hành đến" },
  { value: "Miễn phí", label: "lắp đặt tại TP. Bà Rịa" },
];

async function readSetting<T>(key: string): Promise<T | null> {
  const row = await db.setting.findUnique({ where: { key } });
  return (row?.value as T | undefined) ?? null;
}

export async function getContact(): Promise<Contact> {
  "use cache";
  cacheTag(TAGS.settings);
  cacheLife("days");
  const saved = (await readSetting<Partial<Contact>>("contact")) ?? {};
  // Bỏ các ô để trống để giữ giá trị mặc định
  const filled = Object.fromEntries(Object.entries(saved).filter(([, v]) => typeof v === "string" && v.trim()));
  return { ...DEFAULT_CONTACT, ...filled };
}

export async function getStats(): Promise<Stat[]> {
  "use cache";
  cacheTag(TAGS.settings);
  cacheLife("days");
  const saved = await readSetting<Stat[]>("stats");
  return Array.isArray(saved) && saved.length ? saved : DEFAULT_STATS;
}

export async function getTestimonials() {
  "use cache";
  cacheTag(TAGS.settings);
  cacheLife("days");
  return db.testimonial.findMany({ orderBy: [{ order: "asc" }, { id: "asc" }] });
}

export async function getProjects() {
  "use cache";
  cacheTag(TAGS.settings);
  cacheLife("days");
  return db.project.findMany({ orderBy: [{ order: "asc" }, { id: "asc" }] });
}
