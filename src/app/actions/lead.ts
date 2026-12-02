"use server";

import { headers } from "next/headers";
import { after } from "next/server";
import { db } from "@/lib/db";
import { escapeHtml, sendMail } from "@/lib/mail";

export type LeadValues = { name: string; phone: string; interest: string; note: string };
export type LeadState = {
  ok: boolean;
  error?: string;
  fieldErrors?: Partial<Record<"name" | "phone", string>>;
  values?: LeadValues; // trả lại để form giữ nội dung khi báo lỗi
} | null;

// Chống spam: tối đa 3 lần gửi / 10 phút cho mỗi IP (bộ nhớ của tiến trình – đủ cho 1 server PM2).
const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 3;
const hits = new Map<string, number[]>();

function rateLimited(ip: string) {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  if (recent.length >= MAX_PER_WINDOW) return true;
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) hits.clear(); // tránh phình bộ nhớ
  return false;
}

const clean = (v: FormDataEntryValue | null, max: number) =>
  String(v ?? "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, max);

export async function submitLead(_prev: LeadState, formData: FormData): Promise<LeadState> {
  // Honeypot: bot thường điền mọi ô, kể cả ô ẩn này → giả vờ thành công, không lưu.
  if (clean(formData.get("website"), 200)) return { ok: true };

  const name = clean(formData.get("name"), 100);
  const phone = clean(formData.get("phone"), 20).replace(/[\s.-]/g, "");
  const interest = clean(formData.get("interest"), 100) || null;
  const note = String(formData.get("note") ?? "").trim().slice(0, 1000) || null;
  const page = clean(formData.get("page"), 300) || null;

  const fieldErrors: NonNullable<LeadState>["fieldErrors"] = {};
  if (name.length < 2) fieldErrors.name = "Vui lòng nhập họ tên.";
  if (!/^(0|\+84)\d{9,10}$/.test(phone)) fieldErrors.phone = "Số điện thoại chưa đúng (VD: 0945 433 379).";
  const values: LeadValues = { name, phone: clean(formData.get("phone"), 20), interest: interest ?? "", note: note ?? "" };
  if (Object.keys(fieldErrors).length) return { ok: false, fieldErrors, values };

  const h = await headers();
  // Nginx đặt X-Real-IP = IP thật của khách (X-Forwarded-For có thể bị giả mạo nên chỉ dùng dự phòng)
  const ip = (h.get("x-real-ip") ?? h.get("x-forwarded-for")?.split(",")[0] ?? "unknown").trim();
  if (rateLimited(ip)) {
    return { ok: false, error: "Bạn đã gửi nhiều lần. Vui lòng gọi hotline hoặc thử lại sau ít phút.", values };
  }

  const lead = await db.lead.create({
    data: { name, phone, interest, note: page ? [note, `Trang: ${page}`].filter(Boolean).join("\n") : note, ip },
  });

  // Gửi email sau khi đã trả kết quả cho khách (không bắt khách chờ SMTP).
  after(async () => {
    const to = process.env.LEAD_NOTIFY_EMAIL;
    if (!to) return;
    const rows: [string, string][] = [
      ["Họ tên", name],
      ["Điện thoại", phone],
      ["Quan tâm", interest ?? "—"],
      ["Ghi chú", note ?? "—"],
      ["Gửi từ trang", page ?? "—"],
    ];
    try {
      await sendMail({
        to,
        subject: `[Website] Đăng ký tư vấn mới: ${name} – ${phone}`,
        text: rows.map(([k, v]) => `${k}: ${v}`).join("\n"),
        html: `<h2>Đăng ký tư vấn mới #${lead.id}</h2><table cellpadding="6">${rows
          .map(([k, v]) => `<tr><td><b>${k}</b></td><td>${escapeHtml(v).replace(/\n/g, "<br>")}</td></tr>`)
          .join("")}</table><p><a href="tel:${phone}">Gọi ngay ${escapeHtml(phone)}</a></p>`,
      });
    } catch (e) {
      console.error("[lead] gửi email thất bại", e);
    }
  });

  return { ok: true };
}
