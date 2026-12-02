"use client";

import { useActionState } from "react";
import { usePathname } from "next/navigation";
import { CheckCircle2, Loader2, Send } from "lucide-react";
import { productMenu } from "@/config/site";
import { formatPhone, telHref } from "@/lib/contact";
import { useContact } from "@/components/site/ContactContext";
import { submitLead, type LeadState } from "@/app/actions/lead";
import { cn } from "@/lib/cn";

/** Form "Đăng ký tư vấn": lưu bảng Lead + gửi email thông báo (Server Action). */
export function LeadForm({ compact, className }: { compact?: boolean; className?: string }) {
  const pathname = usePathname();
  const contact = useContact();
  const [state, action, pending] = useActionState<LeadState, FormData>(submitLead, null);

  if (state?.ok) {
    return (
      <div className={cn("flex flex-col items-center rounded-xl2 bg-white p-8 text-center shadow-card", className)}>
        <CheckCircle2 className="size-14 text-yellow" />
        <h3 className="mt-4 text-xl">Cảm ơn quý khách!</h3>
        <p className="mt-2 text-sm">Huy Hoa đã nhận thông tin và sẽ gọi lại cho bạn trong giờ làm việc.</p>
        <p className="mt-4 text-sm">
          Cần gấp? Gọi{" "}
          <a href={telHref(contact.hotline)} className="font-bold text-brown">
            {formatPhone(contact.hotline)}
          </a>
        </p>
      </div>
    );
  }

  const fe = state?.fieldErrors;
  const v = state?.values;

  return (
    // key: dựng lại form sau mỗi lần gửi để các ô nhận lại giá trị khách đã nhập (defaultValue)
    <form key={JSON.stringify(v ?? null)} action={action} className={cn("space-y-4 rounded-xl2 bg-white p-6 shadow-card md:p-8", className)} noValidate>
      {/* Honeypot chống bot – người dùng không thấy */}
      <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
      <input type="hidden" name="page" value={pathname} />

      <Field label="Họ và tên" name="name" placeholder="Nhập họ và tên của bạn" autoComplete="name" required error={fe?.name} defaultValue={v?.name} />
      <Field
        label="Số điện thoại"
        name="phone"
        type="tel"
        inputMode="tel"
        autoComplete="tel"
        placeholder="VD: 0945 433 379"
        required
        error={fe?.phone}
        defaultValue={v?.phone}
      />
      {!compact && (
        <>
          <label className="block">
            <span className={labelCls}>Sản phẩm quan tâm</span>
            <select name="interest" className={inputCls} defaultValue={v?.interest ?? ""}>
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
            <textarea
              name="note"
              rows={3}
              maxLength={1000}
              defaultValue={v?.note}
              placeholder="Kích thước, màu sắc hoặc yêu cầu riêng..."
              className={cn(inputCls, "h-auto py-3")}
            />
          </label>
        </>
      )}
      {state?.error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm font-medium text-red-700">{state.error}</p>}
      <button
        type="submit"
        disabled={pending}
        className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-yellow font-bold text-ink transition hover:bg-yellow-hover disabled:opacity-70"
      >
        {pending ? <Loader2 className="size-4 animate-spin" /> : <Send className="size-4" />}
        {pending ? "Đang gửi..." : "Gửi yêu cầu"}
      </button>
      <p className="text-center text-xs text-body/80">Thông tin của bạn chỉ dùng để Huy Hoa liên hệ tư vấn.</p>
    </form>
  );
}

const labelCls = "mb-1.5 block text-sm font-semibold text-ink";
const inputCls =
  "h-11 w-full rounded-xl border border-line bg-cream px-4 text-sm text-ink outline-none transition placeholder:text-body/50 focus:border-yellow focus:bg-white focus:ring-2 focus:ring-yellow/40";

function Field({ label, required, error, ...props }: { label: string; error?: string } & React.ComponentProps<"input">) {
  return (
    <label className="block">
      <span className={labelCls}>
        {label} {required && <span className="text-red-500">*</span>}
      </span>
      <input
        className={cn(inputCls, error && "border-red-400 focus:border-red-400 focus:ring-red-200")}
        required={required}
        aria-invalid={!!error}
        {...props}
      />
      {error && <span className="mt-1 block text-xs font-medium text-red-600">{error}</span>}
    </label>
  );
}
