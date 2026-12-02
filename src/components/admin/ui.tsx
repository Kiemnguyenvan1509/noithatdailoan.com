import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/** Bộ thành phần giao diện dùng chung cho trang quản trị (server-safe). */

export function PageHeader({
  title,
  description,
  back,
  actions,
}: {
  title: string;
  description?: ReactNode;
  back?: { href: string; label: string };
  actions?: ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        {back && (
          <Link href={back.href} className="mb-2 inline-block text-sm font-semibold text-brown hover:underline">
            ← {back.label}
          </Link>
        )}
        <h1 className="text-2xl md:text-3xl">{title}</h1>
        {description && <p className="mt-1 text-sm">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

export function Card({ title, children, className, actions }: { title?: string; children: ReactNode; className?: string; actions?: ReactNode }) {
  return (
    <section className={cn("rounded-2xl border border-line bg-white p-5 md:p-6", className)}>
      {(title || actions) && (
        <div className="mb-4 flex items-center justify-between gap-3">
          {title && <h2 className="text-base font-extrabold">{title}</h2>}
          {actions}
        </div>
      )}
      {children}
    </section>
  );
}

export const inputCls =
  "h-11 w-full rounded-xl border border-line bg-white px-3.5 text-sm text-ink outline-none transition placeholder:text-body/50 focus:border-yellow focus:ring-2 focus:ring-yellow/40 disabled:bg-beige";

export function Field({
  label,
  hint,
  error,
  children,
  className,
}: {
  label: string;
  hint?: ReactNode;
  error?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <label className={cn("block", className)}>
      <span className="mb-1.5 block text-sm font-semibold text-ink">{label}</span>
      {children}
      {error ? (
        <span className="mt-1 block text-xs font-medium text-red-600">{error}</span>
      ) : (
        hint && <span className="mt-1 block text-xs text-body/80">{hint}</span>
      )}
    </label>
  );
}

export function Badge({ children, tone = "gray" }: { children: ReactNode; tone?: "gray" | "yellow" | "green" | "red" | "dark" }) {
  const tones = {
    gray: "bg-beige text-body",
    yellow: "bg-yellow-soft text-espresso",
    green: "bg-emerald-100 text-emerald-800",
    red: "bg-red-100 text-red-700",
    dark: "bg-ink text-white",
  };
  return <span className={cn("inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold", tones[tone])}>{children}</span>;
}

export const btn = {
  primary:
    "inline-flex h-10 items-center justify-center gap-2 rounded-full bg-yellow px-5 text-sm font-bold text-ink transition hover:bg-yellow-hover disabled:opacity-60",
  dark: "inline-flex h-10 items-center justify-center gap-2 rounded-full bg-ink px-5 text-sm font-bold text-white transition hover:bg-espresso disabled:opacity-60",
  outline:
    "inline-flex h-10 items-center justify-center gap-2 rounded-full border border-line bg-white px-5 text-sm font-semibold text-ink transition hover:border-brown disabled:opacity-60",
  danger:
    "inline-flex h-10 items-center justify-center gap-2 rounded-full border border-red-200 bg-white px-5 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-60",
};

export function EmptyState({ children }: { children: ReactNode }) {
  return <div className="rounded-2xl border border-dashed border-line bg-white p-10 text-center text-sm">{children}</div>;
}
