"use client";

import { useState } from "react";
import { CheckCircle2, Send } from "lucide-react";
import { productMenu } from "@/config/site";
import { cn } from "@/lib/cn";

/**
 * Form "Đăng ký tư vấn".
 * Giai đoạn 1: chỉ có giao diện + kiểm tra dữ liệu ở trình duyệt.
 * Giai đoạn 3: nối Server Action (lưu bảng Lead, gửi email, chống spam).
 */
export function LeadForm({ compact, className }: { compact?: boolean; className?: string }) {
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const phone = String(data.get("phone") ?? "").replace(/\s/g, "");
    if (!/^(0|\+84)\d{9,10}$/.test(phone)) {
      setError("Số điện thoại chưa đúng, vui lòng kiểm tra lại.");
      return;
    }
    setError(null);
    setSent(true);
  }

  if (sent) {
    return (
      <div className={cn("flex flex-col items-center rounded-xl2 bg-white p-8 text-center shadow-card", className)}>
        <CheckCircle2 className="size-14 text-yellow" />
        <h3 className="mt-4 text-xl">Cảm ơn quý khách!</h3>
        <p className="mt-2 text-sm">Huy Hoa sẽ gọi lại cho bạn trong giờ làm việc.</p>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className={cn("space-y-4 rounded-xl2 bg-white p-6 shadow-card md:p-8", className)} noValidate>
      {/* Honeypot chống bot – người dùng không thấy */}
      <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
      <Field label="Họ và tên" name="name" placeholder="Nhập họ và tên của bạn" required />
      <Field label="Số điện thoại" name="phone" type="tel" placeholder="VD: 0945 433 379" required />
      {!compact && (
        <>
          <label className="block">
            <span className={labelCls}>Sản phẩm quan tâm</span>
            <select name="interest" className={inputCls} defaultValue="">
              <option value="">-- Chọn sản phẩm --</option>
              {productMenu.map((c) => (
                <option key={c.href} value={c.label}>
                  {c.label}
                </option>
              ))}
              <option value="Khác">Khác</option>
            </select>
          </label>
          <label className="block">
            <span className={labelCls}>Ghi chú</span>
            <textarea name="note" rows={3} placeholder="Kích thước, màu sắc hoặc yêu cầu riêng..." className={cn(inputCls, "h-auto py-3")} />
          </label>
        </>
      )}
      {error && <p className="text-sm font-medium text-red-600">{error}</p>}
      <button
        type="submit"
        className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-yellow font-bold text-ink transition hover:bg-yellow-hover"
      >
        <Send className="size-4" /> Gửi yêu cầu
      </button>
    </form>
  );
}

const labelCls = "mb-1.5 block text-sm font-semibold text-ink";
const inputCls =
  "h-11 w-full rounded-xl border border-line bg-cream px-4 text-sm text-ink outline-none transition placeholder:text-body/50 focus:border-yellow focus:bg-white focus:ring-2 focus:ring-yellow/40";

function Field({ label, required, ...props }: { label: string } & React.ComponentProps<"input">) {
  return (
    <label className="block">
      <span className={labelCls}>
        {label} {required && <span className="text-red-500">*</span>}
      </span>
      <input className={inputCls} required={required} {...props} />
    </label>
  );
}
