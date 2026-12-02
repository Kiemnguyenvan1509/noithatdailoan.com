"use client";

import { useEffect, useState, type ReactNode } from "react";
import { useFormStatus } from "react-dom";
import { CheckCircle2, Loader2, TriangleAlert } from "lucide-react";
import { cn } from "@/lib/cn";
import { btn } from "./ui";

/** Kết quả chuẩn mà mọi Server Action của admin trả về. */
export type ActionResult = { ok: boolean; message?: string; fieldErrors?: Record<string, string> } | null;

export function SubmitButton({ children, className, pendingText = "Đang lưu..." }: { children: ReactNode; className?: string; pendingText?: string }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className={cn(btn.primary, className)}>
      {pending && <Loader2 className="size-4 animate-spin" />}
      {pending ? pendingText : children}
    </button>
  );
}

/** Thông báo sau khi lưu; tự ẩn sau vài giây nếu thành công. */
export function FormMessage({ state }: { state: ActionResult }) {
  // Ẩn thông báo thành công sau 4 giây (ghi nhớ kết quả nào đã ẩn, không setState đồng bộ trong effect)
  const [hiddenFor, setHiddenFor] = useState<ActionResult>(null);
  useEffect(() => {
    if (!state?.ok) return;
    const t = setTimeout(() => setHiddenFor(state), 4000);
    return () => clearTimeout(t);
  }, [state]);
  if (!state?.message || hiddenFor === state) return null;
  return (
    <p
      role="status"
      className={cn(
        "flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium",
        state.ok ? "bg-emerald-50 text-emerald-800" : "bg-red-50 text-red-700",
      )}
    >
      {state.ok ? <CheckCircle2 className="size-4" /> : <TriangleAlert className="size-4" />}
      {state.message}
    </p>
  );
}

/** Nút xoá có hỏi xác nhận; gọi một Server Action không tham số form. */
export function ConfirmButton({
  action,
  confirm,
  children,
  className,
}: {
  action: () => Promise<unknown>;
  confirm: string;
  children: ReactNode;
  className?: string;
}) {
  const [pending, setPending] = useState(false);
  return (
    <button
      type="button"
      disabled={pending}
      className={cn(btn.danger, className)}
      onClick={async () => {
        if (!window.confirm(confirm)) return;
        setPending(true);
        try {
          await action();
        } finally {
          setPending(false);
        }
      }}
    >
      {pending && <Loader2 className="size-4 animate-spin" />}
      {children}
    </button>
  );
}

/** Ô slug: tự sinh từ tiêu đề cho tới khi người dùng sửa tay. */
export function SlugInput({ sourceName, defaultValue, className }: { sourceName: string; defaultValue?: string; className?: string }) {
  const [value, setValue] = useState(defaultValue ?? "");
  const [touched, setTouched] = useState(!!defaultValue);
  useEffect(() => {
    if (touched) return;
    const source = document.querySelector<HTMLInputElement>(`[name="${sourceName}"]`);
    if (!source) return;
    const onInput = () => setValue(slugifyClient(source.value));
    source.addEventListener("input", onInput);
    return () => source.removeEventListener("input", onInput);
  }, [sourceName, touched]);
  return (
    <input
      name="slug"
      value={value}
      onChange={(e) => {
        setTouched(true);
        setValue(e.target.value);
      }}
      onBlur={() => setValue((v) => slugifyClient(v))}
      className={className}
      placeholder="tu-sinh-tu-tieu-de"
    />
  );
}

function slugifyClient(s: string) {
  return s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "d")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 120);
}
