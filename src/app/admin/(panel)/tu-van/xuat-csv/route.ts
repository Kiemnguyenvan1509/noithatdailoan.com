import { db } from "@/lib/db";
import { readSession } from "@/lib/auth/session";

const STATUS_LABEL = { NEW: "Chưa gọi", CALLED: "Đã gọi", DONE: "Đã chốt" } as const;

/** Xuất danh sách đăng ký tư vấn ra CSV (mở được bằng Excel – có BOM UTF-8 để giữ dấu tiếng Việt). */
export async function GET() {
  const session = await readSession();
  if (!session || !(await db.user.findUnique({ where: { id: session.uid }, select: { id: true } }))) {
    return new Response("Unauthorized", { status: 401 });
  }

  const leads = await db.lead.findMany({ orderBy: { createdAt: "desc" } });
  const esc = (v: unknown) => {
    let s = String(v ?? "");
    if (/^[=+\-@]/.test(s)) s = `'${s}`; // chống chèn công thức Excel
    return `"${s.replace(/"/g, '""')}"`;
  };
  const rows = [
    ["Thời gian", "Họ tên", "Điện thoại", "Quan tâm", "Ghi chú", "Trạng thái"],
    ...leads.map((l) => [
      l.createdAt.toLocaleString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh" }),
      l.name,
      l.phone,
      l.interest,
      l.note,
      STATUS_LABEL[l.status],
    ]),
  ];
  const csv = "﻿" + rows.map((r) => r.map(esc).join(",")).join("\r\n");
  const date = new Date().toISOString().slice(0, 10);
  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="dang-ky-tu-van-${date}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
