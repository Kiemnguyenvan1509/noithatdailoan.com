import "server-only";
import nodemailer from "nodemailer";

/** Gửi email qua SMTP. Chưa cấu hình SMTP thì chỉ ghi log (không lỗi) để dev vẫn chạy được. */
export async function sendMail({ to, subject, text, html }: { to: string; subject: string; text: string; html?: string }) {
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS } = process.env;
  if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS) {
    console.info(`[mail] SMTP chưa cấu hình – bỏ qua gửi "${subject}" tới ${to}`);
    return false;
  }
  const port = Number(SMTP_PORT || 587);
  const transporter = nodemailer.createTransport({
    host: SMTP_HOST,
    port,
    secure: port === 465,
    auth: { user: SMTP_USER, pass: SMTP_PASS },
  });
  await transporter.sendMail({ from: `"Website Huy Hoa" <${SMTP_USER}>`, to, subject, text, html });
  return true;
}

export function escapeHtml(s: string) {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
}
