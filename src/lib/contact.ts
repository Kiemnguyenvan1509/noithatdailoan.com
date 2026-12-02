// Thông tin liên hệ: dùng được ở cả server lẫn client (không import db).
import { site } from "@/config/site";

export type Contact = {
  hotline: string;
  hotline2: string;
  zalo: string;
  email: string;
  address: string;
  workingHours: string;
  facebook: string;
  mapUrl: string;
};

export const DEFAULT_CONTACT: Contact = {
  hotline: site.hotline,
  hotline2: site.hotline2,
  zalo: site.zalo,
  email: site.email,
  address: site.address,
  workingHours: site.workingHours,
  facebook: site.facebook,
  mapUrl: site.mapUrl,
};

const digits = (p: string) => p.replace(/[^\d+]/g, "");

/** 0945433379 → 0945 433 379 */
export function formatPhone(p: string) {
  const d = digits(p);
  return d.replace(/^(\d{4})(\d{3})(\d{3,4})$/, "$1 $2 $3");
}
export const telHref = (p: string) => `tel:${digits(p)}`;
export const zaloHref = (z: string) => `https://zalo.me/${digits(z)}`;
